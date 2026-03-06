<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    /**
     * Get the path the user should be redirected to when they are not authenticated.
     */
    protected function redirectTo(Request $request): ?string
    {
        // For API requests, return null so middleware responds with JSON 401.
        // For web requests, redirect to the SPA login path (not a named route) to avoid RouteNotFound exceptions.
        return $request->expectsJson() ? null : '/login';
    }
}

