<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class EstimateController extends Controller
{
    /**
     * Store repair estimate request and forward to Google Sheet "Estimate" tab via Apps Script.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'estimateRequestId' => 'required|string|max:50',
            'year' => 'required|string|max:20',
            'make' => 'required|string|max:100',
            'model' => 'required|string|max:100',
            'mileage' => 'nullable|string|max:50',
            'servicesNeeded' => 'required|string|max:1000',
            'additionalDetails' => 'nullable|string|max:2000',
            'serviceLocation' => 'required|string|max:100',
            'fullName' => 'required|string|max:150',
            'email' => 'required|email|max:150',
            'phone' => 'required|string|max:50',
            'scriptUrl' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $data = [
            'action' => 'addEstimate',
            'sheet' => 'Estimate',
            'estimateRequestId' => $request->input('estimateRequestId'),
            'year' => $request->input('year'),
            'make' => $request->input('make'),
            'model' => $request->input('model'),
            'mileage' => $request->input('mileage', ''),
            'servicesNeeded' => $request->input('servicesNeeded'),
            'additionalDetails' => $request->input('additionalDetails', ''),
            'serviceLocation' => $request->input('serviceLocation'),
            'fullName' => $request->input('fullName'),
            'email' => $request->input('email'),
            'phone' => $request->input('phone'),
            'status' => $request->input('status', 'New'),
            'timestamp' => date('Y-m-d H:i:s') . ' EST',
        ];

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL')
            ?: $request->input('scriptUrl');

        $googleSheetSaved = false;
        $googleSheetMessage = '';

        if ($scriptUrl) {
            try {
                $response = Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);

                if ($response->successful()) {
                    $googleSheetSaved = true;
                    $googleSheetMessage = 'Saved to Google Sheet successfully.';
                } else {
                    $googleSheetMessage = 'Google Apps Script HTTP ' . $response->status();
                }
            } catch (\Exception $e) {
                Log::warning('Could not sync estimate to Google Apps Script: ' . $e->getMessage());
                $googleSheetMessage = $e->getMessage();
            }
        } else {
            $googleSheetMessage = 'Webhook URL not configured.';
        }

        $userEmailSent = false;
        $adminEmailSent = false;
        $adminEmail = env('MAIL_ADMIN_ADDRESS')
            ?: config('mail.from.address')
            ?: env('MAIL_FROM_ADDRESS', 'contact@wrightfindermotors.com');

        try {
            Mail::send('emails.estimate-user', ['data' => $data], function ($message) use ($data) {
                $message->to($data['email'], $data['fullName'])
                    ->subject('We Received Your Estimate Request (' . $data['estimateRequestId'] . ') – Wright Finder Motors');
            });
            $userEmailSent = true;
        } catch (\Exception $e) {
            Log::warning('Could not send estimate user email: ' . $e->getMessage());
        }

        try {
            Mail::send('emails.estimate-admin', ['data' => $data], function ($message) use ($data, $adminEmail) {
                $message->to($adminEmail)
                    ->subject('New Repair Estimate Request (' . $data['estimateRequestId'] . ') – ' . $data['fullName']);
            });
            $adminEmailSent = true;
        } catch (\Exception $e) {
            Log::warning('Could not send estimate admin email: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'estimateRequestId' => $data['estimateRequestId'],
            'googleSheetSaved' => $googleSheetSaved,
            'googleSheetMessage' => $googleSheetMessage,
            'userEmailSent' => $userEmailSent,
            'adminEmailSent' => $adminEmailSent,
        ]);
    }

    /**
     * Cancel an estimate request from the email link and update Google Sheet status to Canceled.
     */
    public function cancel($estimateRequestId)
    {
        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateEstimateStatus',
                        'sheet' => 'Estimate',
                        'estimateRequestId' => $estimateRequestId,
                        'status' => 'Canceled',
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not cancel estimate in Google Apps Script: ' . $e->getMessage());
            }
        }

        return Inertia::render('Repair/EstimateCancelled', [
            'estimateRequestId' => $estimateRequestId,
        ]);
    }

    /**
     * Send built estimate to customer, update status to "Estimate Sent", and email customer.
     */
    public function sendToCustomer(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'fullName' => 'required|string',
            'year' => 'nullable|string',
            'make' => 'nullable|string',
            'model' => 'nullable|string',
            'mileage' => 'nullable|string',
            'serviceLocation' => 'nullable|string',
            'items' => 'required|array|min:1',
            'estimatedTotal' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:2000',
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
                        'action' => 'saveEstimateBuild',
                        'sheet' => 'Estimate',
                        'estimateRequestId' => $id,
                        'buildEstimate' => json_encode($request->input('items')),
                        'estimatedTotal' => $request->input('estimatedTotal'),
                        'estimateNote' => $request->input('note', ''),
                    ]);

                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateEstimateStatus',
                        'sheet' => 'Estimate',
                        'estimateRequestId' => $id,
                        'status' => 'Estimate Sent',
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not update Google Sheet on sendToCustomer: ' . $e->getMessage());
            }
        }

        $data = [
            'estimateRequestId' => $id,
            'fullName' => $request->input('fullName'),
            'email' => $request->input('email'),
            'year' => $request->input('year', ''),
            'make' => $request->input('make', ''),
            'model' => $request->input('model', ''),
            'mileage' => $request->input('mileage', ''),
            'serviceLocation' => $request->input('serviceLocation', ''),
            'items' => $request->input('items'),
            'estimatedTotal' => $request->input('estimatedTotal'),
            'note' => $request->input('note', ''),
        ];

        $emailSent = false;
        try {
            Mail::send('emails.estimate-sent-user', ['data' => $data], function ($message) use ($data) {
                $message->to($data['email'], $data['fullName'])
                    ->subject('Your Repair Estimate (' . $data['estimateRequestId'] . ') – Wright Finder Motors');
            });
            $emailSent = true;
        } catch (\Exception $e) {
            Log::warning('Could not send estimate-sent email to customer: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'emailSent' => $emailSent,
            'message' => $emailSent
                ? 'Estimate sent to customer and status updated to Estimate Sent.'
                : 'Status updated to Estimate Sent, but email could not be sent.',
        ]);
    }

    public function accept($estimateRequestId)
    {
        return $this->handleCustomerResponse($estimateRequestId, 'Accepted');
    }

    public function decline($estimateRequestId)
    {
        return $this->handleCustomerResponse($estimateRequestId, 'Declined');
    }

    private function handleCustomerResponse($estimateRequestId, string $status)
    {
        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'updateEstimateStatus',
                        'sheet' => 'Estimate',
                        'estimateRequestId' => $estimateRequestId,
                        'status' => $status,
                    ]);
            } catch (\Exception $e) {
                Log::warning('Could not update status on customer response: ' . $e->getMessage());
            }
        }

        $adminEmail = env('MAIL_ADMIN_ADDRESS')
            ?: config('mail.from.address')
            ?: env('MAIL_FROM_ADDRESS', 'contact@wrightfindermotors.com');

        try {
            Mail::send('emails.estimate-response-admin', [
                'data' => [
                    'estimateRequestId' => $estimateRequestId,
                    'status' => $status,
                ],
            ], function ($message) use ($adminEmail, $estimateRequestId, $status) {
                $message->to($adminEmail)
                    ->subject("Estimate {$status} ({$estimateRequestId}) – Wright Finder Motors");
            });
        } catch (\Exception $e) {
            Log::warning('Could not send estimate response admin email: ' . $e->getMessage());
        }

        return Inertia::render('Repair/EstimateResponse', [
            'estimateRequestId' => $estimateRequestId,
            'status' => $status,
        ]);
    }

    /**
     * Save Build Estimate items, total, and note to Google Sheet "Estimate" tab.
     */
    public function saveBuild(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'items' => 'required|array',
            'estimatedTotal' => 'required|numeric|min:0',
            'note' => 'nullable|string|max:2000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $data = [
            'action' => 'saveEstimateBuild',
            'sheet' => 'Estimate',
            'estimateRequestId' => $id,
            'buildEstimate' => json_encode($request->input('items')),
            'estimatedTotal' => $request->input('estimatedTotal'),
            'estimateNote' => $request->input('note', ''),
        ];

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                $response = Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);

                if ($response->successful()) {
                    return response()->json([
                        'success' => true,
                        'message' => 'Build estimate saved to Google Sheet.',
                    ]);
                }
            } catch (\Exception $e) {
                Log::warning('Could not save build estimate to Google Apps Script: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Build estimate saved.',
        ]);
    }

    /**
     * Update Estimate Request status in Google Sheet "Estimate" tab.
     */
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $data = [
            'action' => 'updateEstimateStatus',
            'sheet' => 'Estimate',
            'estimateRequestId' => $id,
            'status' => $request->input('status'),
        ];

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                $response = Http::withoutVerifying()
                    ->timeout(25)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);

                if ($response->successful()) {
                    return response()->json([
                        'success' => true,
                        'message' => 'Estimate status updated in Google Sheet.',
                    ]);
                }
            } catch (\Exception $e) {
                Log::warning('Could not update estimate status in Google Apps Script: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Estimate status updated.',
        ]);
    }
}
