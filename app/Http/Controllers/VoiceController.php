<?php

namespace App\Http\Controllers;

use App\Services\TwilioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Twilio\TwiML\VoiceResponse;

class VoiceController extends Controller
{
    public function __construct(protected TwilioService $twilioService) {}

    /**
     * Generate a Twilio Access Token for the browser client.
     */
    public function getToken(Request $request)
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $identity = 'user_'.$user->id;

        try {
            $token = $this->twilioService->generateAccessToken($identity);

            return response()->json([
                'token' => $token,
                'identity' => $identity,
            ]);
        } catch (\Exception $e) {
            Log::error('Twilio Token Generation Error: '.$e->getMessage());

            return response()->json(['error' => $e->getMessage()], 500);
        }
    }


    /**
     * Handle incoming voice calls (Webhook).
     * Forward to user's registered personal phone.
     */
    public function handleIncoming(Request $request)
    {
        try {
            $to = $request->input('To');
            $from = $request->input('From');
            $callSid = $request->input('CallSid');

            $response = new VoiceResponse;

            // Check if this is an OUTGOING call from a browser client
            if ($from && str_starts_with($from, 'client:')) {
                $this->handleOutgoingWebRTCCall($request, $response, $from, $to, $callSid);

                return $this->sendTwiMLResponse($response);
            }

            // INCOMING call from PSTN to one of our virtual numbers
            $this->handleIncomingPSTNCall($request, $response, $from, $to, $callSid);

            return $this->sendTwiMLResponse($response);

        } catch (\Throwable $e) {
            // Log the error but return a simple TwiML response
            Log::error('Twilio Incoming Webhook Error', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
            ]);

            $response = new VoiceResponse;
            $response->say('We apologize, but an error occurred processing your call.');

            return $this->sendTwiMLResponse($response);
        }
    }

    /**
     * Handle outgoing WebRTC call from browser.
     */
    private function handleOutgoingWebRTCCall(Request $request, VoiceResponse $response, string $from, ?string $to, ?string $callSid): void
    {
        $identity = str_replace('client:', '', $from);
        $userId = (int) str_replace('user_', '', $identity);

        $user = \App\Models\User::find($userId);
        $callerId = $request->input('FromVirtualNumber');

        // Enhanced logging
        if (! $callerId || trim($callerId) === '') {
            Log::warning('WebRTC call missing FromVirtualNumber parameter', [
                'from' => $from,
                'to' => $to,
                'identity' => $identity,
                'user_id' => $userId,
                'all_params' => $request->all(),
            ]);
            $response->say('Invalid call parameters. Please select a phone number to call from.');

            return;
        }

        if (! $to) {
            Log::warning('WebRTC call missing To parameter');
            $response->say('No destination phone number provided.');

            return;
        }

        // Normalize numbers
        $callerId = $this->twilioService->formatToE164($callerId);
        $to = $this->twilioService->formatToE164($to);

        // Find virtual number - check both full_number and phone_number fields
        $virtualNumber = \App\Models\VirtualNumber::where('user_id', $user->id)
            ->get()
            ->first(function ($vn) use ($callerId) {
                return $vn->full_number === $callerId
                    || $vn->phone_number === $callerId
                    || $vn->phone_number === ltrim($callerId, '+');
            });

        if ($user && $virtualNumber) {
            try {
                // Create call record for outbound WebRTC call
                \App\Models\Call::create([
                    'user_id' => $user->id,
                    'virtual_number_id' => $virtualNumber->id,
                    'contact_phone' => $to,
                    'call_direction' => 'outbound',
                    'status' => 'initiated',
                    'twilio_call_sid' => $callSid,
                    'started_at' => now(),
                ]);

                // Dial destination
                $response->dial(null, ['callerId' => $callerId])->number($to);
            } catch (\Exception $e) {
                Log::error('Failed to create call record for WebRTC', [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]);
                $response->say('Unable to complete your call. Please try again.');
            }
        } else {
            Log::warning('WebRTC outgoing call validation failed', [
                'from' => $from,
                'to' => $to,
                'callerId' => $callerId,
                'user_found' => isset($user) && $user !== null,
                'virtual_number_found' => isset($virtualNumber) && $virtualNumber !== null,
            ]);
            $response->say('Your call could not be completed at this time.');
        }
    }

    private function handleIncomingPSTNCall(Request $request, VoiceResponse $response, ?string $from, ?string $to, ?string $callSid): void
    {
        $to = $this->twilioService->formatToE164($to);

        // Find virtual number - check both full_number and phone_number fields
        $virtualNumber = \App\Models\VirtualNumber::all()
            ->first(function ($vn) use ($to) {
                return $vn->full_number === $to
                    || $vn->phone_number === $to
                    || $vn->phone_number === ltrim($to, '+');
            });

        if ($virtualNumber && $virtualNumber->user) {
            $identity = 'user_'.$virtualNumber->user_id;

            try {
                // Create call record
                \App\Models\Call::create([
                    'user_id' => $virtualNumber->user_id,
                    'virtual_number_id' => $virtualNumber->id,
                    'contact_phone' => $from,
                    'call_direction' => 'inbound',
                    'status' => 'ringing',
                    'twilio_call_sid' => $callSid,
                    'started_at' => now(),
                ]);

                // Dial the browser client
                $dial = $response->dial();
                $dial->client($identity);
            } catch (\Exception $e) {
                Log::error('Failed to create call record for PSTN', [
                    'virtual_number_id' => $virtualNumber->id,
                    'error' => $e->getMessage(),
                ]);
                $response->say('This number is temporarily unavailable.');
            }
        } else {
            Log::info('Call to unregistered virtual number', ['to' => $to]);
            $response->say('The number you have reached is not in service.');
        }
    }


    /**
     * Handle status callback (Webhook).
     */
    public function handleStatus(Request $request)
    {
        try {
            $sid = $request->input('CallSid');
            $status = $request->input('CallStatus');
            $duration = $request->input('CallDuration', 0);

            if (! $sid) {
                Log::warning('Status callback received without CallSid');

                return response()->json(['status' => 'error', 'message' => 'Missing CallSid'], 400);
            }

            $call = \App\Models\Call::where('twilio_call_sid', $sid)->first();

            if ($call) {
                $call->update([
                    'status' => $status,
                    'duration_seconds' => $duration,
                    'ended_at' => ($status === 'completed') ? now() : $call->ended_at,
                ]);
            } else {
                Log::info('Status callback for unknown call', ['sid' => $sid, 'status' => $status]);
            }

            return response()->json(['status' => 'success']);

        } catch (\Throwable $e) {
            Log::error('Status Callback Error', [
                'message' => $e->getMessage(),
                'sid' => $request->input('CallSid'),
            ]);

            return response()->json(['status' => 'error'], 500);
        }
    }

    /**
     * Fetch call history for the user.
     */
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->calls()
                ->with('virtualNumber')
                ->latest()
                ->paginate(20)
        );
    }

    /**
     * Send a clean TwiML response.
     */
    private function sendTwiMLResponse(VoiceResponse $response)
    {
        $xml = $response->asXML();

        // Check size and log if too large
        $size = strlen($xml);
        if ($size > 65000) {
            Log::error('TwiML Response Too Large', [
                'size' => $size,
                'preview' => substr($xml, 0, 500),
            ]);
        }

        return response($xml, 200)
            ->header('Content-Type', 'text/xml; charset=utf-8')
            ->header('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
}
