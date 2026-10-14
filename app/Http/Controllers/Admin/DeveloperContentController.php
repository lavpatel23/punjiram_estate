<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Developer;
use App\Models\DeveloperAward;
use App\Models\DeveloperContact;
use App\Models\DeveloperEntity;
use App\Models\DeveloperMembership;
use App\Models\Media;
use App\Models\Person;
use App\Models\PersonRole;
use App\Support\Names;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * What the content team adds to a developer profile on top of RERA: logo, cover, gallery, people
 * (with photos), contacts, memberships and awards. Images come from the developer or a licensed
 * source — never from the RERA portal (media.source_kind cannot be 'rera_portal').
 */
class DeveloperContentController extends Controller
{
    public const PERSON_ROLES = [
        'founder', 'chairman', 'managing_director', 'director', 'whole_time_director', 'partner', 'designated_partner',
        'proprietor', 'promoter', 'authorized_signatory', 'ceo', 'cfo', 'key_managerial', 'other',
    ];

    public const CONTACT_TYPES = ['sales', 'customer_support', 'corporate', 'grievance', 'media', 'nri_desk'];

    public const IMAGE_SOURCES = [SourceKind::DeveloperDocument, SourceKind::LicensedProvider, SourceKind::AdminEntry];

    // ── Logo and cover ────────────────────────────────────────────────────────────

    public function storeImage(Request $request, Developer $developer, string $kind): RedirectResponse
    {
        abort_unless(in_array($kind, ['logo', 'cover'], true), 404);

        $data = $request->validate([
            'file' => $kind === 'logo'
                ? ['required', 'image', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048', 'dimensions:min_width=96,min_height=96']
                : ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192', 'dimensions:min_width=1200,min_height=400'],
            'source_kind' => ['required', Rule::in(array_map(fn ($s) => $s->value, self::IMAGE_SOURCES))],
        ], [
            'file.dimensions' => $kind === 'logo' ? 'The logo must be at least 96 × 96 pixels.' : 'The cover must be at least 1200 × 400 pixels.',
        ]);

        DB::transaction(function () use ($developer, $kind, $data, $request) {
            $this->deleteMedia($developer, $kind);
            $media = $this->storeMedia($developer, $data['file'], $kind, $data['source_kind'], $request->user()->id, primary: true);
            $developer->update([$kind === 'logo' ? 'logo_path' : 'cover_image_path' => $media->path]);
        });

        return back()->with('success', ucfirst($kind).' updated.');
    }

    public function destroyImage(Developer $developer, string $kind): RedirectResponse
    {
        abort_unless(in_array($kind, ['logo', 'cover'], true), 404);

        $this->deleteMedia($developer, $kind);
        $developer->update([$kind === 'logo' ? 'logo_path' : 'cover_image_path' => null]);

        return back()->with('success', ucfirst($kind).' removed.');
    }

    // ── Gallery ───────────────────────────────────────────────────────────────────

    public function storeGallery(Request $request, Developer $developer): RedirectResponse
    {
        $data = $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:8192', 'dimensions:min_width=600,min_height=400'],
            'source_kind' => ['required', Rule::in(array_map(fn ($s) => $s->value, self::IMAGE_SOURCES))],
            'caption' => ['nullable', 'string', 'max:255'],
        ], ['files.*.dimensions' => 'Images must be at least 600 × 400 pixels.']);

        foreach ($data['files'] as $file) {
            $this->storeMedia($developer, $file, 'gallery', $data['source_kind'], $request->user()->id, caption: $data['caption'] ?? null);
        }

