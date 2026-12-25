<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteInspection;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SiteInspectionFileController extends Controller
{
    public function signature(SiteInspection $siteInspection): StreamedResponse
    {
        return Storage::response($siteInspection->signature_file);
    }

    public function pdf(SiteInspection $siteInspection): Response
    {
        return Pdf::loadView('pdf.site-inspection', [
            'inspection' => $siteInspection->load('user'),
            'signature' => base64_encode(Storage::get($siteInspection->signature_file)),
        ])->stream("site-inspection-{$siteInspection->id}.pdf");
    }
}
