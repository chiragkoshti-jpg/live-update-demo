<?php

use App\Models\SiteInspection;
use App\Support\InspectionPdf;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // The new columns are empty for inspections saved before this change.
    public function up(): void
    {
        Schema::table('site_inspections', function (Blueprint $table) {
            $table->string('inspection_time', 5)->nullable();
            $table->string('weather')->nullable();
            $table->string('manager_email')->nullable();
            $table->string('contact_phone', 20)->nullable();
            $table->unsignedTinyInteger('condition_rating')->nullable();
            $table->string('pdf_file')->nullable();
        });

        SiteInspection::with('user')->each(fn (SiteInspection $inspection) => InspectionPdf::save($inspection));
    }

    public function down(): void
    {
        Schema::table('site_inspections', function (Blueprint $table) {
            $table->dropColumn(['inspection_time', 'weather', 'manager_email', 'contact_phone', 'condition_rating', 'pdf_file']);
        });
    }
};
