<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SiteInspectionRequest;
use App\Http\Resources\SiteInspectionResource;
use App\Models\InspectionImage;
use App\Models\SiteInspection;
use App\Support\InspectionPdf;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SiteInspectionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return SiteInspectionResource::collection(
            $request->user()->siteInspections()->with('images')->latest('inspection_date')->latest('id')->get(),
        );
    }

    public function store(SiteInspectionRequest $request): SiteInspectionResource
    {
        $inspection = $request->user()->siteInspections()->make([
            ...Arr::except($request->validated(), ['signature', 'image_ids']),
            'signature_file' => $this->saveSignature($request->signaturePng()),
        ]);
        $this->saveWithPdf($inspection, $request->validated('image_ids'));

        return new SiteInspectionResource($inspection);
    }

    public function show(Request $request, string $id): SiteInspectionResource
    {
        return new SiteInspectionResource($request->user()->siteInspections()->findOrFail($id));
    }

    public function update(SiteInspectionRequest $request, string $id): SiteInspectionResource
    {
        $inspection = $request->user()->siteInspections()->findOrFail($id);
        $inspection->fill(Arr::except($request->validated(), ['signature', 'image_ids']));

        $oldFiles = [];
        if ($png = $request->signaturePng()) {
            $oldFiles[] = $inspection->signature_file;
            $inspection->signature_file = $this->saveSignature($png);
        }

        Storage::delete([...$oldFiles, ...$this->saveWithPdf($inspection, $request->validated('image_ids'))]);

        return new SiteInspectionResource($inspection);
    }

    public function destroy(Request $request, string $id): Response
    {
        $inspection = $request->user()->siteInspections()->findOrFail($id);
        $files = [$inspection->signature_file, ...$inspection->images->pluck('file')];
        $inspection->delete();
        Storage::delete($files);
        InspectionPdf::delete($inspection);

        return response()->noContent();
    }

    /**
     * Saves nothing if the PDF cannot be made. Returns the files of removed images, to delete afterwards.
     *
     * @param  list<int>|null  $imageIds
     * @return list<string>
     */
    private function saveWithPdf(SiteInspection $inspection, ?array $imageIds): array
    {
        return DB::transaction(function () use ($inspection, $imageIds) {
            $inspection->save();
            $removedFiles = $imageIds === null ? [] : $this->saveImages($inspection, $imageIds);
            InspectionPdf::save($inspection);

            return $removedFiles;
        });
    }

    /**
     * @param  list<int>  $imageIds
     * @return list<string>
     */
    private function saveImages(SiteInspection $inspection, array $imageIds): array
    {
        $removed = $inspection->images()->whereNotIn('id', $imageIds)->pluck('file', 'id');
        InspectionImage::whereKey($removed->keys())->delete();
        InspectionImage::whereKey($imageIds)->update(['site_inspection_id' => $inspection->id]);

        return $removed->values()->all();
    }

    private function saveSignature(string $png): string
    {
        $file = 'signatures/'.Str::uuid().'.png';
        Storage::put($file, $png);

        return $file;
    }
}
