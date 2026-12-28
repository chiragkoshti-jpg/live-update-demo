<?php

namespace App\Http\Resources;

use App\Models\SiteInspection;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;

/** @mixin SiteInspection */
class SiteInspectionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'site_name' => $this->site_name,
            'inspector_name' => $this->inspector_name,
            'inspection_date' => $this->inspection_date->toDateString(),
            'inspection_time' => $this->inspection_time,
            'inspection_type' => $this->inspection_type,
            'workers_on_site' => $this->workers_on_site,
            'weather' => $this->weather,
            'manager_email' => $this->manager_email,
            'contact_phone' => $this->contact_phone,
            'condition_rating' => $this->condition_rating,
            'problems' => $this->problems,
            'safe_to_work' => $this->safe_to_work,
            'notes' => $this->notes,
            'images' => InspectionImageResource::collection($this->images),
            'signature_strokes' => $this->signature_strokes,
            'signature_url' => URL::temporarySignedRoute(
                'site-inspections.signature', now()->addMinutes(30), ['siteInspection' => $this->id],
            ),
            'pdf_url' => asset('pdfs/'.$this->pdf_file),
        ];
    }
}
