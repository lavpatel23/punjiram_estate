<?php

namespace Database\Seeders;

use App\Enums\AccessLevel;
use App\Enums\SourceKind;
use App\Models\Amenity;
use App\Models\City;
use App\Models\DataSource;
use App\Models\District;
use App\Models\DocumentType;
use App\Models\Locality;
use App\Models\ReraAuthority;
use App\Models\State;
use App\Models\Taluka;
use Illuminate\Database\Seeder;

/**
 * Gujarat reference data: Ahmedabad + Gandhinagar geography, the GujRERA source and authority,
 * document types and the amenity catalogue (with GujRERA labels). Safe to re-run.
 */
class ReferenceDataSeeder extends Seeder
{
    /** Ahmedabad localities: name => [slug, aliases matched in RERA addresses]. */
    public const LOCALITIES = [
        'Science City' => ['science-city', ['Sola Science City']],
        'SG Highway' => ['sg-highway', ['S G Highway', 'S.G. Highway', 'Sarkhej Gandhinagar Highway', 'S G Road']],
        'Bopal' => ['bopal', []],
        'South Bopal' => ['south-bopal', []],
        'Ghuma' => ['ghuma', []],
        'Shela' => ['shela', []],
        'Thaltej' => ['thaltej', []],
        'Satellite' => ['satellite', []],
        'Prahlad Nagar' => ['prahlad-nagar', ['Prahladnagar']],
        'Shilaj' => ['shilaj', []],
        'Vaishnodevi Circle' => ['vaishnodevi-circle', ['Vaishnodevi', 'Vaishno Devi']],
        'Shahibaug' => ['shahibaug', ['Shahibag']],
        'Sanand' => ['sanand', []],
        'Bodakdev' => ['bodakdev', []],
        'Vastrapur' => ['vastrapur', []],
        'Ambli' => ['ambli', []],
        'Jodhpur' => ['jodhpur', []],
        'Makarba' => ['makarba', []],
        'Sarkhej' => ['sarkhej', []],
        'Juhapura' => ['juhapura', []],
        'Vejalpur' => ['vejalpur', []],
        'Gota' => ['gota', []],
        'Chandlodia' => ['chandlodia', []],
        'Ghatlodia' => ['ghatlodia', []],
        'Sola' => ['sola', []],
        'Memnagar' => ['memnagar', []],
        'Gurukul' => ['gurukul', []],
        'Naranpura' => ['naranpura', []],
        'Navrangpura' => ['navrangpura', []],
        'Ellisbridge' => ['ellisbridge', ['Ellis Bridge']],
        'Paldi' => ['paldi', []],
        'Vasna' => ['vasna', []],
        'Usmanpura' => ['usmanpura', []],
        'Ashram Road' => ['ashram-road', []],
        'Sabarmati' => ['sabarmati', []],
        'Chandkheda' => ['chandkheda', []],
        'Motera' => ['motera', []],
        'Ranip' => ['ranip', []],
        'Nava Vadaj' => ['nava-vadaj', ['Vadaj']],
        'Jagatpur' => ['jagatpur', []],
        'Tragad' => ['tragad', []],
        'Chharodi' => ['chharodi', []],
        'Hebatpur' => ['hebatpur', []],
        'Bhadaj' => ['bhadaj', []],
        'Ognaj' => ['ognaj', []],
        'Sanathal' => ['sanathal', []],
        'Maninagar' => ['maninagar', []],
        'Isanpur' => ['isanpur', []],
        'Vatva' => ['vatva', []],
        'Narol' => ['narol', []],
        'Lambha' => ['lambha', []],
        'Aslali' => ['aslali', []],
        'Ghodasar' => ['ghodasar', []],
        'Khokhra' => ['khokhra', []],
        'Amraiwadi' => ['amraiwadi', []],
        'Odhav' => ['odhav', []],
        'Nikol' => ['nikol', []],
        'Naroda' => ['naroda', []],
        'Bapunagar' => ['bapunagar', []],
        'Vastral' => ['vastral', []],
        'Ramol' => ['ramol', []],
        'Hathijan' => ['hathijan', []],
        'Kathwada' => ['kathwada', []],
        'Sardarnagar' => ['sardarnagar', []],
        'Hansol' => ['hansol', []],
        'Changodar' => ['changodar', []],
        'Moraiya' => ['moraiya', []],
        'Bavla' => ['bavla', []],
        'Dholka' => ['dholka', []],
        'Dholera' => ['dholera', []],
        'Viramgam' => ['viramgam', []],
        'Saraspur' => ['saraspur', []],
        'Rakhial' => ['rakhial', []],
        'Gomtipur' => ['gomtipur', []],
        'Thakkarbapa Nagar' => ['thakkarbapa-nagar', ['Thakkar Bapa Nagar']],
        'Nirnay Nagar' => ['nirnay-nagar', ['Nirnaynagar']],
    ];

