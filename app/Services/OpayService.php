<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class OpayService
{
    protected $merchantId;

    protected $publicKey;

    protected $privateKey;

    protected $baseUrl;

    protected CurrencyConverter $currencyConverter;

    public function __construct(CurrencyConverter $currencyConverter)
    {
        $this->merchantId = config('services.opay.merchant_id');
        $this->publicKey = config('services.opay.public_key');
        $this->privateKey = config('services.opay.private_key');
        $this->baseUrl = config('services.opay.base_url');
        $this->currencyConverter = $currencyConverter;
    }

    public function initiatePayment(array $data): array
    {
        $reference = $data['reference'] ?? 'OP'.time().Str::random(10);

        // Convert USD amount to NGN
        $amountNgn = $this->currencyConverter->convertUsdToNgn($data['amount']);

        $payload = [
            'country' => 'NG',
            'reference' => $reference,
            'amount' => [
                'total' => (int) ($amountNgn * 100), // Convert to kobo
                'currency' => 'NGN',
            ],
            'returnUrl' => $data['return_url'],
            'callbackUrl' => $data['callback_url'] ?? config('services.opay.callback_url'),
            'cancelUrl' => $data['return_url'],
            'expireAt' => 30, // Expire in 30 minutes
            'userInfo' => [
                'userEmail' => $data['email'] ?? '',
                'userId' => $data['user_id'] ?? '',
                'userMobile' => $data['phone'] ?? '',
                'userName' => $data['user_name'] ?? '',
            ],
            'product' => [
                'name' => $data['product_name'],
                'description' => $data['product_description'] ?? $data['product_name'],
            ],
        ];

        $signature = $this->generateSignature($payload);

        $response = Http::timeout(30)
            ->retry(3, 100)
            ->withHeaders([
                'Authorization' => 'Bearer '.$this->publicKey,
                'MerchantId' => $this->merchantId,
            ])->post($this->baseUrl.'/api/v1/international/cashier/create', [
                ...$payload,
                'signature' => $signature,
            ]);

        if ($response->successful()) {
            $result = $response->json();

            if ($result['code'] === '00000') {
                return [
                    'success' => true,
                    'reference' => $reference,
                    'payment_url' => $result['data']['cashierUrl'],
                    'order_no' => $result['data']['orderNo'],
                ];
            }
        }

        return [
            'success' => false,
            'message' => $response->json()['message'] ?? 'Payment initialization failed',
        ];
    }

    public function verifyPayment(string $reference): array
    {
        $payload = [
            'reference' => $reference,
            'orderNo' => $reference,
        ];

        $signature = $this->generateSignature($payload);

        $response = Http::timeout(30)
            ->retry(3, 100)
            ->withHeaders([
                'Authorization' => 'Bearer '.$this->publicKey,
                'MerchantId' => $this->merchantId,
            ])->post($this->baseUrl.'/api/v1/international/cashier/status', [
                ...$payload,
                'signature' => $signature,
            ]);

        if ($response->successful()) {
            $result = $response->json();

            return [
                'success' => $result['code'] === '00000',
                'status' => $result['data']['status'] ?? 'PENDING',
                'data' => $result['data'] ?? [],
            ];
        }

        return [
            'success' => false,
            'message' => 'Verification failed',
        ];
    }

    protected function generateSignature(array $data): string
    {
        ksort($data);
        $stringToSign = '';

        foreach ($data as $key => $value) {
            if (is_array($value)) {
                ksort($value);
                $stringToSign .= $key.'='.json_encode($value).'&';
            } else {
                $stringToSign .= $key.'='.$value.'&';
            }
        }

        $stringToSign = rtrim($stringToSign, '&');
        $stringToSign .= '&'.$this->privateKey;

        return hash('sha512', $stringToSign);
    }
}
