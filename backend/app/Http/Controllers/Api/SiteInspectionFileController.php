<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteInspection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SiteInspectionFileController extends Controller
{
    public function signature(SiteInspection $siteInspection): StreamedResponse
    {
        return Storage::response($siteInspection->signature_file);
    }
}
