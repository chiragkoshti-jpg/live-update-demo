<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'site_name', 'inspector_name', 'inspection_date', 'inspection_type', 'workers_on_site', 'problems',
    'safe_to_work', 'notes', 'inspection_time', 'weather', 'manager_email', 'contact_phone',
    'condition_rating', 'signature_file', 'signature_strokes',
])]
class SiteInspection extends Model
{
    public const TYPES = ['Daily', 'Weekly', 'After an incident'];

    public const PROBLEMS = ['Traffic management', 'Pedestrian routes', 'Hoarding', 'Waste storage', 'Fire safety', 'PPE'];

    public const WEATHER = ['Dry', 'Rain', 'High wind', 'Snow or ice', 'Fog'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'inspection_date' => 'date',
            'workers_on_site' => 'integer',
            'condition_rating' => 'integer',
            'problems' => 'array',
            'safe_to_work' => 'boolean',
            'signature_strokes' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(InspectionImage::class)->orderBy('id');
    }
}
