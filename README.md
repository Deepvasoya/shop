# Simple E-commerce Shopping Cart

A simple e-commerce shopping cart system built with Laravel and React. Users can browse products, add them to a cart, update quantities, and remove items. Each product has a name, price, and stock quantity.

## Features

- ✅ User authentication (Laravel Breeze)
- ✅ Product browsing and management
- ✅ Shopping cart functionality (add, update, remove items)
- ✅ Checkout process with sales tracking
- ✅ Low stock notifications (email sent when stock ≤ 10)
- ✅ Daily sales report (scheduled job runs every evening at 8:00 PM)
- ✅ User-specific cart (stored in database, not session/local storage)
- ✅ Modern UI with React and Tailwind CSS

## Tech Stack

- **Backend**: Laravel 12
- **Frontend**: React (via Inertia.js)
- **Styling**: Tailwind CSS
- **Authentication**: Laravel Breeze
- **Database**: SQLite (default) / MySQL / PostgreSQL

## Prerequisites

- PHP >= 8.2
- Composer
- Node.js >= 18.x and npm
- Database (SQLite, MySQL, or PostgreSQL)

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd shop
```

### 2. Install PHP Dependencies

```bash
composer install
```

### 3. Install Node Dependencies

```bash
npm install
```

### 4. Environment Configuration

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

### 5. Database Configuration

Update your `.env` file with your database credentials:

```env
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/database/database.sqlite
```

Or for MySQL/PostgreSQL:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shop
DB_USERNAME=root
DB_PASSWORD=
```

**For SQLite**: Create the database file:

```bash
touch database/database.sqlite
```

### 6. Run Migrations

```bash
php artisan migrate
```

### 7. Seed the Database

This will create:
- Admin user (admin@example.com / password)
- Test user (test@example.com / password)
- 5 sample products

```bash
php artisan db:seed
```

### 8. Build Frontend Assets

For development:

```bash
npm run dev
```

For production:

```bash
npm run build
```

### 9. Configure Email (Optional)

Update your `.env` file with email settings for notifications:

```env
MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="hello@example.com"
MAIL_FROM_NAME="${APP_NAME}"
```

For local development, you can use [Mailpit](https://github.com/axllent/mailpit) or [Mailtrap](https://mailtrap.io/).

## Running the Application

### Development Mode

Start the Laravel development server:

```bash
php artisan serve
```

In a separate terminal, start the queue worker (for low stock notifications):

```bash
php artisan queue:work
```

And in another terminal, start Vite for frontend assets:

```bash
npm run dev
```

Or use the convenient dev script that runs everything:

```bash
composer run dev
```

The application will be available at `http://localhost:8000`

### Production Mode

1. Build the frontend assets:
```bash
npm run build
```

2. Start the server and queue worker:
```bash
php artisan serve
php artisan queue:work
```

## Queue and Scheduled Tasks Setup

### Queue Worker

The application uses Laravel queues for low stock notifications. Run the queue worker:

```bash
php artisan queue:work
```

Or use a process manager like Supervisor for production.

### Scheduled Tasks

The daily sales report runs automatically every evening at 8:00 PM. To enable scheduled tasks, add this to your server's crontab:

```bash
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

Or test the scheduled task manually:

```bash
php artisan sales:report-daily
```

## Default Credentials

After seeding the database, you can login with:

**Admin User:**
- Email: `admin@example.com`
- Password: `password`

**Test User:**
- Email: `test@example.com`
- Password: `password`

## API Endpoints

All API endpoints require authentication except for viewing products.

### Products

- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get a specific product

### Cart

- `GET /api/cart` - Get user's cart items
- `POST /api/cart` - Add item to cart
  ```json
  {
    "product_id": 1,
    "quantity": 2
  }
  ```
- `PUT /api/cart/{id}` - Update cart item quantity
  ```json
  {
    "quantity": 3
  }
  ```
- `DELETE /api/cart/{id}` - Remove item from cart

### Checkout

- `POST /api/checkout` - Process checkout and create sales records

## Project Structure

```
app/
├── Console/Commands/        # Scheduled command for daily sales report
├── Http/Controllers/        # API controllers
├── Jobs/                    # Queue jobs (low stock notification, daily sales report)
├── Mail/                    # Email notifications
└── Models/                  # Eloquent models (Product, CartItem, Sale, User)

database/
├── migrations/              # Database migrations
└── seeders/                 # Database seeders

resources/
├── js/
│   ├── Components/          # React components (Products, Cart)
│   ├── Layouts/            # Layout components
│   └── Pages/              # Inertia pages
└── views/
    └── emails/             # Email templates

routes/
├── web.php                 # Web routes (includes API routes)
└── console.php             # Scheduled tasks
```

## Features in Detail

### Low Stock Notification

When a product's stock quantity drops to 10 or below after a checkout, a job is dispatched to send an email notification to the admin user.

### Daily Sales Report

A scheduled job runs every evening at 8:00 PM and sends a report of all products sold that day to the admin user's email, including:
- Total revenue
- Total items sold
- Breakdown by product

## Testing

Run the test suite:

```bash
php artisan test
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
