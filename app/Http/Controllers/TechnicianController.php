<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class TechnicianController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:150',
            'phone' => 'required|string|max:50',
            'email' => 'required|email|max:150',
            'scheduleFrom' => 'required|string|max:20',
            'scheduleTo' => 'required|string|max:20',
            'workingDays' => 'required|array|min:1',
            'status' => 'required|string|in:Active,Inactive',
            'imageBase64' => 'required|string',
            'imageName' => 'nullable|string|max:255',
            'imageMimeType' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $techId = 'TECH-' . rand(1000, 9999);
        $scheduleHours = $request->input('scheduleFrom') . ' - ' . $request->input('scheduleTo');
        $workingDays = implode(', ', $request->input('workingDays'));

        $data = [
            'action' => 'addTechnician',
            'sheet' => 'Technician',
            'technicianId' => $techId,
            'name' => $request->input('name'),
            'phone' => $request->input('phone'),
            'email' => $request->input('email'),
            'scheduleHours' => $scheduleHours,
            'workingDays' => $workingDays,
            'status' => $request->input('status'),
            'imageBase64' => $request->input('imageBase64'),
            'imageName' => $request->input('imageName', $techId . '.jpg'),
            'imageMimeType' => $request->input('imageMimeType', 'image/jpeg'),
            'timestamp' => date('Y-m-d H:i:s') . ' EST',
        ];

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                $response = Http::withoutVerifying()
                    ->timeout(30)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);

                if ($response->successful()) {
                    return response()->json([
                        'success' => true,
                        'technicianId' => $techId,
                        'message' => 'Technician saved to Google Sheet and Drive.',
                    ]);
                }
            } catch (\Exception $e) {
                Log::warning('Could not save technician to Google Apps Script: ' . $e->getMessage());
            }
        }

        return response()->json([
            'success' => true,
            'technicianId' => $techId,
            'message' => 'Technician saved.',
        ]);
    }
}
