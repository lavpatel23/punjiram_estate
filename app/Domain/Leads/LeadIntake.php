<?php

namespace App\Domain\Leads;

use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Project;
use App\Models\SiteVisit;
use App\Models\User;
use App\Notifications\EnquiryReceived;
use App\Notifications\NewLeadForTeam;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/**
 * Turns a buyer's enquiry or site-visit request into a lead (requirements §4 step 7).
 * Leads always come to PUNJIRAM first; a lead manager hands them to the developer (LeadHandover).
 */
class LeadIntake
{
    /** @param array<string, mixed> $data validated StoreEnquiryRequest data */
    public function submit(Project $project, array $data, Request $request): Lead
    {
        $phone = self::normalizePhone($data['phone']);

        $duplicateOf = Lead::query()
            ->where('project_id', $project->id)
            ->where('phone', $phone)
            ->where('created_at', '>=', now()->subHours(config('punjiram.lead_duplicate_hours')))
            ->whereNull('duplicate_of_lead_id')
            ->latest('id')
            ->value('id');

        $utm = $request->session()->get('utm', []);

        $lead = DB::transaction(function () use ($project, $data, $request, $phone, $duplicateOf, $utm) {
            $lead = Lead::create([
                'lead_type' => $data['lead_type'],
                'project_id' => $project->id,
                'developer_id' => $project->developer_id,
                'user_id' => $request->user()?->id,
                'name' => trim($data['name']),
                'phone' => $phone,
                'email' => isset($data['email']) ? strtolower(trim($data['email'])) : null,
                'buyer_city' => $data['buyer_city'] ?? null,
                'configuration_interest' => $data['configuration_interest'] ?? null,
                'message' => $data['message'] ?? null,
                'preferred_contact' => $data['preferred_contact'] ?? 'phone',
                'source_page' => $data['source_page'] ?? 'project_detail',
                'utm_source' => $utm['utm_source'] ?? null,
                'utm_medium' => $utm['utm_medium'] ?? null,
                'utm_campaign' => $utm['utm_campaign'] ?? null,
                'ip_address' => $request->ip(),
                'user_agent' => mb_substr((string) $request->userAgent(), 0, 500) ?: null,
                'consent_given' => true,
                'consent_text_version' => config('punjiram.consent_text_version'),
                'consent_at' => now(),
                'status' => 'new',
                'duplicate_of_lead_id' => $duplicateOf,
            ]);

            if ($data['lead_type'] === 'site_visit') {
                SiteVisit::create([
                    'lead_id' => $lead->id,
                    'project_id' => $project->id,
                    'requested_date' => $data['visit_date'],
                    'requested_slot' => $data['visit_slot'],
                    'visitors_count' => $data['visitors_count'] ?? 1,
                ]);
            }

            LeadActivity::create([
                'lead_id' => $lead->id,
                'activity_type' => 'note',
                'note' => $duplicateOf ? "Repeat enquiry — same phone and project as lead #{$duplicateOf}." : 'Received on the website.',
            ]);

            return $lead;
        });

        // A repeat within the window is kept for the record but nobody is notified again.
        if (! $duplicateOf) {
            if ($lead->email) {
                Notification::route('mail', $lead->email)->notify(new EnquiryReceived($lead));
            }

            Notification::send(User::role('lead_manager')->where('status', 'active')->get(), new NewLeadForTeam($lead));
        }

        return $lead;
    }

    /** "+91 98765-43210" / "098765 43210" / "9876543210" → "+919876543210". */
    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);

        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2);
        } elseif (strlen($digits) === 11 && str_starts_with($digits, '0')) {
            $digits = substr($digits, 1);
        }

        return '+91'.$digits;
    }
}
