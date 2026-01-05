<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class NowPaymentsService
{
    protected string $apiKey;

    protected string $baseUrl;

    protected ?string $ipnSecret;

    public function __construct()
    {
        $this->apiKey = config('services.nowpayments.api_key');
        $this->baseUrl = config('services.nowpayments.base_url', 'https://api.nowpayments.io/v1/');
        $this->ipnSecret = config('services.nowpayments.ipn_secret');
    }

    /**
     * Create a payment invoice.
     */
    public function createInvoice(array $data): ?object
    {
        try {
            $response = Http::withHeaders([
                'x-api-key' => $this->apiKey,
                'Content-Type' => 'application/json',
            ])
                ->timeout(60)
                ->connectTimeout(30)
                ->post($this->baseUrl.'invoice', $data);

            if ($response->successful()) {
                return $response->object();
            }

            Log::error('NowPayments Create Invoice Failed', [
                'status' => $response->status(),
                'body' => $response->body(),
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            Log::error('NowPayments Create Invoice Exception', [
                'message' => $e->getMessage(),
                'data' => $data,
            ]);
        }

        return null;
    }

    /**
     * Create a payment (Legacy/Direct).
     */
    public function createPayment(array $data): ?object
    {
        try {
            $response = Http::withHeaders([
                'x-api-key' => $this->apiKey,
                'Content-Type' => 'application/json',
            ])
                ->timeout(60)
                ->connectTimeout(30)
                ->post($this->baseUrl.'payment', $data);

            if ($response->successful()) {
                return $response->object();
            }

            Log::error('NowPayments Create Payment Failed', [
                'status' => $response->status(),
                'body' => $response->body(),
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            Log::error('NowPayments Create Payment Exception', [
                'message' => $e->getMessage(),
                'data' => $data,
            ]);
        }

        return null;
    }

    /**
     * Get payment status.
     */
    public function getPaymentStatus(string $paymentId): ?object
    {
        try {
            $response = Http::withHeaders([
                'x-api-key' => $this->apiKey,
            ])
                ->timeout(60)
                ->connectTimeout(30)
                ->get($this->baseUrl."payment/{$paymentId}");

            if ($response->successful()) {
                return $response->object();
            }
        } catch (\Exception $e) {
            Log::error('NowPayments Get Payment Status Exception', [
                'payment_id' => $paymentId,
                'message' => $e->getMessage(),
            ]);
        }

        return null;
    }

    /**
     * Verify IPN signature.
     */
    public function verifyIpn(array $data, string $signature): bool
    {
        if (! $this->ipnSecret) {
            return false;
        }

        // Sort keys alphabetically
        ksort($data);
        $jsonString = json_encode($data, JSON_UNESCAPED_SLASHES);

        $hmac = hash_hmac('sha512', $jsonString, $this->ipnSecret);

        return hash_equals($hmac, $signature);
    }
}
