<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SiteInspectionRequest;
use App\Http\Resources\SiteInspectionResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SiteInspectionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return SiteInspectionResource::collection(
            $request->user()->siteInspections()->latest('inspection_date')->latest('id')->get(),
        );
    }

    public function store(SiteInspectionRequest $request): SiteInspectionResource
    {
        $inspection = $request->user()->siteInspections()->create([
            ...Arr::except($request->validated(), 'signature'),
            'signature_file' => $this->saveSignature($request->signaturePng()),
        ]);

        return new SiteInspectionResource($inspection);
    }

    public function show(Request $request, string $id): SiteInspectionResource
    {
        return new SiteInspectionResource($request->user()->siteInspections()->findOrFail($id));
    }

    public function update(SiteInspectionRequest $request, string $id): SiteInspectionResource
    {
        $inspection = $request->user()->siteInspections()->findOrFail($id);
        $inspection->fill(Arr::except($request->validated(), 'signature'));

        $oldFile = null;
        if ($png = $request->signaturePng()) {
            $oldFile = $inspection->signature_file;
            $inspection->signature_file = $this->saveSignature($png);
        }

        $inspection->save();

        if ($oldFile) {
            Storage::delete($oldFile);
        }

        return new SiteInspectionResource($inspection);
    }

    public function destroy(Request $request, string $id): Response
    {
        $inspection = $request->user()->siteInspections()->findOrFail($id);
        $inspection->delete();
        Storage::delete($inspection->signature_file);

        return response()->noContent();
    }

    private function saveSignature(string $png): string
    {
        $file = 'signatures/'.Str::uuid().'.png';
        Storage::put($file, $png);

        return $file;
    }
}
