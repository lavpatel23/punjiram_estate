<?php

namespace Tests\Feature\Admin;

use App\Domain\Rera\Adapters\GujaratReraAdapter;
use App\Domain\Rera\ReraImporter;
use App\Models\Developer;
use App\Models\DeveloperAward;
use App\Models\DeveloperContact;
use App\Models\DeveloperEntity;
use App\Models\DeveloperMembership;
use App\Models\Media;
use App\Models\Person;
use App\Models\PersonRole;
use App\Models\Project;
use App\Models\ReviewQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Developer profile CRUD: logo, cover, gallery, people with photos, contacts, memberships, awards, delete. */
class DeveloperContentTest extends TestCase
{
    use RefreshDatabase;

    private Developer $developer;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seedBasics();
        $this->developer = Developer::create(['slug' => 'shivalik-group', 'brand_name' => 'Shivalik Group']);
        $this->actingAs($this->staff('content_reviewer'));
    }

    public function test_logo_and_cover_are_uploaded_replaced_and_removed(): void
    {
        $this->post(route('admin.developers.images.store', [$this->developer, 'logo']), [
            'file' => UploadedFile::fake()->image('logo.png', 300, 300), 'source_kind' => 'developer_document',
        ])->assertSessionHasNoErrors();
        $first = $this->developer->fresh()->logo_path;
        Storage::disk('public')->assertExists($first);

        $this->post(route('admin.developers.images.store', [$this->developer, 'logo']), [
            'file' => UploadedFile::fake()->image('logo2.png', 300, 300), 'source_kind' => 'developer_document',
        ])->assertSessionHasNoErrors();
        Storage::disk('public')->assertMissing($first);
        $this->assertSame(1, Media::where('mediable_id', $this->developer->id)->where('collection', 'logo')->count());

        $this->post(route('admin.developers.images.store', [$this->developer, 'cover']), [
            'file' => UploadedFile::fake()->image('cover.jpg', 600, 300), 'source_kind' => 'developer_document',
        ])->assertSessionHasErrors('file', 'too small for a cover');

        $this->post(route('admin.developers.images.store', [$this->developer, 'logo']), [
            'file' => UploadedFile::fake()->image('logo.png', 300, 300), 'source_kind' => 'rera_portal',
        ])->assertSessionHasErrors('source_kind', 'never RERA files');

        $this->delete(route('admin.developers.images.destroy', [$this->developer, 'logo']))->assertSessionHas('success');
        $this->assertNull($this->developer->fresh()->logo_path);
    }

    public function test_gallery_images_are_added_captioned_and_removed(): void
    {
        $this->post(route('admin.developers.gallery.store', $this->developer), [
            'files' => [UploadedFile::fake()->image('a.jpg', 1200, 800), UploadedFile::fake()->image('b.jpg', 1200, 800)],
            'source_kind' => 'licensed_provider',
        ])->assertSessionHasNoErrors();

        $media = Media::where('mediable_id', $this->developer->id)->where('collection', 'gallery')->get();
        $this->assertCount(2, $media);

        $this->patch(route('admin.developers.gallery.update', [$this->developer, $media[0]]), ['caption' => 'Head office'])->assertSessionHasNoErrors();
        $this->assertSame('Head office', $media[0]->fresh()->caption);

        $this->delete(route('admin.developers.gallery.destroy', [$this->developer, $media[1]]))->assertSessionHas('success');
        $this->assertSame(1, Media::where('mediable_id', $this->developer->id)->where('collection', 'gallery')->count());
    }

    public function test_people_are_added_with_photos_edited_and_removed(): void
    {
        $this->post(route('admin.developers.people.store', $this->developer), [
            'full_name' => 'Chitrak Shah', 'role' => 'founder', 'designation' => 'Co-founder', 'bio_short' => 'Civil engineer.',
            'linkedin_url' => 'https://www.linkedin.com/in/example', 'is_highlighted' => true,
            'photo' => UploadedFile::fake()->image('p.jpg', 400, 400), 'photo_source_kind' => 'developer_document',
        ])->assertSessionHasNoErrors();

        $role = PersonRole::where('developer_id', $this->developer->id)->sole();
        $this->assertSame('Co-founder', $role->designation);
        $this->assertTrue($role->is_highlighted);
        Storage::disk('public')->assertExists(Person::sole()->photo_path);

        $this->post(route('admin.developers.people.update', [$this->developer, $role]), [
            'full_name' => 'Chitrak S. Shah', 'role' => 'managing_director', 'remove_photo' => true,
        ])->assertSessionHasNoErrors();
        $this->assertSame('Chitrak S. Shah', Person::sole()->full_name);
        $this->assertNull(Person::sole()->photo_path);

        $this->post(route('admin.developers.people.store', $this->developer), ['full_name' => 'X Y', 'role' => 'founder', 'linkedin_url' => 'https://evil.example/in/x'])
            ->assertSessionHasErrors('linkedin_url');

        $this->delete(route('admin.developers.people.destroy', [$this->developer, $role]))->assertSessionHas('success');
        $this->assertSame(0, Person::count());
    }

    public function test_people_from_rera_keep_their_name_and_cannot_be_deleted(): void
    {
        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-residences.json')), true);
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);
        DeveloperEntity::query()->update(['developer_id' => $this->developer->id]);
        $role = PersonRole::where('source_kind', 'rera_portal')->firstOrFail();
        $name = $role->person->full_name;

        $this->post(route('admin.developers.people.update', [$this->developer, $role]), [
            'full_name' => 'Someone Else', 'role' => 'ceo', 'designation' => 'Chairman',
        ])->assertSessionHasNoErrors();

        $this->assertSame($name, $role->person->fresh()->full_name);
        $this->assertSame('Chairman', $role->fresh()->designation);
        $this->assertNotSame('ceo', $role->fresh()->role);

        $this->delete(route('admin.developers.people.destroy', [$this->developer, $role]))->assertSessionHas('error');
        $this->assertNotNull($role->fresh());
    }

    public function test_contacts_memberships_and_awards_crud(): void
    {
        $this->post(route('admin.developers.contacts.store', $this->developer), ['contact_type' => 'sales', 'email' => 'Sales@Example.com', 'is_public' => false])
            ->assertSessionHasNoErrors();
        $contact = DeveloperContact::sole();
        $this->assertSame('sales@example.com', $contact->email);
        $this->post(route('admin.developers.contacts.store', $this->developer), ['contact_type' => 'sales'])->assertSessionHasErrors('phone');
        $this->put(route('admin.developers.contacts.update', [$this->developer, $contact]), ['contact_type' => 'corporate', 'phone' => '+91 79 4000 0000', 'is_public' => true])
            ->assertSessionHasNoErrors();
        $this->assertTrue($contact->fresh()->is_public);

        $this->post(route('admin.developers.memberships.store', $this->developer), [
            'organisation' => 'CREDAI Ahmedabad', 'valid_from' => '2024-04-01', 'valid_to' => '2023-01-01', 'verification_status' => 'developer_provided',
        ])->assertSessionHasErrors('valid_to');
        $this->post(route('admin.developers.memberships.store', $this->developer), ['organisation' => 'CREDAI Ahmedabad', 'verification_status' => 'verified'])
            ->assertSessionHasNoErrors();

        $this->post(route('admin.developers.awards.store', $this->developer), ['title' => 'Best Residential Project', 'award_year' => 2023, 'verification_status' => 'developer_provided'])
            ->assertSessionHasNoErrors();

        $this->get(route('admin.developers.edit', $this->developer))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->has('contacts', 1)->has('memberships', 1)->has('awards', 1)->has('images.gallery', 0)->has('options.roles'));

        $this->delete(route('admin.developers.awards.destroy', [$this->developer, DeveloperAward::sole()]))->assertSessionHas('success');
        $this->delete(route('admin.developers.memberships.destroy', [$this->developer, DeveloperMembership::sole()]))->assertSessionHas('success');
        $this->delete(route('admin.developers.contacts.destroy', [$this->developer, $contact]))->assertSessionHas('success');
        $this->assertSame(0, DeveloperContact::count() + DeveloperMembership::count() + DeveloperAward::count());
    }

    public function test_records_of_another_developer_cannot_be_touched(): void
    {
        $other = Developer::create(['slug' => 'other', 'brand_name' => 'Other']);
        $contact = DeveloperContact::create(['developer_id' => $other->id, 'contact_type' => 'sales', 'phone' => '9999988888']);

        $this->delete(route('admin.developers.contacts.destroy', [$this->developer, $contact]))->assertNotFound();
    }

    public function test_deleting_a_brand_returns_its_entities_to_the_review_queue(): void
    {
        $payload = json_decode(file_get_contents(base_path('tests/Fixtures/rera/gujrera/shivalik-residences.json')), true);
        app(ReraImporter::class)->import(app(GujaratReraAdapter::class), $payload);
        DeveloperEntity::query()->update(['developer_id' => $this->developer->id]);
        Project::query()->update(['developer_id' => $this->developer->id]);
        ReviewQueue::query()->update(['is_open' => null]);

        $this->developer->update(['publish_state' => 'published']);
        $this->delete(route('admin.developers.destroy', $this->developer))->assertSessionHas('error');

        $this->developer->update(['publish_state' => 'draft']);
        $this->delete(route('admin.developers.destroy', $this->developer))->assertRedirect(route('admin.developers.index'));

        $this->assertSoftDeleted($this->developer);
        $this->assertSame(0, DeveloperEntity::whereNotNull('developer_id')->count());
        $this->assertSame(0, Project::whereNotNull('developer_id')->count());
        $this->assertSame(1, ReviewQueue::where('queue', 'entity_match')->where('is_open', true)->count());
    }

    public function test_lead_managers_cannot_edit_developer_content(): void
    {
        $this->actingAs($this->staff('lead_manager'))
            ->post(route('admin.developers.contacts.store', $this->developer), ['contact_type' => 'sales', 'phone' => '9999988888'])
            ->assertForbidden();
    }
}
