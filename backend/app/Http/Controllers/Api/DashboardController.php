<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SiteInspectionResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        $average = $user->siteInspections()->avg('condition_rating');

        return response()->json([
            'user' => $user->only('id', 'name', 'email'),
            'member_since' => $user->created_at->toDateString(),
            'active_devices' => $user->tokens()->count(),
            'summary' => [
                'total' => $user->siteInspections()->count(),
                'this_week' => $user->siteInspections()
                    ->whereDate('inspection_date', '>=', now()->startOfWeek())
                    ->whereDate('inspection_date', '<=', now()->endOfWeek())
                    ->count(),
                'not_safe' => $user->siteInspections()->where('safe_to_work', false)->count(),
                'average_rating' => $average === null ? null : round((float) $average, 1),
            ],
            'recent' => SiteInspectionResource::collection(
                $user->siteInspections()->with('images')->latest('inspection_date')->latest('id')->limit(3)->get(),
            ),
        ]);
    }
}
