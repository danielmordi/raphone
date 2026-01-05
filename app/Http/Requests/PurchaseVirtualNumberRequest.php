<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PurchaseVirtualNumberRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $allowedDurations = $this->input('payment_method') === 'nowpayments'
            ? 'in:6,12'
            : 'in:3,6,12';

        return [
            'phone_number' => ['required', 'string'],
            'country_code' => ['required', 'string', 'min:2', 'max:2'],
            'type' => ['required', 'string', 'in:local,mobile,tollFree'],
            'duration' => ['required', 'integer', $allowedDurations],
            'payment_method' => ['required', 'string', 'in:credits,nowpayments,opay'],
        ];
    }

    public function messages(): array
    {
        return [
            'duration.in' => $this->input('payment_method') === 'nowpayments'
                ? 'Crypto payments require a minimum duration of 6 months.'
                : 'Duration must be 3, 6, or 12 months.',
        ];
    }
}
