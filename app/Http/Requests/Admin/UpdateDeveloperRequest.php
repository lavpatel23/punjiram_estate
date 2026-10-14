<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDeveloperRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('developers.manage');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $developer = $this->route('developer');

        return [
            'brand_name' => ['required', 'string', 'max:200'],
            'slug' => ['required', 'string', 'max:160', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('developers', 'slug')->ignore($developer?->id)],
            'short_description' => ['nullable', 'string', 'max:300'],
            'about' => ['nullable', 'string', 'max:5000'],
            'founded_year' => ['nullable', 'integer', 'between:1900,'.now()->year],
            'hq_city_id' => ['nullable', 'integer', 'exists:cities,id'],
            'website' => ['nullable', 'url:http,https', 'max:255'],
            'market_tier' => ['nullable', Rule::in(['national', 'tier1_city', 'regional', 'local'])],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['slug.regex' => 'Use lower-case letters, numbers and hyphens only.'];
    }
}
