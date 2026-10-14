<?php

namespace Tests\Unit\Developers;

use App\Domain\Developers\BrandSignals;
use PHPUnit\Framework\TestCase;

class BrandSignalsTest extends TestCase
{
    private BrandSignals $signals;

    protected function setUp(): void
    {
        $this->signals = new BrandSignals;
    }

    public function test_domains_are_normalised_and_meaningless_ones_ignored(): void
    {
        $this->assertSame('shivalikgroup.com', $this->signals->domain('https://www.ShivalikGroup.com/about'));
        $this->assertSame('shivalikgroup.com', $this->signals->domain('www.shivalikgroup.com'));
        $this->assertSame('shivalikprojects.com', $this->signals->domain('shivalikprojects.com'));
        $this->assertNull($this->signals->domain('gmail.com'));
        $this->assertNull($this->signals->domain('https://gujrera.gujarat.gov.in/viewProjectDetailPage?projectID=4944'));
        $this->assertNull($this->signals->domain('www.facebook.com/somebuilder'));
        $this->assertNull($this->signals->domain('example.test'));
        $this->assertNull($this->signals->domain('NA'));
    }

    public function test_people_and_group_names_match_across_spellings(): void
    {
        $this->assertSame('taral shah', $this->signals->person('TARAL SATISHKUMAR SHAH'));
        $this->assertSame('taral shah', $this->signals->person('Taral S Shah'));
        $this->assertSame('taral shah', $this->signals->person('Mr. Taral Shah'));
        $this->assertNull($this->signals->person('Taral'));
        $this->assertSame('taral shah', $this->signals->groupName('TARAL S SHAH'));
        $this->assertSame('unity infra', $this->signals->groupName('UNITY INFRA'));
    }

    public function test_office_phone_and_name_keys(): void
    {
        $this->assertSame('shivalik house 380015', $this->signals->office('SHIVALIK HOUSE, BESIDES SATELLITE POLICE STATION', '380015'));
        $this->assertSame('shivalik house 380015', $this->signals->office('Shivalik House, Beside satellite police station', '380 015'));
        $this->assertNull($this->signals->office('Shivalik House', null));

        $this->assertSame('9879004400', $this->signals->phone('+91 98790 04400'));
        $this->assertNull($this->signals->phone('9999999999'));
        $this->assertNull($this->signals->phone('12345'));

        $this->assertSame('shivalik', $this->signals->nameToken('Shivalik Bodakdev Project LLP'));
        $this->assertSame('unity', $this->signals->nameToken('Shree Unity Infra'));
        $this->assertNull($this->signals->nameToken('Shree Developers'));
    }
}
