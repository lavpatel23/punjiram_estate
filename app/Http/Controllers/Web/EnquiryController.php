<?php

namespace App\Http\Controllers\Web;

use App\Domain\Leads\LeadIntake;
use App\Domain\Projects\SearchQuery;
use App\Http\Controllers\Controller;
use App\Http\Requests\Web\StoreEnquiryRequest;
use App\Models\ProjectLeadSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class EnquiryController extends Controller
{
    public function store(StoreEnquiryRequest $request, string $slug, LeadIntake $intake): RedirectResponse
    {
        $project = SearchQuery::visible()->where('slug', $slug)->firstOrFail();
        $isVisit = $request->input('lead_type') === 'site_visit';

        // Honeypot: real people never see or fill the "website" field. Pretend success, store nothing.
        if ($request->filled('website')) {
            Log::info('Enquiry honeypot triggered', ['project' => $project->id, 'ip' => $request->ip()]);

            return back()->with('success', $this->thanks($isVisit));
        }

        if ($isVisit && ProjectLeadSetting::find($project->id)?->site_visit_enabled === false) {
            throw ValidationException::withMessages(['lead_type' => 'Site visits are not available for this project right now — send an enquiry instead.']);
        }

        $lead = $intake->submit($project, $request->validated(), $request);

        return back()->with('success', $this->thanks($isVisit))->with('enquiry', $lead->public_id);
    }

    private function thanks(bool $isVisit): string
    {
        return $isVisit
            ? 'Thanks — we have your site visit request and will confirm a time with you.'
            : 'Thanks — we have your enquiry. Our team will get back to you shortly.';
    }
}
