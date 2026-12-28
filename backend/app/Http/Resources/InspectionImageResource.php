<?php

namespace App\Http\Resources;

use App\Models\InspectionImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;

/** @mixin InspectionImage */
class InspectionImageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'url' => URL::temporarySignedRoute(
                'inspection-images.show', now()->addMinutes(30), ['inspectionImage' => $this->id],
            ),
        ];
    }
}
