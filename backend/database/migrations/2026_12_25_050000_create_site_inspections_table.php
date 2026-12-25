<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_inspections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('site_name', 100);
            $table->date('inspection_date');
            $table->string('inspection_type');
            $table->unsignedInteger('workers_on_site');
            $table->json('problems');
            $table->boolean('safe_to_work');
            $table->text('notes')->nullable();
            $table->string('signature_file');
            $table->json('signature_strokes');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_inspections');
    }
};
