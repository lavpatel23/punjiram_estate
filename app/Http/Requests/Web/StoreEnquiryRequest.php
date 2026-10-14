<?php

namespace App\Http\Requests\Web;

use App\Domain\Leads\LeadIntake;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEnquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => $this->filled('phone') ? LeadIntake::normalizePhone((string) $this->input('phone')) : null,
            'email' => $this->filled('email') ? strtolower(trim((string) $this->input('email'))) : null,
        ]);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'lead_type' => ['required', Rule::in(['enquiry', 'site_visit', 'callback'])],
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'phone' => ['required', 'regex:/^\+91[6-9]\d{9}$/'],
            'email' => ['nullable', 'email', 'max:255', 'required_if:preferred_contact,email'],
            'buyer_city' => ['nullable', 'string', 'max:100'],
            'configuration_interest' => ['nullable', 'string', 'max:100'],
            'message' => ['nullable', 'string', 'max:1000'],
            'preferred_contact' => ['nullable', Rule::in(['phone', 'whatsapp', 'email'])],
            'visit_date' => ['exclude_unless:lead_type,site_visit', 'required', 'date', 'after:today', 'before_or_equal:'.now()->addDays(60)->toDateString()],
            'visit_slot' => ['exclude_unless:lead_type,site_visit', 'required', Rule::in(['morning', 'afternoon', 'evening'])],
            'visitors_count' => ['exclude_unless:lead_type,site_visit', 'nullable', 'integer', 'between:1,10'],
            'source_page' => ['nullable', Rule::in(['project_detail', 'developer_profile', 'compare'])],
            'consent' => ['accepted'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'phone.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'consent.accepted' => 'Please agree to share your details with the developer — we can\'t pass on your enquiry without it.',
            'visit_date.after' => 'Choose a date from tomorrow onwards.',
            'visit_date.before_or_equal' => 'Choose a date within the next 60 days.',
        ];
    }
}
