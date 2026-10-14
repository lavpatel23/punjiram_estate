<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Remembers the campaign a buyer arrived from, so their enquiry can be attributed (leads.utm_*). */
class CaptureUtm
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethod('GET') && $request->hasAny(['utm_source', 'utm_medium', 'utm_campaign'])) {
            $request->session()->put('utm', array_map(
                fn ($v) => $v ? mb_substr((string) $v, 0, 100) : null,
                $request->only(['utm_source', 'utm_medium', 'utm_campaign']),
            ));
        }

        return $next($request);
    }
}
