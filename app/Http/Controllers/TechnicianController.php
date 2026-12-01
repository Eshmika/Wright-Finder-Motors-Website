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

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:150',
            'phone' => 'required|string|max:50',
            'email' => 'required|email|max:150',
            'status' => 'required|string|in:Active,Inactive',
            'imageBase64' => 'nullable|string',
            'imageName' => 'nullable|string|max:255',
            'imageMimeType' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $this->postToAppsScript([
            'action' => 'updateTechnicianDetails',
            'sheet' => 'Technician',
            'technicianId' => $id,
            'name' => $request->input('name'),
            'phone' => $request->input('phone'),
            'email' => $request->input('email'),
            'status' => $request->input('status'),
            'imageBase64' => $request->input('imageBase64', ''),
            'imageName' => $request->input('imageName', ''),
            'imageMimeType' => $request->input('imageMimeType', 'image/webp'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Technician details updated.',
        ]);
    }

    public function updateSchedule(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'scheduleFrom' => 'required|string|max:20',
            'scheduleTo' => 'required|string|max:20',
            'appointmentDuration' => 'required|string|max:50',
            'breakFrom' => 'required|string|max:20',
            'breakTo' => 'required|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $this->postToAppsScript([
            'action' => 'updateTechnicianSchedule',
            'sheet' => 'Technician',
            'technicianId' => $id,
            'scheduleHours' => $request->input('scheduleFrom') . ' - ' . $request->input('scheduleTo'),
            'appointmentDuration' => $request->input('appointmentDuration'),
            'breakTime' => $request->input('breakFrom') . ' - ' . $request->input('breakTo'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Technician schedule updated.',
        ]);
    }

    public function blockTime(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'technicianName' => 'required|string|max:150',
            'blockDate' => 'required|string|max:30',
            'fromTime' => 'required|string|max:20',
            'toTime' => 'required|string|max:20',
            'reason' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $this->postToAppsScript([
            'action' => 'addTechnicianBlockTime',
            'sheet' => 'Technician Block Time',
            'technicianId' => $id,
            'technicianName' => $request->input('technicianName'),
            'blockDate' => $request->input('blockDate'),
            'fromTime' => $request->input('fromTime'),
            'toTime' => $request->input('toTime'),
            'reason' => $request->input('reason', ''),
            'timestamp' => date('Y-m-d H:i:s') . ' EST',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Blocked time slot saved.',
        ]);
    }

    public function daysOff(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'technicianName' => 'required|string|max:150',
            'type' => 'required|string|in:Day Off,Date Range,Holiday',
            'startDate' => 'required|string|max:30',
            'endDate' => 'nullable|string|max:30',
            'holidayName' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $this->postToAppsScript([
            'action' => 'addTechnicianDaysOff',
            'sheet' => 'Technician Set Days Off/ Holiday',
            'technicianId' => $id,
            'technicianName' => $request->input('technicianName'),
            'type' => $request->input('type'),
            'startDate' => $request->input('startDate'),
            'endDate' => $request->input('endDate', ''),
            'holidayName' => $request->input('holidayName', ''),
            'timestamp' => date('Y-m-d H:i:s') . ' EST',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Days off / holiday saved.',
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:Active,Inactive,Deactivated',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $this->postToAppsScript([
            'action' => 'updateTechnicianStatus',
            'sheet' => 'Technician',
            'technicianId' => $id,
            'status' => $request->input('status'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Technician status updated.',
        ]);
    }

    public function destroy($id)
    {
        $this->postToAppsScript([
            'action' => 'deleteTechnicianPermanently',
            'technicianId' => $id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Technician permanently deleted.',
        ]);
    }

    private function postToAppsScript(array $data): void
    {
        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if ($scriptUrl) {
            try {
                Http::withoutVerifying()
                    ->timeout(30)
                    ->withOptions(['allow_redirects' => true])
                    ->post($scriptUrl, $data);
            } catch (\Exception $e) {
                Log::warning('Apps Script error: ' . $e->getMessage());
            }
        }
    }
}
