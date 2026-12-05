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
}
