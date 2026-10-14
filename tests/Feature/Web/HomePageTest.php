<?php

namespace Tests\Feature\Web;

use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_lists_ahmedabad_localities(): void
    {
        $this->seedBasics();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('public/home')
                ->where('city.slug', 'ahmedabad')
                ->has('city.localities', count(ReferenceDataSeeder::LOCALITIES))
                ->where('stats.projects', 0));
    }

    public function test_home_page_works_before_reference_data_is_seeded(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->where('city', null));
    }
}
