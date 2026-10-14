<?php

use App\Http\Controllers\Account;
use App\Http\Controllers\Admin;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Dev\ComponentGalleryController;
use App\Http\Controllers\Web\CitySwitchController;
use App\Http\Controllers\Web\CompareController;
use App\Http\Controllers\Web\DeveloperController;
use App\Http\Controllers\Web\EnquiryController;
use App\Http\Controllers\Web\HomeController;
use App\Http\Controllers\Web\PageController;
use App\Http\Controllers\Web\ProjectController;
use App\Http\Controllers\Web\PropertyController;
use App\Http\Controllers\Web\ReraSearchController;
use App\Http\Controllers\Web\SavedController;
use App\Http\Controllers\Web\SitemapController;
use Illuminate\Support\Facades\Route;

/*
| Public website
*/
Route::get('/', HomeController::class)->name('home');
Route::get('properties', [PropertyController::class, 'index'])->name('properties.index');
Route::get('projects/{slug}', [ProjectController::class, 'show'])->name('projects.show');
Route::get('developers', [DeveloperController::class, 'index'])->name('developers.index');
Route::get('developers/{slug}', [DeveloperController::class, 'show'])->name('developers.show');
Route::get('rera', ReraSearchController::class)->middleware('throttle:30,1')->name('rera.search');
Route::get('pages/{page}', PageController::class)->name('pages.show');

// City switcher in the header — remembers the choice for every listing.
Route::post('city/{slug}', CitySwitchController::class)->name('city.switch');
Route::get('sitemap.xml', SitemapController::class)->name('sitemap');

// Enquiries and site-visit requests (consent required; received by PUNJIRAM first).
Route::post('projects/{slug}/enquiries', [EnquiryController::class, 'store'])->middleware('throttle:5,10')->name('enquiries.store');

// Compare — works without an account (session tray); saved comparisons are shareable.
Route::controller(CompareController::class)->prefix('compare')->name('compare.')->group(function () {
    Route::get('saved/{uuid}', 'saved')->whereUuid('uuid')->name('saved');
    Route::get('{type}', 'show')->whereIn('type', ['projects', 'developers'])->name('show');
    Route::post('{type}/save', 'save')->whereIn('type', ['projects', 'developers'])->middleware('throttle:20,1')->name('save');
    Route::post('{type}/clear', 'clear')->whereIn('type', ['projects', 'developers'])->name('clear');
    Route::post('{type}/{slug}', 'toggle')->whereIn('type', ['projects', 'developers'])->name('toggle');
});

Route::post('saved/{type}/{slug}', [SavedController::class, 'toggle'])->whereIn('type', ['projects', 'developers'])->middleware('auth')->name('saved.toggle');

/*
| Authentication (buyers and staff share one sign-in)
*/
Route::middleware('guest')->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store'])->middleware('throttle:10,1');

    Route::get('register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('register', [RegisteredUserController::class, 'store'])->middleware('throttle:6,1');

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])->middleware('throttle:6,1')->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('reset-password', [NewPasswordController::class, 'store'])->name('password.store');
});

Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->middleware('auth')->name('logout');

/*
| Registered buyer account
*/
Route::middleware('auth')->prefix('account')->name('account.')->group(function () {
    Route::get('/', Account\DashboardController::class)->name('dashboard');
    // Your own details and password — staff and buyers alike.
    Route::get('profile', [Account\ProfileController::class, 'edit'])->name('profile');
    Route::put('profile', [Account\ProfileController::class, 'update'])->name('profile.update');
    Route::put('profile/password', [Account\ProfileController::class, 'password'])->middleware('throttle:6,1')->name('profile.password');
    Route::get('saved', [Account\AccountController::class, 'saved'])->name('saved');
    Route::get('comparisons', [Account\AccountController::class, 'comparisons'])->name('comparisons');
    Route::get('enquiries', [Account\AccountController::class, 'enquiries'])->name('enquiries');
    Route::get('documents', [Account\AccountController::class, 'documents'])->name('documents');
});

