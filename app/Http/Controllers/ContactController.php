<?php

namespace App\Http\Controllers;

use App\Mail\ContactFormAdminMail;
use App\Mail\ContactFormUserMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    /**
     * Handle incoming contact form submission.
     */
    public function submit(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subject' => ['required', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:5000'],
            'car_id' => ['nullable', 'string', 'max:100'],
            'car_title' => ['nullable', 'string', 'max:255'],
            'website' => ['nullable', 'string', 'max:255'],
            'form_fill_ms' => ['nullable', 'integer', 'min:0'],
            'fingerprint' => ['nullable', 'array'],
        ]);

        // Evaluate Honeypot & Fingerprint spam detection
        $honeypotFilled = !empty(trim((string) ($validated['website'] ?? '')));
        $formFillMs = isset($validated['form_fill_ms']) ? (int) $validated['form_fill_ms'] : null;
        $fp = is_array($validated['fingerprint'] ?? null) ? $validated['fingerprint'] : [];
        $webdriverDetected = !empty($fp['webdriver']);
        $missingFingerprint = empty($fp['hash']);

        $spamReasons = [];
        if ($honeypotFilled) {
            $spamReasons[] = 'Honeypot field filled';
        }
        if ($formFillMs !== null && $formFillMs < 1500) {
            $spamReasons[] = 'Submitted too fast (' . $formFillMs . ' ms)';
        }
        if ($webdriverDetected) {
            $spamReasons[] = 'Automated browser (WebDriver) detected';
        }
        if ($missingFingerprint) {
            $spamReasons[] = 'Missing client fingerprint';
        }

        $isSpam = count($spamReasons) > 0;

        $emailData = array_merge($validated, [
            'security' => [
                'is_spam' => $isSpam,
                'status' => $isSpam ? 'Suspected Spam' : 'Clean (Passed)',
                'reasons' => $isSpam ? implode(', ', $spamReasons) : 'None',
                'honeypot' => $honeypotFilled ? 'Triggered' : 'Passed',
                'form_fill_time' => $formFillMs !== null ? number_format($formFillMs / 1000, 2) . 's' : 'N/A',
                'ip_address' => $request->ip() ?: 'Unknown',
                'user_agent' => $request->userAgent() ?: 'Unknown',
                'fingerprint_hash' => $fp['hash'] ?? 'N/A',
                'timezone' => $fp['timezone'] ?? 'N/A',
                'screen' => $fp['screen'] ?? 'N/A',
                'language' => $fp['language'] ?? 'N/A',
                'platform' => $fp['platform'] ?? 'N/A',
                'webdriver' => $webdriverDetected ? 'Yes (Automated)' : 'No',
            ],
        ]);

        $adminEmail = config('mail.from.address') ?: env('MAIL_FROM_ADDRESS', 'contact@wrightfindermotors.com');

        try {
            // 1. Always send notification email to Administrator with Spam & Fingerprint details
            Mail::to($adminEmail)->send(new ContactFormAdminMail($emailData));

            // 2. Send acknowledgment/confirmation email to the User only if not flagged as spam
            if (!$isSpam) {
                Mail::to($validated['email'])->send(new ContactFormUserMail($emailData));
            } else {
                Log::warning('Contact form submission flagged as suspected spam', [
                    'email' => $validated['email'],
                    'security' => $emailData['security'],
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Your message has been received! We have also sent a confirmation to your email.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Failed to send contact emails: ' . $e->getMessage(), [
                'exception' => $e,
                'data' => $validated,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to send message right now. Please try again or reach out to us directly by phone or email.',
            ], 500);
        }
    }
}
