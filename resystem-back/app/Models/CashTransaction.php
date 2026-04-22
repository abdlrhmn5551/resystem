<?php

namespace App\Models;

use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashTransaction extends Model
{
    use HasFactory, HasUuid;

    protected $fillable = [
        'cash_drawer_id',
        'type',
        'amount',
        'reason',
    ];

    public function drawer()
    {
        return $this->belongsTo(CashDrawer::class, 'cash_drawer_id');
    }
}
