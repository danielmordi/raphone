<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Twilio\Jwt\AccessToken;
use Twilio\Jwt\Grants\VoiceGrant;
use Twilio\Rest\Client;

class TwilioService
{
    protected ?Client $client = null;

    public function __construct()
    {
        $sid = config('services.twilio.sid');
        $token = config('services.twilio.token');

        if ($sid && $token) {
            $this->client = new Client($sid, $token);
        }
    }

    /**
     * Search for available phone numbers.
     *
     * @throws \Exception
     */
    public function searchAvailableNumbers(string $countryCode = 'US', array $options = []): array
    {
        if (! $this->client) {
            $error = 'Twilio client not initialized. Check TWILIO_SID and TWILIO_AUTH_TOKEN.';
            Log::error($error);
            throw new \Exception($error);
        }

        try {
            // Build search options - Twilio uses specific parameter names
            $searchOptions = [];

            // Add area code if provided (Note: Twilio expects 'AreaCode' with capital letters)
            if (isset($options['area_code']) && ! empty($options['area_code'])) {
                $searchOptions['areaCode'] = $options['area_code'];
            }

            // Require ALL capabilities: Voice, SMS, and MMS
            $searchOptions['smsEnabled'] = true;
            // $searchOptions['mmsEnabled'] = true;
            $searchOptions['voiceEnabled'] = true;

            // Search for available numbers (Local)
            $localNumbers = $this->client->availablePhoneNumbers($countryCode)
                ->local
                ->read($searchOptions, 50);

            // Search for available numbers (Mobile)
            $mobileNumbers = [];
            try {
                $mobileOptions = $searchOptions;
                unset($mobileOptions['areaCode']); // Mobile numbers usually don't support area codes
                $mobileNumbers = $this->client->availablePhoneNumbers($countryCode)
                    ->mobile
                    ->read($mobileOptions, 50);
            } catch (\Exception $e) {
                // Some countries may not support mobile number searches
                Log::info("Twilio: Mobile numbers not available for country $countryCode");
            }

            // Fetch pricing for the country to calculate markup
            $countryPrices = $this->getPricesForCountry($countryCode);
            $markup = 1;

            // Combine and wrap with type information
            $localResults = collect($localNumbers)->map(fn ($n) => ['instance' => $n, 'type' => 'local']);
            $mobileResults = collect($mobileNumbers)->map(fn ($n) => ['instance' => $n, 'type' => 'mobile']);

            $allResults = $localResults->concat($mobileResults);

            // Filter and Map to final format
            return $allResults
                ->filter(function ($result) {
                    $capabilities = $result['instance']->capabilities;

                    return ($capabilities->voice ?? false) === true
                        && ($capabilities->sms ?? false) === true;
                })
                ->unique(fn ($result) => $result['instance']->phoneNumber)
                ->map(function ($result) use ($countryPrices, $markup) {
                    $number = $result['instance'];
                    $type = $result['type'];
                    $basePrice = $countryPrices[$type] ?? ($type === 'local' ? 1.15 : 2.00); // Fallback defaults

                    return [
                        'phoneNumber' => $number->phoneNumber,
                        'friendlyName' => $number->friendlyName,
                        'locality' => $number->locality ?? 'N/A',
                        'region' => $number->region ?? 'N/A',
                        'postalCode' => $number->postalCode ?? 'N/A',
                        'isoCountry' => $number->isoCountry,
                        'type' => $type,
                        'price' => round($basePrice + $markup, 2),
                        'capabilities' => [
                            'voice' => $number->capabilities->voice ?? false,
                            'sms' => $number->capabilities->sms ?? false,
                            'mms' => $number->capabilities->mms ?? false,
                        ],
                    ];
                })
                ->values()
                ->all();
        } catch (\Twilio\Exceptions\RestException $e) {
            Log::error('Twilio Search Error: '.$e->getMessage(), [
                'code' => $e->getCode(),
                'status' => $e->getStatusCode(),
                'details' => $e->getDetails(),
                'country_code' => $countryCode,
                'options' => $options,
            ]);
            throw new \Exception('Failed to search phone numbers: '.$e->getMessage());
        } catch (\Exception $e) {
            Log::error('Twilio Search Error: '.$e->getMessage(), [
                'country_code' => $countryCode,
                'options' => $options,
            ]);
            throw new \Exception('Failed to search phone numbers: '.$e->getMessage());
        }
    }

