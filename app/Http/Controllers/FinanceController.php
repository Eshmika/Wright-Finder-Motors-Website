<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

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
            $response = Http::withoutVerifying()
                ->timeout(30)
                ->withOptions(['allow_redirects' => true])
                ->post($scriptUrl, $request->all());

            $json = $response->json();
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
