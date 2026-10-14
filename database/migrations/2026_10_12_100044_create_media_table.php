<?php

use App\Enums\SourceKind;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->morphs('mediable');
            $table->enum('collection', ['gallery', 'exterior', 'interior', 'amenity', 'master_plan', 'layout_plan', 'floor_plan', 'construction', 'sample_flat', 'location_map', 'logo', 'cover', 'person_photo', 'video']);
            $table->string('disk', 30)->default('s3_public');
            $table->text('path')->nullable();
            $table->text('external_url')->nullable(); // YouTube / Vimeo
            $table->string('mime_type', 100)->nullable();
            $table->bigInteger('size_bytes')->nullable();
            $table->integer('width')->nullable();
            $table->integer('height')->nullable();
            $table->string('caption', 255)->nullable();
            $table->string('alt_text', 255)->nullable();
            $table->date('taken_on')->nullable(); // construction photo date
            $table->enum('source_kind', SourceKind::valuesExcept(SourceKind::ReraPortal))->default('developer_document');
            $table->foreignId('uploaded_by')->nullable()->constrained('users');
            $table->boolean('is_primary')->default(false);
            $table->smallInteger('sort_order')->default(0);
            $table->timestampsTz();
            $table->softDeletesTz();

            $table->index(['mediable_type', 'mediable_id', 'collection', 'sort_order'], 'media_owner');
        });

        Schema::table('project_configurations', function (Blueprint $table) {
            $table->foreign('floor_plan_media_id')->references('id')->on('media');
        });
    }

    public function down(): void
    {
        Schema::table('project_configurations', function (Blueprint $table) {
            $table->dropForeign(['floor_plan_media_id']);
        });

        Schema::dropIfExists('media');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   CHECK (path IS NOT NULL OR external_url IS NOT NULL)
    //   CHECK (source_kind <> 'rera_portal')
};
