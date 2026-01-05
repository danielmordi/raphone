<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TopUpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $minAmount = $this->input('payment_method') === 'nowpayments' ? 15 : 1;

        return [
            'payment_method' => ['required', 'string', 'in:nowpayments,opay'],
            'amount' => ['required', 'numeric', "min:{$minAmount}", 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.min' => $this->input('payment_method') === 'nowpayments'
                ? 'Minimum top-up amount for crypto payments is $15.'
                : 'Minimum top-up amount is $1.',
        ];
    }
}
