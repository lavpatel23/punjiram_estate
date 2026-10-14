<?php

namespace Tests\Unit\Rera;

use App\Domain\Rera\PayloadSanitizer;
use PHPUnit\Framework\TestCase;

class PayloadSanitizerTest extends TestCase
{
    public function test_file_references_become_existence_flags(): void
    {
        [$clean] = (new PayloadSanitizer)->sanitize([
            'docs' => [
                ['name' => 'Commencement Certificate', 'documentUid' => 'X1', 'downloadUrl' => 'https://portal/x'],
                ['name' => 'Title Report', 'documentUid' => null, 'downloadUrl' => null],
                ['name' => 'AIRPORT', 'documentUid' => 'Y', 'downloadUrl' => 'https://portal/y', 'blockName' => 'A'],
            ],
        ]);

        $this->assertSame([
            ['name' => 'Commencement Certificate', 'available' => true],
            ['name' => 'Title Report', 'available' => false],
            ['name' => 'AIRPORT', 'available' => true, 'blockName' => 'A'],
        ], $clean['docs']);
    }

    public function test_personal_data_is_removed_and_company_pan_is_lifted_out(): void
    {
        [$clean, $secrets] = (new PayloadSanitizer)->sanitize([
            'Promoters' => [
                'panNo' => 'AAACZ0000Z',
                'associates' => [['name' => 'A PERSON', 'panNo' => 'P', 'mobile' => 'M', 'email' => 'E', 'address' => 'H', 'pinCode' => '1']],
            ],
        ]);

        $this->assertSame('AAACZ0000Z', $secrets['promoter_pan']);
        $this->assertArrayNotHasKey('panNo', $clean['Promoters']);
        $this->assertSame([['name' => 'A PERSON']], $clean['Promoters']['associates']);
    }

    public function test_hash_ignores_key_order(): void
    {
        $s = new PayloadSanitizer;

        $this->assertSame($s->hash(['a' => 1, 'b' => ['x' => 1, 'y' => 2]]), $s->hash(['b' => ['y' => 2, 'x' => 1], 'a' => 1]));
        $this->assertNotSame($s->hash(['list' => [1, 2]]), $s->hash(['list' => [2, 1]]));
    }
}
