<?php

namespace App\Http\Controllers;

use App\Mail\DocumentRequestMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class FinanceController extends Controller
{
    private const ALLOWED_ACTIONS = [
        'get_expenses',
        'save_expense',
        'update_expense',
        'delete_expense',
        'get_payments',
        'save_payment',
        'update_payment',
        'delete_payment',
        'get_wfm_expenses',
        'save_wfm_expense',
        'update_wfm_expense',
        'delete_wfm_expense',
        'get_other_expenses',
        'save_other_expense',
        'update_other_expense',
        'delete_other_expense',
        'get_document_requests',
        'send_document_request',
        'get_vehicles',
        'get_car_list',
        'save_car_list_item',
        'update_car_list_item',
        'delete_car_list_item',
        'get_agreement_data',
        'update_agreement_status',
        'submit_signed_agreement',
        'save_installment_terms',
    ];

    public function proxy(Request $request)
    {
        $action = (string) $request->input('action', '');
        if (!in_array($action, self::ALLOWED_ACTIONS, true)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid finance action.',
            ], 422);
        }

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if (!$scriptUrl) {
            return response()->json([
                'status' => 'error',
                'message' => 'GOOGLE_APPS_SCRIPT_URL is not configured.',
            ], 500);
        }

        try {
            $payload = $request->all();
            if ($action === 'send_document_request') {
                $payload['skipEmail'] = true;
            }

            $response = Http::withoutVerifying()
                ->timeout(30)
                ->withOptions(['allow_redirects' => true])
                ->post($scriptUrl, $payload);

            $json = $response->json();

            if ($action === 'send_document_request' && is_array($json) && ($json['status'] ?? '') === 'success') {
                $recipientEmail = trim((string) $request->input('email', ''));
                if ($recipientEmail !== '') {
                    $result = is_array($json['result'] ?? null) ? $json['result'] : [];
                    $requestId = $result['requestId'] ?? '';
                    $uploadLink = $requestId !== ''
                        ? route('document-upload.show', ['requestId' => $requestId])
                        : ($result['uploadLink'] ?? '');
                    try {
                        Mail::to($recipientEmail)->send(new DocumentRequestMail([
                            'email' => $recipientEmail,
                            'subject' => (string) $request->input('subject', ''),
                            'message' => (string) $request->input('message', ''),
                            'carId' => (string) $request->input('carId', 'N/A'),
                            'uploadLink' => $uploadLink,
                            'adminFileLinks' => $result['adminFileLinks'] ?? [],
                            'adminFiles' => $request->input('adminFiles', []),
                        ]));
                    } catch (\Throwable $mailErr) {
                        Log::warning('Document request email error (Laravel): ' . $mailErr->getMessage());
                    }
                }
            }

            if (is_array($json)) {
                return response()->json($json, $response->status());
            }

            return response()->json([
                'status' => 'success',
                'raw' => $response->body(),
            ]);
        } catch (\Throwable $e) {
            Log::error('Finance proxy error (' . $action . '): ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to communicate with Google Sheets: ' . $e->getMessage(),
            ], 500);
        }
    }
}
