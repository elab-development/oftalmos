<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::with('role');

        if ($request->filled('search')) {
            $search = '%'.$request->search.'%';
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', $search)
                    ->orWhere('last_name', 'like', $search)
                    ->orWhere('email', 'like', $search);
            });
        }

        if ($request->filled('role')) {
            $query->whereHas('role', function ($q) use ($request) {
                $q->where('name', $request->role);
            });
        }

        return response()->json($query->orderBy('last_name')->get());
    }

    public function updateRole(Request $request, User $user)
    {
        $request->validate([
            'role' => 'required|in:PATIENT,EMPLOYEE,ADMIN',
        ], [
            'role.in' => 'Izabrana uloga ne postoji.',
        ]);

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Ne možete promeniti sopstvenu ulogu.'], 403);
        }

        $user->update(['role_id' => Role::where('name', $request->role)->value('id')]);

        return response()->json([
            'message' => 'Uloga korisnika je promenjena.',
            'user' => $user->load('role'),
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Ne možete obrisati sopstveni nalog.'], 403);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Korisnik je obrisan.']);
    }
}
