<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'year' => 'required|string|max:20',
            'make' => 'required|string|max:100',
            'model' => 'required|string|max:100',
            'mileage' => 'nullable|string|max:50',
            'appointmentDate' => 'required|string|max:30',
            'appointmentTime' => 'required|string|max:30',
            'fullName' => 'required|string|max:150',
            'phone' => 'required|string|max:50',
            'email' => 'required|email|max:150',
            'serviceLocation' => 'required|string|max:100',
            'services' => 'required|string|max:2000',
            'servicesDisplay' => 'nullable|string|max:3000',
            'subtotal' => 'required|numeric|min:0',
            'couponCode' => 'nullable|string|max:50',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'required|numeric|min:0',
            'estimatedTotal' => 'required|numeric|min:0',
            'technicianId' => 'nullable|string|max:50',
            'lineItems' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $appointmentId = 'APT-' . rand(1000, 9999);

        $data = [
            'action' => 'addAppointment',
            'sheet' => 'Appointment',
            'appointmentId' => $appointmentId,
            'year' => $request->input('year'),
            'make' => $request->input('make'),
            'model' => $request->input('model'),
            'mileage' => $request->input('mileage', ''),
            'appointmentDate' => $request->input('appointmentDate'),
            'appointmentTime' => $request->input('appointmentTime'),
            'fullName' => $request->input('fullName'),
            'phone' => $request->input('phone'),
            'email' => $request->input('email'),
            'serviceLocation' => $request->input('serviceLocation'),
            'services' => $request->input('services'),
            'servicesDisplay' => $request->input('servicesDisplay', $request->input('services')),
            'subtotal' => $request->input('subtotal'),
            'couponCode' => $request->input('couponCode', ''),
            'discount' => $request->input('discount', 0),
            'tax' => $request->input('tax'),
            'estimatedTotal' => $request->input('estimatedTotal'),
            'technicianId' => $request->input('technicianId', ''),
            'status' => 'Pending',
            'paymentStatus' => $request->input('paymentStatus', 'Unpaid'),
            'lineItems' => $request->input('lineItems', []),
            'timestamp' => date('Y-m-d H:i:s') . ' EST',
        ];

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);
            } catch (\Exception $e) {
                Log::warning('Could not save appointment to Google Apps Script: ' . $e->getMessage());
            }
        }

        $adminEmail = env('MAIL_ADMIN_ADDRESS')
            ?: config('mail.from.address')
            ?: env('MAIL_FROM_ADDRESS', 'contact@wrightfindermotors.com');

        try {
            Mail::send('emails.appointment-user', ['data' => $data], function ($message) use ($data) {
                $message->to($data['email'], $data['fullName'])
                    ->subject('Repair Appointment Confirmed (' . $data['appointmentId'] . ') – Wright Finder Motors');
            });
        } catch (\Exception $e) {
            Log::warning('Could not send appointment user email: ' . $e->getMessage());
        }

        try {
            Mail::send('emails.appointment-admin', ['data' => $data], function ($message) use ($data, $adminEmail) {
                $message->to($adminEmail)
                    ->subject('New Repair Appointment (' . $data['appointmentId'] . ') – ' . $data['fullName']);
            });
        } catch (\Exception $e) {
            Log::warning('Could not send appointment admin email: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'appointmentId' => $appointmentId,
            'message' => 'Appointment booked successfully.',
        ]);
    }

    public function update(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'appointmentDate' => 'required|string|max:30',
            'appointmentTime' => 'required|string|max:30',
            'serviceLocation' => 'required|string|max:100',
            'services' => 'required|string|max:2000',
            'technicianId' => 'nullable|string|max:50',
            'subtotal' => 'nullable|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'nullable|numeric|min:0',
            'estimatedTotal' => 'nullable|numeric|min:0',
            'lineItems' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateAppointment',
                        'sheet' => 'Appointment',
                        'appointmentId' => $appointmentId,
                        'appointmentDate' => $request->input('appointmentDate'),
                        'appointmentTime' => $request->input('appointmentTime'),
                        'serviceLocation' => $request->input('serviceLocation'),
                        'services' => $request->input('services'),
                        'technicianId' => $request->input('technicianId'),
                        'subtotal' => $request->input('subtotal'),
                        'discount' => $request->input('discount'),
                        'tax' => $request->input('tax'),
                        'estimatedTotal' => $request->input('estimatedTotal'),
                        'lineItems' => $request->input('lineItems', []),
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not update appointment in Google Apps Script: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Appointment updated successfully.',
        ]);
    }

    public function cancel($appointmentId)
    {
        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateAppointmentStatus',
                        'sheet' => 'Appointment',
                        'appointmentId' => $appointmentId,
                        'status' => 'Cancelled',
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not cancel appointment in Google Apps Script: ' . $e->getMessage());
            }
        }

        return Inertia::render('Repair/AppointmentCancelled', [
            'appointmentId' => $appointmentId,
        ]);
    }

    public function saveDetails(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|max:50',
            'paymentStatus' => 'required|string|max:50',
            'services' => 'nullable|string|max:3000',
            'subtotal' => 'required|numeric|min:0',
            'couponCode' => 'nullable|string|max:50',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'required|numeric|min:0',
            'estimatedTotal' => 'required|numeric|min:0',
            'serviceNote' => 'nullable|string|max:2000',
            'amountPaid' => 'nullable|numeric|min:0',
            'lastPaymentDate' => 'nullable|string|max:50',
            'lastPaymentMethod' => 'nullable|string|max:50',
            'transactionId' => 'nullable|string|max:150',
            'lineItems' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'saveAppointmentDetails',
                        'sheet' => 'Appointment',
                        'appointmentId' => $appointmentId,
                        'status' => $request->input('status'),
                        'paymentStatus' => $request->input('paymentStatus'),
                        'services' => $request->input('services', ''),
                        'subtotal' => $request->input('subtotal', 0),
                        'couponCode' => $request->input('couponCode', ''),
                        'discount' => $request->input('discount', 0),
                        'tax' => $request->input('tax', 0),
                        'estimatedTotal' => $request->input('estimatedTotal', 0),
                        'serviceNote' => $request->input('serviceNote', ''),
                        'amountPaid' => $request->input('amountPaid', 0),
                        'lastPaymentDate' => $request->input('lastPaymentDate', ''),
                        'lastPaymentMethod' => $request->input('lastPaymentMethod', ''),
                        'transactionId' => $request->input('transactionId', ''),
                        'lineItems' => $request->input('lineItems', []),
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not save appointment details to Google Apps Script: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to sync with Google Sheets.',
                ], 500);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Appointment details saved successfully.',
        ]);
    }

    public function sendUpdatedEmail(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|max:150',
            'fullName' => 'required|string|max:150',
            'phone' => 'nullable|string|max:50',
            'year' => 'nullable|string|max:20',
            'make' => 'nullable|string|max:100',
            'model' => 'nullable|string|max:100',
            'mileage' => 'nullable|string|max:50',
            'appointmentDate' => 'nullable|string|max:30',
            'appointmentTime' => 'nullable|string|max:30',
            'serviceLocation' => 'nullable|string|max:100',
            'servicesDisplay' => 'nullable|string|max:3000',
            'subtotal' => 'nullable|numeric|min:0',
            'couponCode' => 'nullable|string|max:50',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'nullable|numeric|min:0',
            'estimatedTotal' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $data = [
            'appointmentId' => $appointmentId,
            'fullName' => $request->input('fullName'),
            'phone' => $request->input('phone', ''),
            'email' => $request->input('email'),
            'year' => $request->input('year', ''),
            'make' => $request->input('make', ''),
            'model' => $request->input('model', ''),
            'mileage' => $request->input('mileage', ''),
            'appointmentDate' => $request->input('appointmentDate', ''),
            'appointmentTime' => $request->input('appointmentTime', ''),
            'serviceLocation' => $request->input('serviceLocation', ''),
            'servicesDisplay' => $request->input('servicesDisplay', ''),
            'subtotal' => $request->input('subtotal', 0),
            'couponCode' => $request->input('couponCode', ''),
            'discount' => $request->input('discount', 0),
            'tax' => $request->input('tax', 0),
            'estimatedTotal' => $request->input('estimatedTotal', 0),
        ];

        try {
            Mail::send('emails.appointment-user', ['data' => $data], function ($message) use ($data) {
                $message->to($data['email'], $data['fullName'])
                    ->subject('Updated Repair Appointment Details (' . $data['appointmentId'] . ') – Wright Finder Motors');
            });
        } catch (\Exception $e) {
            Log::warning('Could not send updated appointment email: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Could not send email: ' . $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Updated appointment email sent to ' . $data['email'],
        ]);
    }

    public function updateStatus(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:Pending,Confirmed,Rescheduled,Completed,Cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $status = $request->input('status');
        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateAppointmentStatus',
                        'sheet' => 'Appointment',
                        'appointmentId' => $appointmentId,
                        'status' => $status,
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not update appointment status in Google Apps Script: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to sync status with Google Sheets.',
                ], 500);
            }
        }

        if ($status === 'Cancelled' && $request->filled('email')) {
            $emailData = [
                'appointmentId' => $appointmentId,
                'fullName' => $request->input('fullName', 'Valued Customer'),
                'email' => $request->input('email'),
                'year' => $request->input('year', ''),
                'make' => $request->input('make', ''),
                'model' => $request->input('model', ''),
                'servicesDisplay' => $request->input('servicesDisplay', ''),
                'appointmentDate' => $request->input('appointmentDate', ''),
                'appointmentTime' => $request->input('appointmentTime', ''),
                'serviceLocation' => $request->input('serviceLocation', ''),
            ];
            try {
                Mail::send('emails.appointment-cancelled', ['data' => $emailData], function ($message) use ($emailData) {
                    $message->to($emailData['email'], $emailData['fullName'])
                        ->subject('Repair Appointment Cancelled (' . $emailData['appointmentId'] . ') – Wright Finder Motors');
                });
            } catch (\Exception $e) {
                Log::warning('Could not send appointment cancellation email: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'status' => $status,
            'message' => 'Appointment status updated to ' . $status . '.',
        ]);
    }

    public function reschedule(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'appointmentDate' => 'required|string|max:30',
            'appointmentTime' => 'required|string|max:30',
            'technicianId' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'rescheduleAppointment',
                        'sheet' => 'Appointment',
                        'appointmentId' => $appointmentId,
                        'appointmentDate' => $request->input('appointmentDate'),
                        'appointmentTime' => $request->input('appointmentTime'),
                        'technicianId' => $request->input('technicianId', ''),
                        'status' => 'Rescheduled',
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not reschedule appointment in Google Apps Script: ' . $e->getMessage());
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to sync rescheduled appointment with Google Sheets.',
                ], 500);
            }
        }

        if ($request->filled('email')) {
            $emailData = [
                'appointmentId' => $appointmentId,
                'fullName' => $request->input('fullName', 'Valued Customer'),
                'email' => $request->input('email'),
                'year' => $request->input('year', ''),
                'make' => $request->input('make', ''),
                'model' => $request->input('model', ''),
                'servicesDisplay' => $request->input('servicesDisplay', ''),
                'previousDate' => $request->input('previousDate', ''),
                'previousTime' => $request->input('previousTime', ''),
                'appointmentDate' => $request->input('appointmentDate'),
                'appointmentTime' => $request->input('appointmentTime'),
                'serviceLocation' => $request->input('serviceLocation', ''),
            ];
            try {
                Mail::send('emails.appointment-rescheduled', ['data' => $emailData], function ($message) use ($emailData) {
                    $message->to($emailData['email'], $emailData['fullName'])
                        ->subject('Repair Appointment Rescheduled (' . $emailData['appointmentId'] . ') – Wright Finder Motors');
                });
            } catch (\Exception $e) {
                Log::warning('Could not send rescheduled appointment email: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Appointment rescheduled successfully.',
        ]);
    }
}
