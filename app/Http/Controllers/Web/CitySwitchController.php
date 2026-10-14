<?php

namespace App\Http\Controllers\Web;

use App\Domain\Geo\CityContext;
use App\Http\Controllers\Controller;
use App\Models\City;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** The city switcher in the header (DESIGN §6.1). */
class CitySwitchController extends Controller
{
    public function __construct(private CityContext $cities) {}

    public function __invoke(Request $request, string $slug): RedirectResponse
    {
        $city = City::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $this->cities->remember($city);

        // Pages that read the city from the session can stay where they are. A listing page cannot:
        // its filters (locality above all) belong to the old city, so we send them to the new city's list.
        $path = parse_url((string) url()->previous(), PHP_URL_PATH) ?: '/';
        $stays = $path === '/' || preg_match('#^/(developers|projects|compare|account|rera|pages|login|register)#', $path);

        return $stays ? back() : redirect()->to("/{$city->slug}");
    }
}
