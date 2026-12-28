<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // The new column is empty for inspections saved before this change.
    public function up(): void
    {
        Schema::table('site_inspections', function (Blueprint $table) {
            $table->string('inspector_name', 100)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('site_inspections', function (Blueprint $table) {
            $table->dropColumn('inspector_name');
        });
    }
};
