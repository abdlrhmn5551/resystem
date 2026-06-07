<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('product_options', function (Blueprint $table) {
            $table->string('group_name')->default('Modifiers');
            $table->boolean('is_required')->default(false);
            $table->boolean('is_multi_select')->default(true);
            $table->foreignUuid('ingredient_id')->nullable()->constrained('ingredients')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_options', function (Blueprint $table) {
            $table->dropForeign(['ingredient_id']);
            $table->dropColumn(['group_name', 'is_required', 'is_multi_select', 'ingredient_id']);
        });
    }
};
