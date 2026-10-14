<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Court;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Court list behind the case editor — added as cases come in, not seeded up front. */
class CourtController extends Controller
{
    public const TYPES = [
        'supreme_court', 'high_court', 'district_court', 'civil_court', 'nclt', 'nclat',
        'consumer_national', 'consumer_state', 'consumer_district', 'rera_appellate_tribunal', 'other',
    ];

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'court_type' => ['required', Rule::in(self::TYPES)],
            'state_id' => ['nullable', Rule::exists('states', 'id')],
            'city_id' => ['nullable', Rule::exists('cities', 'id')],
        ]);

        if (Court::where('name', $data['name'])->where('court_type', $data['court_type'])->exists()) {
            return back()->with('error', "{$data['name']} is already listed.");
        }

        $court = Court::create($data);

        return back()->with('success', "{$court->name} added.");
    }
}
