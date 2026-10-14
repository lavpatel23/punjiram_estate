<?php

use App\Http\Controllers\Admin;
use Illuminate\Support\Facades\Route;

// Developer profile content (prefix /admin, names admin.*, permission developers.manage) — see routes/web.php.

Route::controller(Admin\DeveloperContentController::class)->prefix('developers/{developer}')->name('developers.')->group(function () {
    Route::post('images/{kind}', 'storeImage')->whereIn('kind', ['logo', 'cover'])->name('images.store');
    Route::delete('images/{kind}', 'destroyImage')->whereIn('kind', ['logo', 'cover'])->name('images.destroy');

    Route::post('gallery', 'storeGallery')->name('gallery.store');
    Route::patch('gallery/{media}', 'updateGallery')->name('gallery.update');
    Route::delete('gallery/{media}', 'destroyGallery')->name('gallery.destroy');

    // POST for updates too: multipart forms (photo upload) cannot be sent as PUT.
    Route::post('people', 'storePerson')->name('people.store');
    Route::post('people/{role}', 'updatePerson')->name('people.update');
    Route::delete('people/{role}', 'destroyPerson')->name('people.destroy');

    Route::post('contacts', 'storeContact')->name('contacts.store');
    Route::put('contacts/{contact}', 'updateContact')->name('contacts.update');
    Route::delete('contacts/{contact}', 'destroyContact')->name('contacts.destroy');

    Route::post('memberships', 'storeMembership')->name('memberships.store');
    Route::put('memberships/{membership}', 'updateMembership')->name('memberships.update');
    Route::delete('memberships/{membership}', 'destroyMembership')->name('memberships.destroy');

    Route::post('awards', 'storeAward')->name('awards.store');
    Route::put('awards/{award}', 'updateAward')->name('awards.update');
    Route::delete('awards/{award}', 'destroyAward')->name('awards.destroy');
});

Route::delete('developers/{developer}', [Admin\DeveloperController::class, 'destroy'])->name('developers.destroy');
