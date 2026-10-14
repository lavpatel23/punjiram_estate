<?php

namespace App\Http\Controllers\Web;

use App\Domain\Projects\SearchQuery;
use App\Enums\ReviewState;
use App\Http\Controllers\Controller;
use App\Http\Presenters\PublicPresenter;
use App\Models\ReraRegistration;
use App\Models\SearchLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Public RERA verification tool (requirements §7): look up any registration number in our reviewed records. */
class ReraSearchController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $data = $request->validate(['number' => ['nullable', 'string', 'max:150']]);
        $number = $this->normalize($data['number'] ?? '');
        $result = null;
        $suggestions = [];

        if ($number !== '') {
            // Reviewed registrations, plus any whose project is live on the site.
            $reviewed = ReraRegistration::query()
                ->where(fn ($q) => $q->where('review_state', ReviewState::Approved)->orWhereIn('project_id', SearchQuery::visible()->select('projects.id')))
                ->with(['reraPromoter:id,name_on_portal', 'project' => fn ($q) => $q->whereIn('id', SearchQuery::visible()->select('projects.id'))->select('id', 'slug', 'name')]);

            $match = (clone $reviewed)->whereRaw('upper(registration_number) = ?', [$number])->first();

            if ($match) {
                $result = [
                    'number' => $match->registration_number,
                    'projectName' => $match->project_name_on_portal,
                    'promoter' => $match->reraPromoter?->name_on_portal,
                    'status' => $match->normalized_status?->label(),
                    'registeredOn' => $match->registration_date?->toDateString(),
                    'originalCompletion' => $match->original_completion_date?->toDateString(),
                    'revisedCompletion' => $match->revised_completion_date?->toDateString(),
                    'extensions' => $match->extension_count,
                    'verification' => $match->verification_status->value,
                    'source' => PublicPresenter::reraSource($match),
                    'projectSlug' => $match->project?->slug,
                ];
            } else {
                $suggestions = (clone $reviewed)
                    ->whereRaw('similarity(upper(registration_number), ?) > 0.35', [$number])
                    ->orderByRaw('similarity(upper(registration_number), ?) desc', [$number])
                    ->limit(5)
                    ->get(['registration_number', 'project_name_on_portal'])
                    ->map(fn ($r) => ['number' => $r->registration_number, 'projectName' => $r->project_name_on_portal]);
            }

            SearchLog::create([
                'user_id' => $request->user()?->id,
                'session_id' => $request->session()->getId(),
                'search_type' => 'rera',
                'query_text' => $number,
                'results_count' => $result ? 1 : 0,
            ]);
        }

        return Inertia::render('public/rera', [
            'number' => $data['number'] ?? '',
            'searched' => $number !== '',
            'result' => $result,
            'suggestions' => $suggestions,
            'portalUrl' => 'https://gujrera.gujarat.gov.in/',
        ]);
    }

    /** Upper-case, single spaces, no stray spaces around the slashes. */
    private function normalize(string $number): string
    {
        $number = strtoupper(trim(preg_replace('/\s+/', ' ', $number)));

        return preg_replace('#\s*/\s*#', '/', $number);
    }
}