    /** Gandhinagar localities: name => [slug, aliases]. */
    public const GANDHINAGAR_LOCALITIES = [
        'Gandhinagar Sectors' => ['gandhinagar-sectors', ['Sector']],
        'GIFT City' => ['gift-city', ['Gift City', 'GIFT']],
        'Kudasan' => ['kudasan', []],
        'Sargasan' => ['sargasan', []],
        'Raysan' => ['raysan', []],
        'Randesan' => ['randesan', []],
        'Koba' => ['koba', []],
        'Bhat' => ['bhat', []],
        'Zundal' => ['zundal', []],
        'Koteshwar' => ['koteshwar', []],
        'Tapovan' => ['tapovan', []],
        'Vavol' => ['vavol', []],
        'Pethapur' => ['pethapur', []],
        'Infocity' => ['infocity', ['Info City']],
        'Urjanagar' => ['urjanagar', []],
        'Adalaj' => ['adalaj', []],
        'Uvarsad' => ['uvarsad', []],
        'Vasan' => ['vasan', []],
        'Sughad' => ['sughad', []],
        'Por' => ['por', []],
        'Chiloda' => ['chiloda', []],
        'Kalol' => ['kalol', []],
        'Dehgam' => ['dehgam', ['Dahegam']],
        'Mansa' => ['mansa', []],
    ];

    /** district => talukas, as spelled on GujRERA. */
    public const TALUKAS = [
        'Ahmedabad' => ['Ahmedabad City', 'Daskroi', 'Sanand', 'Dhandhuka', 'Bavla', 'Viramgam', 'Dholka', 'Dholera', 'Mandal', 'Detroj'],
        'Gandhinagar' => ['Gandhinagar', 'Kalol', 'Dehgam', 'Mansa'],
    ];

    /** code => [name, applies_to, category, default access, required for onboarding, has expiry] */
    public const DOCUMENT_TYPES = [
        'moa_aoa' => ['MOA / AOA', 'developer', 'entity', AccessLevel::Controlled, true, false],
        'partnership_deed' => ['Partnership / LLP Deed', 'developer', 'entity', AccessLevel::Controlled, true, false],
        'incorporation_cert' => ['Certificate of Incorporation', 'developer', 'entity', AccessLevel::Public, true, false],
        'gst_certificate' => ['GST Registration Certificate', 'developer', 'entity', AccessLevel::Public, false, false],
        'board_resolution' => ['Board Resolution / Authorisation', 'developer', 'authorisation', AccessLevel::Internal, true, false],
        'power_of_attorney' => ['Power of Attorney', 'developer', 'authorisation', AccessLevel::Internal, false, true],
        // Developer-uploaded copy only; the official certificate is reached via rera_registrations.source_url.
        'rera_certificate' => ['RERA Registration Certificate', 'project', 'rera', AccessLevel::Public, true, true],
        'title_report' => ['Title Search / Legal Title Report', 'project', 'title', AccessLevel::Controlled, false, false],
        'development_agreement' => ['Development Agreement / JDA', 'project', 'title', AccessLevel::Controlled, false, false],
        'commencement_cert' => ['Commencement Certificate (CC)', 'project', 'approval', AccessLevel::Public, false, false],
        'occupancy_cert' => ['Occupancy / BU Permission', 'project', 'approval', AccessLevel::Public, false, false],
        'fire_noc' => ['Fire NOC', 'project', 'approval', AccessLevel::Public, false, true],
        'environment_clearance' => ['Environmental Clearance', 'project', 'approval', AccessLevel::Public, false, true],
        'approved_plan' => ['Sanctioned Building Plan', 'project', 'plan', AccessLevel::Public, false, false],
        'layout_plan' => ['Layout Plan', 'project', 'plan', AccessLevel::Public, false, false],
        'floor_plan' => ['Floor Plan', 'project', 'plan', AccessLevel::Public, false, false],
        'engineer_certificate' => ['Engineer Progress Certificate', 'project', 'construction', AccessLevel::Public, false, false],
        'ca_certificate' => ['CA Certificate', 'project', 'financial', AccessLevel::Restricted, false, false],
        'brochure' => ['Project Brochure', 'project', 'marketing', AccessLevel::Public, false, false],
        'price_sheet' => ['Price Sheet / Payment Plan', 'project', 'commercial', AccessLevel::RegisteredUser, false, true],
        'agreement_for_sale' => ['Agreement for Sale (format)', 'project', 'legal', AccessLevel::Public, false, false],
        'allotment_letter' => ['Allotment Letter (format)', 'project', 'legal', AccessLevel::Public, false, false],
        'itr' => ['Income Tax Return', 'developer', 'financial', AccessLevel::Restricted, false, false],
        'balance_sheet' => ['Audited Balance Sheet', 'developer', 'financial', AccessLevel::Restricted, false, false],
        'litigation_declaration' => ['Legal / Litigation Self-Declaration', 'developer', 'legal', AccessLevel::Public, true, false],
    ];

