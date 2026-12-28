<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\InspectionImageResource;
use App\Models\InspectionImage;
use App\Support\Photo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InspectionImageController extends Controller
{
    // The app uploads each image as soon as it is chosen. Saving the inspection then
    // sends the ids of the images to keep.
    public function store(Request $request): InspectionImageResource
    {
        $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:25600', 'dimensions:max_width=8200,max_height=8200'],
        ], [
            'image.uploaded' => 'The image could not be uploaded. It must be 25 MB or less.',
            'image.max' => 'The image must be 25 MB or less.',
            'image.mimes' => 'Choose a JPG, PNG or WebP image.',
            'image.dimensions' => 'The image is too large. Each side can be up to 8,200 pixels.',
        ]);

        $jpeg = Photo::toJpeg($request->file('image')->getContent());
        if ($jpeg === null) {
            throw ValidationException::withMessages(['image' => 'This image could not be read. Choose another one.']);
        }

        $this->deleteUnused($request);

        $file = 'inspection-images/'.Str::uuid().'.jpg';
        Storage::put($file, $jpeg);

        return new InspectionImageResource($request->user()->inspectionImages()->create(['file' => $file]));
    }

    public function show(InspectionImage $inspectionImage): StreamedResponse
    {
        return Storage::response($inspectionImage->file);
    }

    // Images stay without an inspection when the user leaves the form without saving.
    private function deleteUnused(Request $request): void
    {
        $unused = $request->user()->inspectionImages()
            ->whereNull('site_inspection_id')
            ->where('created_at', '<', now()->subDay())
            ->get();

        foreach ($unused as $image) {
            $image->delete();
            Storage::delete($image->file);
        }
    }
}
