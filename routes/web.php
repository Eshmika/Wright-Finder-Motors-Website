<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/sitemap.xml', function () {
    $pages = [
        ['loc' => url('/'), 'changefreq' => 'daily', 'priority' => '1.0'],
        ['loc' => url('/buy'), 'changefreq' => 'daily', 'priority' => '0.9'],
        ['loc' => url('/rent'), 'changefreq' => 'daily', 'priority' => '0.9'],
        ['loc' => url('/repair'), 'changefreq' => 'weekly', 'priority' => '0.9'],
        ['loc' => url('/contact'), 'changefreq' => 'monthly', 'priority' => '0.7'],
        ['loc' => url('/privacy-policy'), 'changefreq' => 'yearly', 'priority' => '0.3'],
        ['loc' => url('/terms-of-service'), 'changefreq' => 'yearly', 'priority' => '0.3'],
        ['loc' => url('/cookie-settings'), 'changefreq' => 'yearly', 'priority' => '0.3'],
    ];

    $lastmod = now()->toAtomString();
    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach ($pages as $page) {
        $xml .= "  <url>\n";
        $xml .= '    <loc>' . htmlspecialchars($page['loc'], ENT_XML1, 'UTF-8') . "</loc>\n";
        $xml .= "    <lastmod>{$lastmod}</lastmod>\n";
        $xml .= "    <changefreq>{$page['changefreq']}</changefreq>\n";
        $xml .= "    <priority>{$page['priority']}</priority>\n";
        $xml .= "  </url>\n";
    }
    $xml .= '</urlset>';

    return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
})->name('sitemap');

Route::get('/', function () {
    return Inertia::render('Home', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ])->withViewData([
        'seo' => [
            'title' => 'Wright Finder Motors | Buy, Rent & Repair Quality Vehicles',
            'description' => 'Explore certified pre-owned cars for sale, flexible vehicle rentals, and trusted auto repair services at Wright Finder Motors.',
            'canonical' => url('/'),
            'jsonLd' => [
                '@context' => 'https://schema.org',
                '@type' => 'AutoDealer',
                'name' => 'Wright Finder Motors',
                'url' => url('/'),
                'logo' => url('/storage/images/logo.webp'),
                'description' => 'Buy certified pre-owned vehicles, rent quality cars, and book trusted auto repair and maintenance services at Wright Finder Motors.',
                'email' => 'contact@wrightfindermotors.com',
                'telephone' => '+1-937-475-4737',
                'address' => [
                    '@type' => 'PostalAddress',
                    'addressLocality' => 'Dayton',
                    'addressRegion' => 'OH',
                    'addressCountry' => 'US',
                ],
                'contactPoint' => [
                    [
                        '@type' => 'ContactPoint',
                        'telephone' => '+1-937-475-4737',
                        'email' => 'contact@wrightfindermotors.com',
                        'contactType' => 'customer service',
                    ],
                ],
            ],
        ],
    ]);
});

Route::get('/buy', function () {
    return Inertia::render('Buy', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Buy Certified Used Vehicles | Wright Finder Motors',
            'description' => 'Browse inspected, certified pre-owned cars, SUVs, and trucks for sale at Wright Finder Motors. Transparent pricing and financing options available.',
            'canonical' => url('/buy'),
        ],
    ]);
})->name('buy');

Route::get('/rent', function () {
    return Inertia::render('Rent', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Rent Quality Vehicles | Wright Finder Motors',
            'description' => 'Reserve reliable, well-maintained rental cars at affordable daily and weekly rates from Wright Finder Motors.',
            'canonical' => url('/rent'),
        ],
    ]);
})->name('rent');

Route::get('/repair', function () {
    return Inertia::render('Repair', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Auto Repair & Maintenance Services | Wright Finder Motors',
            'description' => 'Schedule expert auto repair, diagnostics, and routine vehicle maintenance with certified technicians at Wright Finder Motors.',
            'canonical' => url('/repair'),
        ],
    ]);
})->name('repair');

