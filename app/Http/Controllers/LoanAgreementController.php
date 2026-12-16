<?php

namespace App\Http\Controllers;

use App\Mail\LoanAgreementMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class LoanAgreementController extends Controller
{
    public function sendEmail(Request $request)
    {
        $request->validate([
            'carId' => ['required', 'string'],
            'clientEmail' => ['required', 'email'],
            'clientName' => ['nullable', 'string'],
            'year' => ['nullable'],
            'carName' => ['nullable', 'string'],
            'model' => ['nullable', 'string'],
        ]);

        $carId = trim((string) $request->input('carId'));
        $clientEmail = trim((string) $request->input('clientEmail'));

        try {
            Mail::to($clientEmail)->send(new LoanAgreementMail([
                'carId' => $carId,
                'clientEmail' => $clientEmail,
                'clientName' => (string) $request->input('clientName', 'Client'),
                'year' => (string) $request->input('year', ''),
                'carName' => (string) $request->input('carName', ''),
                'model' => (string) $request->input('model', ''),
                'signLink' => route('agreement.sign', ['carId' => $carId]),
            ]));
        } catch (\Throwable $e) {
            Log::error('LoanAgreement sendEmail error: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to send agreement email: ' . $e->getMessage(),
            ], 500);
        }

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(20)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'update_agreement_status',
                        'carId' => $carId,
                        'status' => 'Sent',
                    ]);
            } catch (\Throwable $e) {
                Log::warning('LoanAgreement update_agreement_status error: ' . $e->getMessage());
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => "Agreement email sent to {$clientEmail}.",
        ]);
    }

    public function showSignPage(string $carId)
    {
        $agreement = null;
        $error = null;

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                $response = Http::withoutVerifying()
                    ->timeout(20)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, [
                        'action' => 'get_agreement_data',
                        'carId' => $carId,
                        'ignoreSignedCheck' => false,
                    ]);

                $json = $response->json();
                if (is_array($json) && isset($json['data'])) {
                    $agreement = $json['data'];
                }
            } catch (\Throwable $e) {
                Log::error('LoanAgreement showSignPage error: ' . $e->getMessage());
                $error = 'Unable to load agreement details.';
            }
        }

        return view('sign-agreement', [
            'carId' => $carId,
            'agreement' => $agreement,
            'error' => $error,
        ]);
    }

    public function submitSignature(Request $request, string $carId)
    {
        $request->validate([
            'buyerName' => ['required', 'string', 'max:255'],
            'buyerSignature' => ['required', 'string', 'max:255'],
            'witnessName' => ['nullable', 'string', 'max:255'],
            'witnessSignature' => ['nullable', 'string', 'max:255'],
        ]);

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if (!$scriptUrl) {
            return response()->json([
                'status' => 'error',
                'message' => 'Agreement service is not configured.',
            ], 500);
        }

        try {
            $response = Http::withoutVerifying()
                ->timeout(45)
                ->withOptions(['allow_redirects' => true])
                ->post($scriptUrl, [
                    'action' => 'submit_signed_agreement',
                    'carId' => $carId,
                    'signatureData' => [
                        'buyerName' => $request->input('buyerName'),
                        'buyerSignature' => $request->input('buyerSignature'),
                        'witnessName' => $request->input('witnessName', ''),
                        'witnessSignature' => $request->input('witnessSignature', ''),
                    ],
                ]);

            $json = $response->json();
            if (is_array($json)) {
                $isSuccess = ($json['status'] ?? '') === 'success'
                    || ($json['result']['success'] ?? false) === true;

                return response()->json([
                    'status' => $isSuccess ? 'success' : 'error',
                    'message' => $json['message']
                        ?? ($json['result']['message'] ?? ($isSuccess ? 'Agreement signed and submitted successfully!' : 'Failed to submit signature.')),
                    'pdfUrl' => $json['result']['pdfUrl'] ?? null,
                ], $isSuccess ? 200 : 422);
            }

            return response()->json([
                'status' => 'error',
                'message' => 'Unexpected response from agreement server.',
            ], 500);
        } catch (\Throwable $e) {
            Log::error('LoanAgreement submitSignature error: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to submit signed agreement. Please try again.',
            ], 500);
        }
    }
}
