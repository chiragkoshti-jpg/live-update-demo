<?php

namespace App\Support;

use App\Models\SiteInspection;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

// Keeps one PDF per inspection in public/pdfs. Anyone with the link can open it without
// logging in, so the file name is random and cannot be guessed.
class InspectionPdf
{
    public static function save(SiteInspection $inspection): void
    {
        $file = $inspection->pdf_file ?? Str::uuid().'.pdf';

        Storage::disk('pdfs')->put($file, Pdf::loadView('pdf.site-inspection', [
            'inspection' => $inspection,
            'signature' => base64_encode(Storage::get($inspection->signature_file)),
            'images' => $inspection->images()->pluck('file')->map(fn (string $file) => base64_encode(Storage::get($file))),
        ])->output());

        if ($inspection->pdf_file !== $file) {
            $inspection->forceFill(['pdf_file' => $file])->save();
        }
    }

    public static function delete(SiteInspection $inspection): void
    {
        if ($inspection->pdf_file) {
            Storage::disk('pdfs')->delete($inspection->pdf_file);
        }
    }
}
