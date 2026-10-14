<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('account/dashboard', [
            'counts' => [
                'saved' => $user->savedItems()->count(),
                'comparisons' => $user->comparisons()->count(),
                'enquiries' => $user->leads()->count(),
            ],
        ]);
    }
}
