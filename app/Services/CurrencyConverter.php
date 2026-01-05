<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CurrencyConverter
{
    public function convertUsdToNgn(float $amountUsd): float
    {
        $rate = $this->getExchangeRate();

        return round($amountUsd * $rate, 2);
    }

    protected function getExchangeRate(): float
    {
        // Cache exchange rate for 1 hour
        return Cache::remember('usd_ngn_rate', 3600, function () {
            try {
                $response = Http::get('https://api.exchangerate-api.com/v4/latest/USD');

                if ($response->successful()) {
                    $data = $response->json();
                    $baseRate = $data['rates']['NGN'] ?? 1650;

                    return $baseRate * 1.0055; // Add 0.55% markup
                }
            } catch (\Exception $e) {
                Log::error('Currency conversion error: '.$e->getMessage());
            }

            // Fallback to approximate rate if API fails (with 0.55% markup)
            return 1650 * 1.0055;
        });
    }
}
