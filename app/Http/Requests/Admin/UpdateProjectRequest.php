<?php

namespace App\Http\Requests\Admin;

use App\Enums\ProjectStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('projects.manage');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $project = $this->route('project');

        return [
            'name' => ['required', 'string', 'max:200'],
            'slug' => ['required', 'string', 'max:180', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('projects', 'slug')->ignore($project?->id)],
            'tagline' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'developer_id' => ['nullable', 'integer', 'exists:developers,id'],
            'project_type' => ['required', Rule::in(['residential', 'commercial', 'mixed_use', 'plotted', 'villa', 'township', 'industrial', 'other'])],
            'status' => ['required', Rule::enum(ProjectStatus::class)],
            'locality_id' => ['nullable', 'integer', Rule::exists('localities', 'id')->where('city_id', $project?->city_id)],
            'address_line' => ['nullable', 'string', 'max:255'],
            'pincode' => ['nullable', 'digits:6'],
            'total_units' => ['nullable', 'integer', 'min:1'],
            'total_towers' => ['nullable', 'integer', 'min:1', 'max:500'],
            'land_area_sqm' => ['nullable', 'numeric', 'min:1', 'max:99999999'],
            'open_space_pct' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90', 'required_with:longitude'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180', 'required_with:latitude'],
            'max_floors' => ['nullable', 'integer', 'min:0', 'max:200'],
            'launch_date' => ['nullable', 'date'],
            'marketed_possession_date' => ['nullable', 'date'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'slug.regex' => 'Use lower-case letters, numbers and hyphens only.',
            'locality_id.exists' => 'Choose a locality in this project\'s city.',
        ];
    }
}
