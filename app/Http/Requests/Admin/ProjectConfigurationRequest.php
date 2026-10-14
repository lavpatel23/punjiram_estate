<?php

namespace App\Http\Requests\Admin;

use App\Enums\SourceKind;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectConfigurationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('projects.manage');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'unit_type' => ['required', Rule::in(['apartment', 'penthouse', 'duplex', 'villa', 'row_house', 'bungalow', 'plot', 'office', 'shop', 'showroom', 'warehouse', 'other'])],
            'bhk' => ['nullable', 'numeric', 'between:0.5,10', 'multiple_of:0.5'],
            'label' => ['required', 'string', 'max:100'],
            'carpet_sqft_min' => ['nullable', 'numeric', 'min:50', 'max:100000'],
            'carpet_sqft_max' => ['nullable', 'numeric', 'gte:carpet_sqft_min', 'max:100000'],
            'builtup_sqft' => ['nullable', 'numeric', 'min:50', 'max:100000'],
            'super_builtup_sqft' => ['nullable', 'numeric', 'min:50', 'max:150000'],
            'total_units' => ['nullable', 'integer', 'min:1'],
            'available_units' => ['nullable', 'integer', 'min:0', 'lte:total_units'],
            'price_on_request' => ['boolean'],
            'price_min' => ['nullable', 'numeric', 'min:100000', 'required_if:price_on_request,false'],
            'price_max' => ['nullable', 'numeric', 'gte:price_min'],
            'price_per_sqft' => ['nullable', 'numeric', 'min:500', 'max:500000'],
            'source_kind' => ['required', Rule::in(SourceKind::valuesExcept(SourceKind::ReraPortal))],
        ];
    }
}
