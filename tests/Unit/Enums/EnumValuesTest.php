<?php

namespace Tests\Unit\Enums;

use App\Enums\SourceKind;
use App\Enums\VerificationStatus;
use PHPUnit\Framework\TestCase;

class EnumValuesTest extends TestCase
{
    public function test_values_except_removes_the_rera_portal(): void
    {
        $this->assertContains('rera_portal', SourceKind::values());
        $this->assertNotContains('rera_portal', SourceKind::valuesExcept(SourceKind::ReraPortal));
        $this->assertCount(count(SourceKind::cases()) - 1, SourceKind::valuesExcept(SourceKind::ReraPortal));
    }

    public function test_all_requirement_badges_exist(): void
    {
        foreach (['verified', 'source_available', 'developer_provided', 'under_review', 'public_record'] as $badge) {
            $this->assertNotNull(VerificationStatus::tryFrom($badge));
        }
    }
}
