<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReraRegistration;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * For projects that were already extended when first imported, a reviewer enters the original
 * completion date from the RERA certificate. Once set it can never be changed (on-time is measured against it).
 */
class RegistrationOriginalDateController extends Controller
{
    public function store(Request $request, ReraRegistration $registration): RedirectResponse
    {
        if ($registration->original_completion_date) {
            throw ValidationException::withMessages(['original_completion_date' => 'The original completion date is already set and cannot be changed.']);
        }

        $data = $request->validate([
            'original_completion_date' => array_filter([
                'required', 'date',
                $registration->registration_date ? 'after:'.$registration->registration_date->toDateString() : null,
                $registration->revised_completion_date ? 'before_or_equal:'.$registration->revised_completion_date->toDateString() : null,
            ]),
            'evidence' => ['required', 'string', 'min:5', 'max:500'],
        ], [
            'original_completion_date.before_or_equal' => 'The original date must be on or before the extended (revised) date.',
            'original_completion_date.after' => 'The original date must be after the registration date.',
        ]);

        $registration->forceFill(['original_completion_date' => $data['original_completion_date']])->save();
        Audit::record('original_completion_set', $registration, ['original_completion_date' => null], [
            'original_completion_date' => $data['original_completion_date'],
            'evidence' => $data['evidence'],
        ]);

        return back()->with('success', 'Original completion date recorded.');
    }
}
