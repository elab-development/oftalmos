<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Frame;

class AdminStatsController extends Controller
{
    public function index()
    {
        return response()->json([
            'appointments_today' => Appointment::where('date', now()->toDateString())
                ->whereIn('status', ['pending', 'confirmed', 'completed'])
                ->count(),
            'appointments_pending' => Appointment::where('status', 'pending')->count(),
            'online_this_month' => Appointment::where('source', 'online')
                ->whereMonth('date', now()->month)
                ->whereYear('date', now()->year)
                ->count(),
            'frames_total' => Frame::count(),
        ]);
    }
}
