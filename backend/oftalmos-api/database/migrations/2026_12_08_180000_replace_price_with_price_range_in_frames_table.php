<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('frames', function (Blueprint $table) {
            $table->dropColumn('price');
        });

        Schema::table('frames', function (Blueprint $table) {
            $table->decimal('price_from', 10, 2)->after('gender');
            $table->decimal('price_to', 10, 2)->after('price_from');
        });
    }

    public function down(): void
    {
        Schema::table('frames', function (Blueprint $table) {
            $table->dropColumn(['price_from', 'price_to']);
        });

        Schema::table('frames', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->after('gender');
        });
    }
};
