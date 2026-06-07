<?php

namespace App\Models;

use App\Traits\HasUuid;
use App\Traits\MultiTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shift extends Model
{
    use HasFactory, HasUuid, MultiTenant;

    protected $fillable = [
        'restaurant_id',
        'user_id',
        'branch_id',
        'start_time',
        'end_time',
        'opening_cash',
        'cash_sales',
        'card_sales',
        'withdrawals_total',
        'expected_cash',
        'closing_cash',
        'difference',
        'total_orders',
        'notes',
        'status',
    ];

    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
