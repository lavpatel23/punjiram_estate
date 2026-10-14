<?php

namespace App\Http\Controllers\Dev;

use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/** Local-only page that renders every shared UI component (Stage 0 acceptance). */
class ComponentGalleryController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('dev/components', [
            'statuses' => VerificationStatus::values(),
        ]);
    }
}
