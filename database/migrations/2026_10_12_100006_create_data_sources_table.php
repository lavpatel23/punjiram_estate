<?php

use App\Enums\SourceKind;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('data_sources', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique(); // 'gujrera','mca21','ecourts','news_xyz'
            $table->string('name', 150);
            $table->enum('kind', SourceKind::values());
            $table->text('base_url')->nullable();
            $table->foreignId('state_id')->nullable()->constrained('states');
            $table->smallInteger('priority')->default(6);
            $table->boolean('is_official')->default(false); // §13 hierarchy: 1 Official RERA/Govt, 2 Developer docs, 3 Field inspection,
            $table->string('adapter_class', 200)->nullable(); // App\Services\Rera\Adapters\GujaratReraAdapter
            $table->text('usage_terms_notes')->nullable(); // legal notes on permitted use of this source
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('data_sources');
    }

    // Enforced in the application (Form Requests / model rules), not as DB CHECKs:
    //   priority: CHECK (priority BETWEEN 1 AND 6)
};
