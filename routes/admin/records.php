<?php

use App\Http\Controllers\Admin;
use Illuminate\Support\Facades\Route;

// Public records and court cases (prefix /admin, names admin.*, permission records.manage) — see routes/web.php.

Route::controller(Admin\PublicRecordController::class)->prefix('public-records')->name('public-records.')->group(function () {
    Route::get('/', 'index')->name('index');
    Route::post('/', 'store')->name('store');
    Route::put('{record}', 'update')->name('update');
    Route::delete('{record}', 'destroy')->name('destroy');
    Route::post('{record}/publish', 'publish')->name('publish');
    Route::post('{record}/links', 'link')->name('links.store');
    Route::delete('{record}/links/{link}', 'unlink')->name('links.destroy');
});

Route::controller(Admin\LegalCaseController::class)->prefix('legal-cases')->name('legal-cases.')->group(function () {
    Route::get('/', 'index')->name('index');
    Route::post('/', 'store')->name('store');
    Route::get('{case}', 'show')->name('show');
    Route::put('{case}', 'update')->name('update');
    Route::delete('{case}', 'destroy')->name('destroy');
    Route::post('{case}/publish', 'publish')->name('publish');
    Route::post('{case}/parties', 'addParty')->name('parties.store');
    Route::delete('{case}/parties/{party}', 'removeParty')->name('parties.destroy');
    Route::post('{case}/events', 'addEvent')->name('events.store');
    Route::delete('{case}/events/{event}', 'removeEvent')->name('events.destroy');
});

Route::post('courts', [Admin\CourtController::class, 'store'])->name('courts.store');
