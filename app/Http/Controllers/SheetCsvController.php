<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SheetCsvController extends Controller
{
    public function fetch(Request $request)
    {
        $sheetId = config('services.google.sheet_id') ?: env('GOOGLE_SHEET_ID', '');
        if (!$sheetId) {
            return response('GOOGLE_SHEET_ID is not configured.', 500);
        }

        $sheet = $request->query('sheet');
        $gid = $request->query('gid');

        if ($sheet !== null && $sheet !== '') {
            $url = 'https://docs.google.com/spreadsheets/d/' . $sheetId . '/gviz/tq?tqx=out:csv&sheet=' . rawurlencode((string) $sheet);
        } elseif ($gid !== null && $gid !== '') {
            $url = 'https://docs.google.com/spreadsheets/d/' . $sheetId . '/export?format=csv&gid=' . urlencode((string) $gid);
        } else {
            return response('Missing sheet or gid parameter.', 422);
        }

        try {
            $response = Http::withoutVerifying()
                ->timeout(20)
                ->withOptions(['allow_redirects' => true])
                ->get($url);

            return response($response->body(), $response->status())
                ->header('Content-Type', 'text/csv; charset=UTF-8');
        } catch (\Throwable $e) {
            Log::error('SheetCsvController fetch error: ' . $e->getMessage());
            return response('Failed to fetch sheet CSV.', 500);
        }
    }
}
