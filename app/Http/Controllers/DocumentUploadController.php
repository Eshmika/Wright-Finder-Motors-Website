<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DocumentUploadController extends Controller
{
    public function show(string $requestId)
    {
        return view('document-upload', [
            'requestId' => $requestId,
        ]);
    }

    public function store(Request $request, string $requestId)
    {
        $request->validate([
            'files' => ['required', 'array', 'min:1'],
            'files.*' => ['required', 'file', 'max:20480'],
        ]);

        $scriptUrl = config('services.google.apps_script_url')
            ?: env('GOOGLE_APPS_SCRIPT_URL');

        if (!$scriptUrl) {
            return response()->json([
                'status' => 'error',
                'message' => 'Upload service is not configured.',
            ], 500);
        }

        $filesData = [];
        foreach ($request->file('files', []) as $file) {
            $filesData[] = [
                'name' => $file->getClientOriginalName(),
                'mimeType' => $file->getMimeType() ?: 'application/octet-stream',
                'data' => base64_encode(file_get_contents($file->getRealPath())),
            ];
        }

        try {
            $response = Http::withoutVerifying()
                ->timeout(60)
                ->withOptions(['allow_redirects' => true])
                ->post($scriptUrl, [
                    'action' => 'upload_client_document',
                    'requestId' => $requestId,
                    'filesData' => $filesData,
                ]);

            $json = $response->json();
            if (is_array($json)) {
                $isSuccess = ($json['status'] ?? '') === 'success'
                    || ($json['result']['success'] ?? false) === true;

                return response()->json([
                    'status' => $isSuccess ? 'success' : 'error',
                    'message' => $json['message']
                        ?? ($json['result']['message'] ?? ($isSuccess ? 'Documents uploaded successfully.' : 'Failed to upload documents.')),
                ], $isSuccess ? 200 : 422);
            }

            return response()->json([
                'status' => 'error',
                'message' => 'Unexpected response from document storage.',
            ], 500);
        } catch (\Throwable $e) {
            Log::error('Document upload error (' . $requestId . '): ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to upload documents. Please try again.',
            ], 500);
        }
    }
}
