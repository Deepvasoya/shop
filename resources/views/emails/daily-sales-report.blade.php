Daily Sales Report - {{ $date }}

Total Revenue: ${{ number_format($totalRevenue, 2) }}
Total Items Sold: {{ $totalItems }}

Products Sold Today:
@foreach($sales as $sale)
- {{ $sale['product_name'] }}: {{ $sale['quantity'] }} units - ${{ number_format($sale['total'], 2) }}
@endforeach