        return back()->with('success', count($data['files']).' image(s) added to the gallery.');
    }

    public function updateGallery(Request $request, Developer $developer, Media $media): RedirectResponse
    {
        $this->ownMedia($developer, $media);
        $media->update($request->validate(['caption' => ['nullable', 'string', 'max:255'], 'sort_order' => ['nullable', 'integer', 'min:0', 'max:999']]));

        return back()->with('success', 'Image updated.');
    }

    public function destroyGallery(Developer $developer, Media $media): RedirectResponse
    {
        $this->ownMedia($developer, $media);
        $this->removeFile($media);
        $media->delete();

        return back()->with('success', 'Image removed.');
    }

    // ── People ────────────────────────────────────────────────────────────────────

    public function storePerson(Request $request, Developer $developer): RedirectResponse
    {
        $data = $this->validatePerson($request, $developer);

        DB::transaction(function () use ($data, $developer, $request) {
            $person = Person::create([
                'slug' => $this->uniquePersonSlug($data['full_name']),
                'full_name' => $data['full_name'],
                'normalized_name' => Names::normalize($data['full_name']),
                'bio_short' => $data['bio_short'] ?? null,
                'din' => $data['din'] ?? null,
                'linkedin_url' => $data['linkedin_url'] ?? null,
                'verification_status' => VerificationStatus::DeveloperProvided,
            ]);
            $this->savePhoto($request, $person, $data);

            PersonRole::create([
                'person_id' => $person->id,
                'developer_id' => empty($data['developer_entity_id']) ? $developer->id : null,
                'developer_entity_id' => $data['developer_entity_id'] ?? null,
                ...$this->roleFields($data),
                'source_kind' => SourceKind::AdminEntry,
                'verification_status' => VerificationStatus::DeveloperProvided,
            ]);
        });

        return back()->with('success', "{$data['full_name']} added.");
    }

    public function updatePerson(Request $request, Developer $developer, PersonRole $role): RedirectResponse
    {
        $this->ownRole($developer, $role);
        $data = $this->validatePerson($request, $developer, $role);
        $person = $role->person()->firstOrFail();
        $fromRera = $role->source_kind === SourceKind::ReraPortal;

        DB::transaction(function () use ($data, $person, $role, $request, $fromRera) {
            $person->update([
                // The legal name of a RERA-listed person comes from the portal; only our own entries are renamed here.
                ...($fromRera ? [] : ['full_name' => $data['full_name'], 'normalized_name' => Names::normalize($data['full_name'])]),
                'bio_short' => $data['bio_short'] ?? null,
                'din' => $data['din'] ?? null,
                'linkedin_url' => $data['linkedin_url'] ?? null,
            ]);
            $this->savePhoto($request, $person, $data);

            $role->update($fromRera ? collect($this->roleFields($data))->except('role')->all() : $this->roleFields($data));
        });

        return back()->with('success', "{$person->full_name} updated.");
    }

    public function destroyPerson(Developer $developer, PersonRole $role): RedirectResponse
    {
        $this->ownRole($developer, $role);

        if ($role->source_kind === SourceKind::ReraPortal) {
            return back()->with('error', 'This person is listed on RERA and comes back with every import. Hide them from the profile hero instead.');
        }

        $person = $role->person()->firstOrFail();
        $role->delete();

        if (! PersonRole::where('person_id', $person->id)->exists()) {
            if ($person->photo_path) {
                Storage::disk('public')->delete($person->photo_path);
            }
            $person->delete();
        }

        return back()->with('success', "{$person->full_name} removed.");
    }

    // ── Contacts, memberships, awards ─────────────────────────────────────────────

    public function storeContact(Request $request, Developer $developer): RedirectResponse
    {
        DeveloperContact::create(['developer_id' => $developer->id, ...$this->validateContact($request)]);

        return back()->with('success', 'Contact added.');
    }

    public function updateContact(Request $request, Developer $developer, DeveloperContact $contact): RedirectResponse
    {
        abort_unless($contact->developer_id === $developer->id, 404);
        $contact->update($this->validateContact($request));

        return back()->with('success', 'Contact updated.');
    }

    public function destroyContact(Developer $developer, DeveloperContact $contact): RedirectResponse
    {
        abort_unless($contact->developer_id === $developer->id, 404);
        $contact->delete();

        return back()->with('success', 'Contact removed.');
    }

    public function storeMembership(Request $request, Developer $developer): RedirectResponse
    {
        DeveloperMembership::create(['developer_id' => $developer->id, ...$this->validateMembership($request)]);

        return back()->with('success', 'Membership added.');
    }

    public function updateMembership(Request $request, Developer $developer, DeveloperMembership $membership): RedirectResponse
    {
        abort_unless($membership->developer_id === $developer->id, 404);
        $membership->update($this->validateMembership($request));

        return back()->with('success', 'Membership updated.');
    }

    public function destroyMembership(Developer $developer, DeveloperMembership $membership): RedirectResponse
    {
        abort_unless($membership->developer_id === $developer->id, 404);
        $membership->delete();

        return back()->with('success', 'Membership removed.');
    }

    public function storeAward(Request $request, Developer $developer): RedirectResponse
    {
        DeveloperAward::create(['developer_id' => $developer->id, ...$this->validateAward($request, $developer)]);

        return back()->with('success', 'Award added.');
    }

    public function updateAward(Request $request, Developer $developer, DeveloperAward $award): RedirectResponse
    {
        abort_unless($award->developer_id === $developer->id, 404);
        $award->update($this->validateAward($request, $developer));

        return back()->with('success', 'Award updated.');
    }

    public function destroyAward(Developer $developer, DeveloperAward $award): RedirectResponse
    {
        abort_unless($award->developer_id === $developer->id, 404);
        $award->delete();

        return back()->with('success', 'Award removed.');
    }

    // ── Validation ────────────────────────────────────────────────────────────────

    /** @return array<string, mixed> */
    private function validatePerson(Request $request, Developer $developer, ?PersonRole $role = null): array
    {
        return $request->validate([
            'full_name' => ['required', 'string', 'min:3', 'max:200'],
            'role' => ['required', Rule::in(self::PERSON_ROLES)],
            'designation' => ['nullable', 'string', 'max:120'],
            'developer_entity_id' => ['nullable', 'integer', Rule::exists('developer_entities', 'id')->where('developer_id', $developer->id)],
            'bio_short' => ['nullable', 'string', 'max:500'],
            'din' => ['nullable', 'digits:8', Rule::unique('people', 'din')->ignore($role?->person_id)],
            'linkedin_url' => ['nullable', 'url:https', 'max:300', 'regex:#^https://([a-z]{2,3}\.)?linkedin\.com/#i'],
            'appointed_on' => ['nullable', 'date', 'before_or_equal:today'],
            'is_highlighted' => ['boolean'],
            'display_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096', 'dimensions:min_width=200,min_height=200'],
            'photo_source_kind' => ['required_with:photo', 'nullable', Rule::in(array_map(fn ($s) => $s->value, self::IMAGE_SOURCES))],
            'remove_photo' => ['boolean'],
        ], [
            'photo.dimensions' => 'The photo must be at least 200 × 200 pixels.',
            'linkedin_url.regex' => 'Use a linkedin.com profile link.',
        ]);
    }

    /** @return array<string, mixed> */
    private function roleFields(array $data): array
    {
        return [
            'role' => $data['role'],
            'designation' => $data['designation'] ?? null,
            'appointed_on' => $data['appointed_on'] ?? null,
            'is_highlighted' => (bool) ($data['is_highlighted'] ?? false),
            'display_order' => (int) ($data['display_order'] ?? 0),
        ];
    }

    /** @return array<string, mixed> */
    private function validateContact(Request $request): array
    {
        $data = $request->validate([
            'contact_type' => ['required', Rule::in(self::CONTACT_TYPES)],
            'label' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]{6,20}$/', 'required_without_all:email,whatsapp'],
            'email' => ['nullable', 'email', 'max:255'],
            'whatsapp' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]{6,20}$/'],
            'is_public' => ['boolean'],
        ], ['phone.required_without_all' => 'Give at least a phone, WhatsApp number or email.']);

        return [...$data, 'email' => isset($data['email']) ? Str::lower($data['email']) : null, 'is_public' => (bool) ($data['is_public'] ?? false)];
    }

    /** @return array<string, mixed> */
    private function validateMembership(Request $request): array
    {
        return $request->validate([
            'organisation' => ['required', 'string', 'max:150'],
            'membership_no' => ['nullable', 'string', 'max:80'],
            'valid_from' => ['nullable', 'date'],
            'valid_to' => ['nullable', 'date', 'after_or_equal:valid_from'],
            'verification_status' => ['required', Rule::in(['verified', 'developer_provided', 'under_review', 'unverified'])],
        ]);
    }

    /** @return array<string, mixed> */
    private function validateAward(Request $request, Developer $developer): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'awarded_by' => ['nullable', 'string', 'max:200'],
            'award_year' => ['nullable', 'integer', 'min:1950', 'max:'.now()->year],
            'project_id' => ['nullable', 'integer', Rule::exists('projects', 'id')->where('developer_id', $developer->id)],
            'source_url' => ['nullable', 'url:http,https', 'max:500'],
            'verification_status' => ['required', Rule::in(['verified', 'developer_provided', 'under_review', 'unverified'])],
        ]);
    }

    // ── Files ─────────────────────────────────────────────────────────────────────

    private function storeMedia(Developer $developer, UploadedFile $file, string $collection, string $source, int $userId, bool $primary = false, ?string $caption = null): Media
    {
        $path = $file->store("developers/{$developer->public_id}/{$collection}", 'public');
        [$width, $height] = @getimagesize($file->getRealPath()) ?: [null, null];

        return Media::create([
            'mediable_type' => $developer->getMorphClass(),
            'mediable_id' => $developer->id,
            'collection' => $collection,
            'disk' => 'public',
            'path' => $path,
            'mime_type' => $file->getMimeType(),
            'size_bytes' => $file->getSize(),
            'width' => $width,
            'height' => $height,
            'caption' => $caption,
            'alt_text' => $caption ?? "{$developer->brand_name} {$collection}",
            'source_kind' => $source,
            'uploaded_by' => $userId,
            'is_primary' => $primary,
            'sort_order' => (int) Media::where('mediable_type', $developer->getMorphClass())->where('mediable_id', $developer->id)->where('collection', $collection)->max('sort_order') + 1,
        ]);
    }

    private function deleteMedia(Developer $developer, string $collection): void
    {
        Media::where('mediable_type', $developer->getMorphClass())->where('mediable_id', $developer->id)->where('collection', $collection)->get()
            ->each(function (Media $media) {
                $this->removeFile($media);
                $media->delete();
            });
    }

    private function removeFile(Media $media): void
    {
        if ($media->path) {
            Storage::disk($media->disk)->delete($media->path);
        }
    }

    private function savePhoto(Request $request, Person $person, array $data): void
    {
        if (($data['remove_photo'] ?? false) || $request->hasFile('photo')) {
            if ($person->photo_path) {
                Storage::disk('public')->delete($person->photo_path);
            }
            $person->update(['photo_path' => null, 'photo_source_kind' => null]);
        }

        if ($request->hasFile('photo')) {
            $person->update([
                'photo_path' => $request->file('photo')->store("people/{$person->public_id}", 'public'),
                'photo_source_kind' => $data['photo_source_kind'],
            ]);
        }
    }

    private function ownMedia(Developer $developer, Media $media): void
    {
        abort_unless($media->mediable_type === $developer->getMorphClass() && $media->mediable_id === $developer->id, 404);
    }

    /** A role belongs to the brand directly or through one of its legal entities. */
    private function ownRole(Developer $developer, PersonRole $role): void
    {
        abort_unless(
            $role->developer_id === $developer->id
                || ($role->developer_entity_id && DeveloperEntity::whereKey($role->developer_entity_id)->where('developer_id', $developer->id)->exists()),
            404,
        );
    }

    private function uniquePersonSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'person';
        $slug = $base;

        for ($i = 2; Person::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
