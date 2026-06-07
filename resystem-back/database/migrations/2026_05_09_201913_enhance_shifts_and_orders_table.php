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
        Schema::table('orders', function (Blueprint $table) {
            $table->foreignUuid('shift_id')->nullable()->after('user_id')->constrained('shifts')->onDelete('set null');
        });

        Schema::table('shifts', function (Blueprint $table) {
            $table->foreignUuid('branch_id')->nullable()->after('user_id')->constrained('branches')->onDelete('set null');
            $table->decimal('cash_sales', 10, 2)->default(0)->after('opening_cash');
            $table->decimal('card_sales', 10, 2)->default(0)->after('cash_sales');
            $table->decimal('withdrawals_total', 10, 2)->default(0)->after('card_sales');
            $table->decimal('difference', 10, 2)->default(0)->after('expected_cash');
            $table->integer('total_orders')->default(0)->after('difference');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['shift_id']);
            $table->dropColumn('shift_id');
        });

        Schema::table('shifts', function (Blueprint $table) {
            $table->dropForeign(['branch_id']);
            $table->dropColumn(['branch_id', 'cash_sales', 'card_sales', 'withdrawals_total', 'difference', 'total_orders']);
        });
    }
};