    /** slug => [name, category, GujRERA commonAmenities label] */
    public const AMENITIES = [
        'clubhouse' => ['Clubhouse', 'lifestyle', null],
        'swimming-pool' => ['Swimming Pool', 'lifestyle', 'Pool'],
        'gym' => ['Gymnasium', 'wellness', null],
        'badminton' => ['Badminton Court', 'sports', null],
        'basketball' => ['Basketball Court', 'sports', null],
        'jogging-track' => ['Jogging Track', 'sports', null],
        'kids-play-area' => ['Kids Play Area', 'kids', null],
        'power-backup' => ['Power Backup', 'infrastructure', null],
        'water-supply' => ['24x7 Water Supply', 'infrastructure', 'Water Supply'],
        'internal-roads' => ['Internal Roads', 'infrastructure', 'Road'],
        'cctv' => ['CCTV Surveillance', 'security', null],
        'ev-charging' => ['EV Charging', 'convenience', null],
        'rainwater-harvesting' => ['Rainwater Harvesting', 'green', null],
        'lift' => ['Lift', 'infrastructure', 'Lift'],
        'garden' => ['Garden', 'green', 'Garden'],
        'security-guard' => ['Security', 'security', 'Security'],
        'fire-safety' => ['Fire Safety', 'security', 'Fire Safety'],
        'sewage-disposal' => ['Sewage Disposal', 'infrastructure', 'Disposal of sewage water'],
        'drinking-water' => ['Drinking Water', 'infrastructure', 'Drinking Water'],
        'water-conservation' => ['Water Conservation', 'green', 'Water Conservation'],
        'renewable-energy' => ['Renewable Energy', 'green', 'Renewable Energy'],
        'community-hall' => ['Community Hall', 'lifestyle', 'Community Hall'],
    ];

    public function run(): void
    {
        $gujarat = State::updateOrCreate(['code' => 'GJ'], ['name' => 'Gujarat']);

        foreach (self::TALUKAS as $districtName => $talukas) {
            $district = District::updateOrCreate(['state_id' => $gujarat->id, 'name' => $districtName]);

            foreach ($talukas as $taluka) {
                Taluka::updateOrCreate(['district_id' => $district->id, 'name' => $taluka]);
            }
        }

        $cities = [
            'ahmedabad' => ['Ahmedabad', 1, self::LOCALITIES],
            'gandhinagar' => ['Gandhinagar', 2, self::GANDHINAGAR_LOCALITIES],
        ];

        foreach ($cities as $slug => [$name, $tier, $localities]) {
            $city = City::updateOrCreate(['slug' => $slug], [
                'state_id' => $gujarat->id,
                'district_id' => District::where('state_id', $gujarat->id)->where('name', $name)->value('id'),
                'name' => $name,
                'tier' => $tier,
                'is_active' => true,
            ]);

            foreach ($localities as $localityName => [$localitySlug, $aliases]) {
                Locality::updateOrCreate(['city_id' => $city->id, 'slug' => $localitySlug], ['name' => $localityName, 'aliases' => $aliases]);
            }
        }

        $gujrera = DataSource::updateOrCreate(['code' => 'gujrera'], [
            'name' => 'Gujarat RERA Portal',
            'kind' => SourceKind::ReraPortal->value,
            'base_url' => 'https://gujrera.gujarat.gov.in/',
            'state_id' => $gujarat->id,
            'priority' => 1,
            'is_official' => true,
            'adapter_class' => 'App\\Domain\\Rera\\Adapters\\GujaratReraAdapter',
        ]);

        ReraAuthority::updateOrCreate(['state_id' => $gujarat->id], [
            'name' => 'Gujarat Real Estate Regulatory Authority',
            'short_name' => 'GujRERA',
            'portal_url' => 'https://gujrera.gujarat.gov.in/',
            'data_source_id' => $gujrera->id,
            'is_integrated' => true,
        ]);

        foreach (self::DOCUMENT_TYPES as $code => [$name, $appliesTo, $category, $access, $required, $expiry]) {
            DocumentType::updateOrCreate(['code' => $code], [
                'name' => $name,
                'applies_to' => $appliesTo,
                'category' => $category,
                'default_access_level' => $access->value,
                'required_for_onboarding' => $required,
                'has_expiry' => $expiry,
            ]);
        }

        foreach (self::AMENITIES as $slug => [$name, $category, $portalLabel]) {
            Amenity::updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'category' => $category,
                'portal_label' => $portalLabel,
            ]);
        }
    }
}
