<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        if (! in_array($request->user()->role->name, $roles, true)) {
            return response()->json(['message' => 'Nemate pravo pristupa.'], 403);
        }

        return $next($request);
    }
}
