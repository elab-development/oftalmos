
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('patient_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->foreignId('service_id')
                ->constrained('services')
                ->restrictOnDelete();

            $table->string('contact_name', 150);
            $table->string('contact_phone', 30);
            $table->date('date');
            $table->time('time');

            $table->enum('source', ['online', 'phone']);
            $table->enum('status', [
                'pending',
                'confirmed',
                'rejected',
                'cancelled',
                'completed'
            ])->default('pending');

            $table->text('note')->nullable();

            $table->timestamps();

            $table->index(['date', 'time', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