Route::get('/rent/reserve/{id}', function ($id) {
    return Inertia::render('Rent/RentReservation', [
        'id' => $id,
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Vehicle Reservation | Wright Finder Motors',
            'description' => 'Book and reserve your rental vehicle online with transparent pricing and flexible pickup options at Wright Finder Motors.',
            'canonical' => url('/rent/reserve/' . $id),
        ],
    ]);
})->name('rent.reserve');

Route::post('/rent/reserve', [\App\Http\Controllers\ReservationController::class, 'store'])->name('rent.reserve.store');
Route::post('/repair/estimate', [\App\Http\Controllers\EstimateController::class, 'store'])->name('repair.estimate.store');
Route::post('/repair/appointment', [\App\Http\Controllers\AppointmentController::class, 'store'])->name('repair.appointment.store');
Route::get('/repair/appointment/{appointmentId}', function ($appointmentId) {
    return Inertia::render('Repair/AppointmentStatus', [
        'appointmentId' => $appointmentId,
    ]);
})->name('repair.appointment.show');
Route::get('/repair/appointment/{appointmentId}/manage', function ($appointmentId) {
    return Inertia::render('Repair/AppointmentManage', [
        'appointmentId' => $appointmentId,
    ]);
})->name('repair.appointment.manage');
Route::post('/repair/appointment/{appointmentId}/manage', [\App\Http\Controllers\AppointmentController::class, 'update'])->name('repair.appointment.update');
Route::get('/repair/appointment/{appointmentId}/cancel', [\App\Http\Controllers\AppointmentController::class, 'cancel'])->name('repair.appointment.cancel');
Route::get('/repair/estimate/{estimateRequestId}', function ($estimateRequestId) {
    return Inertia::render('Repair/EstimateStatus', [
        'estimateRequestId' => $estimateRequestId,
    ]);
})->name('repair.estimate.show');
Route::get('/repair/estimate/{estimateRequestId}/cancel', [\App\Http\Controllers\EstimateController::class, 'cancel'])->name('repair.estimate.cancel');
Route::get('/repair/estimate/{estimateRequestId}/accept', [\App\Http\Controllers\EstimateController::class, 'accept'])->name('repair.estimate.accept');
Route::get('/repair/estimate/{estimateRequestId}/decline', [\App\Http\Controllers\EstimateController::class, 'decline'])->name('repair.estimate.decline');
Route::post('/rent/reservations/send-approval-email', [\App\Http\Controllers\ReservationController::class, 'sendApprovalEmail'])->name('rent.reserve.sendApprovalEmail');
Route::post('/rent/reservations/send-alternative-offer-email', [\App\Http\Controllers\ReservationController::class, 'sendAlternativeOfferEmail'])->name('rent.reserve.sendAlternativeOfferEmail');
Route::post('/rent/reservations/send-cancellation-email', [\App\Http\Controllers\ReservationController::class, 'sendCancellationEmail'])->name('rent.reserve.sendCancellationEmail');
Route::post('/rent/reservations/send-completed-email', [\App\Http\Controllers\ReservationController::class, 'sendCompletedEmail'])->name('rent.reserve.sendCompletedEmail');
Route::post('/rent/reservations/send-payment-email', [\App\Http\Controllers\ReservationController::class, 'sendPaymentEmail'])->name('rent.reserve.sendPaymentEmail');
Route::post('/rent/reservations/send-extended-email', [\App\Http\Controllers\ReservationController::class, 'sendExtendedEmail'])->name('rent.reserve.sendExtendedEmail');
Route::get('/rent/reservations/{confirmationNumber}/accept-alternative', [\App\Http\Controllers\ReservationController::class, 'acceptAlternative'])->name('rent.reserve.acceptAlternative');
Route::get('/rent/reservations/{confirmationNumber}/cancel', [\App\Http\Controllers\ReservationController::class, 'cancel'])->name('rent.reserve.cancel');
Route::post('/rent/reservations/{confirmationNumber}/confirm-cancel', [\App\Http\Controllers\ReservationController::class, 'confirmCancel'])->name('rent.reserve.confirmCancel');
Route::get('/document-upload/{requestId}', [\App\Http\Controllers\DocumentUploadController::class, 'show'])->name('document-upload.show');
Route::post('/document-upload/{requestId}', [\App\Http\Controllers\DocumentUploadController::class, 'store'])->name('document-upload.store');
Route::get('/sheet-csv', [\App\Http\Controllers\SheetCsvController::class, 'fetch'])->name('sheet-csv.fetch');
Route::get('/agreement/sign/{carId}', [\App\Http\Controllers\LoanAgreementController::class, 'showSignPage'])->name('agreement.sign');
Route::post('/agreement/sign/{carId}', [\App\Http\Controllers\LoanAgreementController::class, 'submitSignature'])->name('agreement.submit');

