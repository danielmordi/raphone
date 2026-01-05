<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class TwilioWebhook
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Disable debug mode for Twilio webhooks
        config(['app.debug' => false]);

        $response = $next($request);

        // Ensure only TwiML is returned
        if ($response->headers->get('Content-Type') === 'text/xml; charset=utf-8') {
            $content = $response->getContent();

            // Check size (64 KB = 65536 bytes)
            if (strlen($content) > 65536) {
                Log::error('TwiML response too large: '.strlen($content).' bytes');
            }
        }

        return $response;
    }
}
