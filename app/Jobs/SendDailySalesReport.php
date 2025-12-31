<?php

namespace App\Jobs;

use App\Mail\DailySalesReport;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendDailySalesReport implements ShouldQueue
{
    use Queueable;

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $today = now()->startOfDay();
        $tomorrow = now()->endOfDay();

        $sales = Sale::whereBetween('created_at', [$today, $tomorrow])
            ->with('product')
            ->get()
            ->groupBy('product_id')
            ->map(function ($items) {
                $product = $items->first()->product;
                return [
                    'product_name' => $product->name,
                    'quantity' => $items->sum('quantity'),
                    'total' => $items->sum('total'),
                ];
            })
            ->values()
            ->toArray();

        $totalRevenue = Sale::whereBetween('created_at', [$today, $tomorrow])
            ->sum('total');

        $totalItems = Sale::whereBetween('created_at', [$today, $tomorrow])
            ->sum('quantity');

        // Find admin user
        $admin = User::where('email', 'admin@example.com')->first();
        
        if (!$admin) {
            $admin = User::first();
        }

        if ($admin) {
            Mail::to($admin->email)->send(new DailySalesReport($sales, $totalRevenue, $totalItems));
        }
    }
}