    /**
     * Purchase a phone number.
     *
     * @return \Twilio\Rest\Api\V2010\Account\IncomingPhoneNumberInstance|null
     *
     * @throws \Exception
     */
    public function purchaseNumber(string $phoneNumber)
    {
        if (! $this->client) {
            $error = 'Twilio client not initialized. Check TWILIO_SID and TWILIO_AUTH_TOKEN.';
            Log::error($error);
            throw new \Exception($error);
        }

        try {
            return $this->client->incomingPhoneNumbers
                ->create([
                    'phoneNumber' => $phoneNumber,
                    'smsUrl' => route('twilio.incoming.sms'), // Add your webhook URLs
                    'voiceUrl' => route('twilio.incoming.call'), // Add your webhook URLs
                ]);
        } catch (\Twilio\Exceptions\RestException $e) {
            Log::error('Twilio Purchase Error: '.$e->getMessage(), [
                'code' => $e->getCode(),
                'status' => $e->getStatusCode(),
                'details' => $e->getDetails(),
                'phone_number' => $phoneNumber,
            ]);
            throw new \Exception('Failed to purchase phone number: '.$e->getMessage());
        } catch (\Exception $e) {
            Log::error('Twilio Purchase Error: '.$e->getMessage());
            throw new \Exception('Failed to purchase phone number: '.$e->getMessage());
        }
    }

    /**
     * Get real-time pricing for phone numbers in a specific country.
     */
    public function getPricesForCountry(string $countryCode): array
    {
        if (! $this->client) {
            return [];
        }

        try {
            $pricing = $this->client->pricing->v1->phoneNumbers->countries($countryCode)->fetch();
            $prices = [];
            foreach ($pricing->phoneNumberPrices as $price) {
                $prices[$price['number_type']] = (float) $price['current_price'];
            }

            return $prices;
        } catch (\Exception $e) {
            Log::warning("Could not fetch Twilio pricing for $countryCode: ".$e->getMessage());

            return [];
        }
    }

    /**
     * Generate an Access Token for Twilio Voice.
     *
     * @return string
     *
     * @throws \Exception
     */
    public function generateAccessToken(string $identity)
    {
        $accountSid = config('services.twilio.sid');
        $apiKey = config('services.twilio.api_key');
        $apiSecret = config('services.twilio.api_secret');
        $pushCredentialSid = config('services.twilio.push_credential_sid'); // Optional for mobile push
        $appSid = config('services.twilio.app_sid'); // TwiML App SID

        if (! $accountSid || ! $apiKey || ! $apiSecret || ! $appSid) {
            throw new \Exception('Twilio credentials (SID, API Key, API Secret, App SID) are not configured.');
        }

        if ($accountSid === $apiKey) {
            throw new \Exception('Twilio API Key cannot be the same as Account SID. Please generate a standard API Key in the Twilio Console.');
        }

        // Create access token, which will sign the header and body of the JWT
        $token = new AccessToken(
            $accountSid,
            $apiKey,
            $apiSecret,
            3600,
            $identity
        );

        // Create Voice Grant
        $voiceGrant = new VoiceGrant;
        $voiceGrant->setOutgoingApplicationSid($appSid); // Required for outgoing calls
        $voiceGrant->setIncomingAllow(true); // Allow incoming calls

        if ($pushCredentialSid) {
            $voiceGrant->setPushCredentialSid($pushCredentialSid);
        }

        // Add grant to token
        $token->addGrant($voiceGrant);

        return $token->toJWT();
    }

    /**
     * Format a phone number to E.164.
     */
    public function formatToE164(string $phoneNumber): string
    {
        $cleaned = $this->sanitizePhoneNumber($phoneNumber);

        if (! str_starts_with($cleaned, '+')) {
            return '+'.$cleaned;
        }

        return $cleaned;
    }

    /**
     * Sanitize phone number by removing all non-numeric characters except +.
     */
    public function sanitizePhoneNumber(string $phoneNumber): string
    {
        return preg_replace('/[^0-9+]/', '', $phoneNumber);
    }
}
