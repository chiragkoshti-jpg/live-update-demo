<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['file'])]
class InspectionImage extends Model
{
    public const MAX_PER_INSPECTION = 10;
}
