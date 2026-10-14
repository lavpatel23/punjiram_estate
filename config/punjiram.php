<?php

return [

    /*
    | First super admin account created by the AdminUserSeeder.
    | Leave the password empty to have the seeder generate one and print it once.
    */
    'seed_admin' => [
        'email' => env('SEED_ADMIN_EMAIL', 'admin@punjiram.test'),
        'password' => env('SEED_ADMIN_PASSWORD'),
    ],

    /*
    | Version of the enquiry consent text shown to buyers (stored on every lead).
    */
    'consent_text_version' => env('CONSENT_TEXT_VERSION', '2026-10-v1'),

    /*
    | Shown next to the consent checkbox on every enquiry form. Change the version above
    | whenever this text changes — each lead stores the version the buyer agreed to.
    */
    'consent_text' => 'I agree that PUNJIRAM may contact me about this enquiry and share my name, phone and email with this developer so they can respond. I can ask PUNJIRAM to stop at any time.',

    /*
    | Enquiries from the same phone for the same project within this window are kept but
    | marked as duplicates, so the team and the developer are not notified twice.
    */
    'lead_duplicate_hours' => 24,

    'compare_max_items' => 4,

    /*
    | RERA imports. The scraper writes one JSON file per project into import_path;
    | `php artisan rera:refresh` re-imports that folder (unchanged files are skipped).
    */
    'rera' => [
        'default_source' => env('RERA_DEFAULT_SOURCE', 'gujrera'),
        'import_path' => env('RERA_IMPORT_PATH', storage_path('app/private/rera/gujrera')),
    ],

];
