<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('table_number')->nullable()->after('table_id');
            $table->renameColumn('total', 'total_price');
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->json('product_options')->nullable()->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('table_number');
            $table->renameColumn('total_price', 'total');
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn('product_options');
        });
    }
};
