<?php

use App\Http\Controllers\Admin;
use Illuminate\Support\Facades\Route;

// Admin master data (prefix /admin, names admin.*, permission reference.manage) — see routes/web.php.

// Cities and their localities share one screen (admin/localities).
Route::get('localities', [Admin\LocalityController::class, 'index'])->name('localities.index');
Route::post('localities', [Admin\LocalityController::class, 'store'])->name('localities.store');
Route::put('localities/{locality}', [Admin\LocalityController::class, 'update'])->name('localities.update');
Route::delete('localities/{locality}', [Admin\LocalityController::class, 'destroy'])->name('localities.destroy');

Route::post('cities', [Admin\CityController::class, 'store'])->name('cities.store');
Route::put('cities/{city}', [Admin\CityController::class, 'update'])->name('cities.update');
Route::delete('cities/{city}', [Admin\CityController::class, 'destroy'])->name('cities.destroy');
Route::post('cities/{city}/rematch', [Admin\LocalityController::class, 'rematch'])->name('cities.rematch');

Route::get('amenities', [Admin\AmenityController::class, 'index'])->name('amenities.index');
Route::post('amenities', [Admin\AmenityController::class, 'store'])->name('amenities.store');
Route::put('amenities/{amenity}', [Admin\AmenityController::class, 'update'])->name('amenities.update');
Route::delete('amenities/{amenity}', [Admin\AmenityController::class, 'destroy'])->name('amenities.destroy');