/*
| Admin dashboard (PUNJIRAM staff only; per-screen permissions inside)
*/
Route::middleware(['auth', 'permission:admin.access'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\DashboardController::class)->name('dashboard');

    // Review queue — each item also checks the reviewer's permission for its queue.
    Route::controller(Admin\ReviewQueueController::class)->prefix('review')->name('review.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('{item}', 'show')->name('show');
        Route::post('{item}/assign', 'assign')->name('assign');
        Route::post('{item}/comment', 'comment')->name('comment');
        Route::post('{item}/approve', 'approve')->name('approve');
        Route::post('{item}/reject', 'reject')->name('reject');
        Route::post('{item}/request-info', 'requestInfo')->name('request-info');
    });

    Route::post('registrations/{registration}/original-completion', [Admin\RegistrationOriginalDateController::class, 'store'])
        ->middleware('permission:review.rera_import')->name('registrations.original-completion');

    Route::middleware('permission:developers.manage')->group(function () {
        Route::post('entities/{entity}/brand', [Admin\EntityBrandController::class, 'store'])->name('entities.brand');
        Route::get('brand-suggestions', [Admin\BrandSuggestionController::class, 'index'])->name('brand-suggestions.index');
        Route::post('brand-suggestions', [Admin\BrandSuggestionController::class, 'store'])->name('brand-suggestions.store');
        Route::post('developers', [Admin\DeveloperController::class, 'store'])->name('developers.store');
        Route::put('developers/{developer}', [Admin\DeveloperController::class, 'update'])->name('developers.update');
        Route::post('developers/{developer}/people/{role}/highlight', [Admin\DeveloperController::class, 'highlightPerson'])->name('developers.people.highlight');
    });

    Route::middleware('permission:developers.manage|developers.publish|verification.manage')->group(function () {
        Route::get('developers', [Admin\DeveloperController::class, 'index'])->name('developers.index');
        Route::get('developers/{developer}', [Admin\DeveloperController::class, 'edit'])->name('developers.edit');
        Route::post('developers/{developer}/checks/{type}', [Admin\DeveloperController::class, 'updateCheck'])->name('developers.checks.update');
        Route::post('developers/{developer}/publish', [Admin\DeveloperController::class, 'publish'])->name('developers.publish');
        Route::post('developers/{developer}/unpublish', [Admin\DeveloperController::class, 'unpublish'])->name('developers.unpublish');
        Route::post('developers/{developer}/feature', [Admin\DeveloperController::class, 'feature'])->name('developers.feature');
    });

    Route::middleware('permission:projects.manage|projects.publish')->group(function () {
        // The data-entry desk: add a project by hand, or pull it from the scraped GujRERA rows.
        Route::get('data-entry', [Admin\DataEntryController::class, 'index'])->name('data-entry.index');
        Route::get('projects/new', [Admin\ProjectIntakeController::class, 'create'])->name('projects.create');
        Route::post('projects', [Admin\ProjectIntakeController::class, 'store'])->name('projects.store');
        Route::post('projects/import', [Admin\ProjectIntakeController::class, 'import'])->name('projects.import');

        Route::get('projects', [Admin\ProjectController::class, 'index'])->name('projects.index');
        Route::get('projects/{project}', [Admin\ProjectController::class, 'edit'])->withTrashed()->name('projects.edit');
        Route::put('projects/{project}', [Admin\ProjectController::class, 'update'])->name('projects.update');
        Route::post('projects/{project}/unlock/{field}', [Admin\ProjectController::class, 'unlock'])->name('projects.unlock');
        Route::post('projects/{project}/archive', [Admin\ProjectArchiveController::class, 'archive'])->name('projects.archive');
        Route::post('projects/{project}/restore', [Admin\ProjectArchiveController::class, 'restore'])->withTrashed()->name('projects.restore');
        Route::post('projects/{project}/publish', [Admin\ProjectController::class, 'publish'])->name('projects.publish');
        Route::post('projects/{project}/unpublish', [Admin\ProjectController::class, 'unpublish'])->name('projects.unpublish');
        Route::post('projects/{project}/configurations', [Admin\ProjectConfigurationController::class, 'store'])->name('projects.configurations.store');
        Route::put('projects/{project}/configurations/{configuration}', [Admin\ProjectConfigurationController::class, 'update'])->name('projects.configurations.update');
        Route::delete('projects/{project}/configurations/{configuration}', [Admin\ProjectConfigurationController::class, 'destroy'])->name('projects.configurations.destroy');
        Route::put('projects/{project}/amenities', [Admin\ProjectAmenityController::class, 'update'])->name('projects.amenities.update');
        Route::post('projects/{project}/media', [Admin\ProjectMediaController::class, 'store'])->name('projects.media.store');
        Route::post('projects/{project}/media/{media}/primary', [Admin\ProjectMediaController::class, 'primary'])->name('projects.media.primary');
        Route::delete('projects/{project}/media/{media}', [Admin\ProjectMediaController::class, 'destroy'])->name('projects.media.destroy');
    });

    Route::middleware('permission:imports.run')->group(function () {
        Route::get('imports', [Admin\ImportController::class, 'index'])->name('imports.index');
        Route::post('imports', [Admin\ImportController::class, 'store'])->name('imports.store');
        Route::post('imports/refresh', [Admin\ImportController::class, 'refresh'])->name('imports.refresh');
    });

    Route::get('rera-changes', [Admin\ReraChangeController::class, 'index'])->middleware('permission:review.rera_change')->name('rera-changes.index');

    // Categories & SEO: admin copy for the generated category URLs.
    Route::middleware('permission:categories.manage')->group(function () {
        Route::get('categories', [Admin\CategoryPageController::class, 'index'])->name('categories.index');
        Route::post('categories', [Admin\CategoryPageController::class, 'store'])->name('categories.store');
        Route::put('categories/{category}', [Admin\CategoryPageController::class, 'update'])->name('categories.update');
        Route::delete('categories/{category}', [Admin\CategoryPageController::class, 'destroy'])->name('categories.destroy');
    });

    // Public records and court cases (routes/admin/records.php).
    Route::middleware('permission:records.manage')->group(base_path('routes/admin/records.php'));

    // Master data: cities, localities, amenities (routes/admin/master-data.php).
    Route::middleware('permission:reference.manage')->group(base_path('routes/admin/master-data.php'));

    // Developer profile content: logo, gallery, people, contacts, memberships, awards (routes/admin/developer-content.php).
    Route::middleware('permission:developers.manage')->group(base_path('routes/admin/developer-content.php'));

    Route::middleware('permission:staff.manage')->group(function () {
        Route::get('staff', [Admin\StaffController::class, 'index'])->name('staff.index');
        Route::post('staff', [Admin\StaffController::class, 'store'])->name('staff.store');
        Route::put('staff/{user}', [Admin\StaffController::class, 'update'])->name('staff.update');
        Route::put('staff/{user}/password', [Admin\StaffController::class, 'setPassword'])->middleware('throttle:10,1')->name('staff.password');
    });

    Route::get('audit', [Admin\AuditLogController::class, 'index'])->middleware('permission:audit.view')->name('audit.index');

    Route::controller(Admin\LeadController::class)->middleware('permission:leads.manage')->prefix('leads')->name('leads.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('{lead}', 'show')->name('show');
        Route::put('{lead}', 'update')->name('update');
        Route::post('{lead}/activity', 'note')->name('note');
        Route::post('{lead}/handover', 'handover')->name('handover');
        Route::post('{lead}/confirm-visit', 'confirmVisit')->name('confirm-visit');
    });
});

/*
| Local development helpers
*/
if (app()->environment('local')) {
    Route::get('_dev/components', ComponentGalleryController::class)->name('dev.components');
}

/*
| SEO category pages — registered last so they never shadow other routes.
| /ahmedabad, /ahmedabad/science-city, /ahmedabad/3-bhk-apartments-in-science-city …
*/
Route::get('{city}/{category?}', [PropertyController::class, 'category'])
    ->where(['city' => '[a-z][a-z-]+', 'category' => '[a-z0-9][a-z0-9.-]*'])
    ->name('categories.show');