Route::get('/vehicles/{id}', function ($id) {
    return Inertia::render('VehicleDetail', [
        'id' => $id,
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Vehicle Details | Wright Finder Motors',
            'description' => 'Explore detailed vehicle specifications, photos, and pricing at Wright Finder Motors.',
            'canonical' => url('/vehicles/' . $id),
        ],
    ]);
})->name('vehicles.show');

Route::get('/contact', function () {
    return Inertia::render('Contact', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Contact Wright Finder Motors | Sales, Rentals & Service',
            'description' => 'Get in touch with Wright Finder Motors for vehicle sales, car rentals, repair estimates, or customer support.',
            'canonical' => url('/contact'),
        ],
    ]);
})->name('contact');

Route::get('/privacy-policy', function () {
    return Inertia::render('PrivacyPolicy', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Privacy Policy | Wright Finder Motors',
            'description' => 'Read the Wright Finder Motors Privacy Policy to learn how we collect, use, and protect your personal information.',
            'canonical' => url('/privacy-policy'),
        ],
    ]);
})->name('privacy-policy');

Route::get('/terms-of-service', function () {
    return Inertia::render('TermsOfService', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Terms of Service | Wright Finder Motors',
            'description' => 'Review the Wright Finder Motors Terms of Service governing vehicle purchases, rentals, repairs, and website use.',
            'canonical' => url('/terms-of-service'),
        ],
    ]);
})->name('terms-of-service');

Route::get('/cookie-settings', function () {
    return Inertia::render('CookieSettings', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ])->withViewData([
        'seo' => [
            'title' => 'Cookie Settings | Wright Finder Motors',
            'description' => 'Manage your cookie and privacy preferences on the Wright Finder Motors website.',
            'canonical' => url('/cookie-settings'),
        ],
    ]);
})->name('cookie-settings');

