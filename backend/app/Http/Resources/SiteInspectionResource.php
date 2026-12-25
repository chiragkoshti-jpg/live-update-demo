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
            'inspection_date' => $this->inspection_date->toDateString(),
            'inspection_type' => $this->inspection_type,
            'workers_on_site' => $this->workers_on_site,
            'problems' => $this->problems,
            'safe_to_work' => $this->safe_to_work,
            'notes' => $this->notes,
            'signature_strokes' => $this->signature_strokes,
            'signature_url' => $this->link('site-inspections.signature'),
            'pdf_url' => $this->link('site-inspections.pdf'),
        ];
    }

    private function link(string $route): string
    {
        return URL::temporarySignedRoute($route, now()->addMinutes(30), ['siteInspection' => $this->id]);
    }
}
