<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public const PAGES = ['about', 'how-we-verify', 'methodology', 'privacy', 'terms'];

    public function __invoke(string $page): Response
    {
        abort_unless(in_array($page, self::PAGES, true), 404);

        return Inertia::render('public/page', ['page' => $page]);
    }
}