Route::post('/contact', [\App\Http\Controllers\ContactController::class, 'submit'])->name('contact.submit');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/admin/cars', function () {
        return Inertia::render('Admin/Cars/Index');
    })->name('admin.cars.index');

    Route::get('/admin/rent-cars', function () {
        return Inertia::render('Admin/RentCars/Index');
    })->name('admin.rent.index');

    Route::get('/admin/rent-reservations', function () {
        return Inertia::render('Admin/Reservations/Index');
    })->name('admin.reservations.index');

    Route::get('/admin/rent-reservations/{confirmationNumber}/edit', function ($confirmationNumber) {
        return Inertia::render('Admin/Reservations/Edit', [
            'confirmationNumber' => $confirmationNumber,
        ]);
    })->name('admin.reservations.edit');

    Route::get('/admin/rent-reservations/{confirmationNumber}', function ($confirmationNumber) {
        return Inertia::render('Admin/Reservations/Show', [
            'confirmationNumber' => $confirmationNumber,
        ]);
    })->name('admin.reservations.show');

    Route::get('/admin/services', function () {
        return Inertia::render('Admin/Services/Index');
    })->name('admin.services.index');

    Route::get('/admin/estimates', function () {
        return Inertia::render('Admin/Estimates/Index');
    })->name('admin.estimates.index');

    Route::get('/admin/estimates/create', function () {
        return Inertia::render('Admin/Estimates/Create');
    })->name('admin.estimates.create');

    Route::get('/admin/estimates/{id}/edit', function ($id) {
        return Inertia::render('Admin/Estimates/Edit', [
            'id' => $id,
        ]);
    })->name('admin.estimates.edit');

    Route::get('/admin/estimates/{id}', function ($id) {
        return Inertia::render('Admin/Estimates/Show', [
            'id' => $id,
        ]);
    })->name('admin.estimates.show');

    Route::post('/admin/estimates/{id}/build', [\App\Http\Controllers\EstimateController::class, 'saveBuild'])->name('admin.estimates.saveBuild');
    Route::post('/admin/estimates/{id}/status', [\App\Http\Controllers\EstimateController::class, 'updateStatus'])->name('admin.estimates.updateStatus');
    Route::post('/admin/estimates/{id}/send', [\App\Http\Controllers\EstimateController::class, 'sendToCustomer'])->name('admin.estimates.sendToCustomer');

    Route::get('/admin/appointments', function () {
        return Inertia::render('Admin/Appointments/Index');
    })->name('admin.appointments.index');

    Route::get('/admin/appointments/create', function () {
        return Inertia::render('Admin/Appointments/Create');
    })->name('admin.appointments.create');

    Route::get('/admin/appointments/{id}/edit', function ($id) {
        return Inertia::render('Admin/Appointments/Edit', [
            'id' => $id,
        ]);
    })->name('admin.appointments.edit');

    Route::get('/admin/appointments/{id}', function ($id) {
        return Inertia::render('Admin/Appointments/Show', [
            'id' => $id,
        ]);
    })->name('admin.appointments.show');

    Route::post('/admin/appointments/{id}/save', [\App\Http\Controllers\AppointmentController::class, 'saveDetails'])->name('admin.appointments.saveDetails');
    Route::post('/admin/appointments/{id}/status', [\App\Http\Controllers\AppointmentController::class, 'updateStatus'])->name('admin.appointments.updateStatus');
    Route::post('/admin/appointments/{id}/reschedule', [\App\Http\Controllers\AppointmentController::class, 'reschedule'])->name('admin.appointments.reschedule');

    // Admin Finance & Expenses (Migrated from Google Apps Script)
    Route::get('/admin/finance/all-expenses', function () {
        return Inertia::render('Admin/Finance/AllExpenses');
    })->name('admin.finance.allExpenses');

    Route::get('/admin/finance/payments', function () {
        return Inertia::render('Admin/Finance/Payments');
    })->name('admin.finance.payments');

    Route::get('/admin/finance/wfm-expenses', function () {
        return Inertia::render('Admin/Finance/WfmBusinessExpenses');
    })->name('admin.finance.wfmExpenses');

    Route::get('/admin/finance/other-expenses', function () {
        return Inertia::render('Admin/Finance/OtherExpenses');
    })->name('admin.finance.otherExpenses');

    Route::post('/admin/finance/proxy', [\App\Http\Controllers\FinanceController::class, 'proxy'])->name('admin.finance.proxy');

    // Admin Communication (Migrated from Google Apps Script)
    Route::get('/admin/communication/inbox-chat', function () {
        return Inertia::render('Admin/Communication/InboxChat');
    })->name('admin.communication.inboxChat');

    // Admin Car List Reference (Migrated from Google Apps Script)
    Route::get('/admin/car-list/update', function () {
        return Inertia::render('Admin/CarList/UpdateCarList');
    })->name('admin.carList.update');

    // Admin Agreements (Migrated from Google Apps Script)
    Route::get('/admin/agreements/loan-agreement', function () {
        return Inertia::render('Admin/Agreements/LoanAgreement');
    })->name('admin.agreements.loanAgreement');
    Route::post('/admin/agreements/send-email', [\App\Http\Controllers\LoanAgreementController::class, 'sendEmail'])->name('admin.agreements.sendEmail');
    Route::post('/admin/appointments/{id}/send-updated-email', [\App\Http\Controllers\AppointmentController::class, 'sendUpdatedEmail'])->name('admin.appointments.sendUpdatedEmail');

    Route::get('/admin/calendar', function () {
        return Inertia::render('Admin/Calendar/Index');
    })->name('admin.calendar.index');

    Route::get('/admin/calendar/technicians/create', function () {
        return Inertia::render('Admin/Calendar/CreateTechnician');
    })->name('admin.technicians.create');

    Route::post('/admin/calendar/technicians', [\App\Http\Controllers\TechnicianController::class, 'store'])->name('admin.technicians.store');
    Route::post('/admin/calendar/technicians/{id}/update', [\App\Http\Controllers\TechnicianController::class, 'update'])->name('admin.technicians.update');
    Route::post('/admin/calendar/technicians/{id}/schedule', [\App\Http\Controllers\TechnicianController::class, 'updateSchedule'])->name('admin.technicians.schedule');
    Route::post('/admin/calendar/technicians/{id}/block-time', [\App\Http\Controllers\TechnicianController::class, 'blockTime'])->name('admin.technicians.blockTime');
    Route::post('/admin/calendar/technicians/{id}/days-off', [\App\Http\Controllers\TechnicianController::class, 'daysOff'])->name('admin.technicians.daysOff');
    Route::post('/admin/calendar/technicians/{id}/status', [\App\Http\Controllers\TechnicianController::class, 'updateStatus'])->name('admin.technicians.status');
    Route::delete('/admin/calendar/technicians/{id}', [\App\Http\Controllers\TechnicianController::class, 'destroy'])->name('admin.technicians.destroy');

    Route::get('/admin/services/create', function () {
        return Inertia::render('Admin/Services/Create');
    })->name('admin.services.create');

    Route::get('/admin/services/{id}/edit', function ($id) {
        return Inertia::render('Admin/Services/Edit', [
            'id' => $id,
        ]);
    })->name('admin.services.edit');

    Route::get('/admin/categories/create', function () {
        return Inertia::render('Admin/Categories/Create');
    })->name('admin.categories.create');

    Route::get('/admin/categories/{id}/edit', function ($id) {
        return Inertia::render('Admin/Categories/Edit', [
            'id' => $id,
        ]);
    })->name('admin.categories.edit');

    Route::get('/admin/coupons', function () {
        return Inertia::render('Admin/Coupons/Index');
    })->name('admin.coupons.index');

    Route::get('/admin/cars/create', function () {
        return Inertia::render('Admin/Cars/Create');
    })->name('admin.cars.create');

    Route::get('/admin/cars/{id}/edit', function ($id) {
        return Inertia::render('Admin/Cars/Edit', [
            'id' => $id,
        ]);
    })->name('admin.cars.edit');

    Route::get('/admin/cars/{id}', function ($id) {
        return Inertia::render('Admin/Cars/Show', [
            'id' => $id,
        ]);
    })->name('admin.cars.show');

    Route::post('/admin/cars', [\App\Http\Controllers\AdminVehicleController::class, 'store'])->name('admin.cars.store');
    Route::delete('/admin/cars/{id}', [\App\Http\Controllers\AdminVehicleController::class, 'destroy'])->name('admin.cars.destroy');

    Route::post('/admin/categories', [\App\Http\Controllers\AdminVehicleController::class, 'saveCategory'])->name('admin.categories.store');
    Route::delete('/admin/categories/{id?}', [\App\Http\Controllers\AdminVehicleController::class, 'deleteCategory'])->name('admin.categories.destroy');

    Route::post('/admin/services', [\App\Http\Controllers\AdminVehicleController::class, 'saveService'])->name('admin.services.store');
    Route::delete('/admin/services/{id?}', [\App\Http\Controllers\AdminVehicleController::class, 'deleteService'])->name('admin.services.destroy');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
