<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Repair Estimate is Ready – Wright Finder Motors</title>
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light only">
    <style>
        :root { color-scheme: light only; supported-color-schemes: light only; }
        @media (prefers-color-scheme: dark) {
            :root { color-scheme: light only !important; }
            body, .email-bg { background-color: #0b041c !important; color: #334155 !important; }
        }
    </style>
</head>

<body style="margin:0;padding:0;background-color:#0b041c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#334155;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0b041c;padding:24px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.35);">
                    <!-- Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#170a3d 0%,#3b1768 100%);padding:28px 24px;text-align:center;">
                            <div style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#f43f5e;margin-bottom:8px;">
                                Wright Finder Motors
                            </div>
                            <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3;">
                                Your Repair Estimate is Ready
                            </h1>
                            <p style="margin:8px 0 0;font-size:13px;color:#cbd5e1;">
                                Request ID: <strong style="color:#ffffff;">{{ $data['estimateRequestId'] }}</strong>
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:24px;">
                            <p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#0f172a;">
                                Hello {{ $data['fullName'] }},
                            </p>
                            <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
                                We have prepared your repair estimate. Please review the details below and confirm whether you would like to proceed.
                            </p>

                            <!-- Estimate Request Details -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:18px;">
                                <tr>
                                    <td style="padding:16px 18px;">
                                        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#3b1768;margin-bottom:10px;">
                                            Estimate Request Details
                                        </div>
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;color:#334155;">
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;width:140px;font-weight:600;">Request ID:</td>
                                                <td style="padding:4px 0;font-weight:700;color:#0f172a;">{{ $data['estimateRequestId'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Vehicle:</td>
                                                <td style="padding:4px 0;font-weight:700;color:#0f172a;">{{ $data['year'] }} {{ $data['make'] }} {{ $data['model'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Mileage:</td>
                                                <td style="padding:4px 0;font-weight:600;color:#0f172a;">{{ $data['mileage'] ?: 'N/A' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Service Location:</td>
                                                <td style="padding:4px 0;font-weight:600;color:#0f172a;">{{ $data['serviceLocation'] }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Build Estimate Table -->
                            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#3b1768;margin-bottom:8px;">
                                Build Estimate
                            </div>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;margin-bottom:16px;font-size:12px;">
                                <thead>
                                    <tr style="background-color:#170a3d;color:#ffffff;text-align:left;">
                                        <th style="padding:10px 12px;">Service</th>
                                        <th style="padding:10px 8px;">Price</th>
                                        <th style="padding:10px 8px;text-align:center;">Qty</th>
                                        <th style="padding:10px 12px;text-align:right;">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach($data['items'] as $item)
                                    <tr style="border-top:1px solid #e2e8f0;">
                                        <td style="padding:10px 12px;font-weight:600;color:#0f172a;">{{ $item['name'] }}</td>
                                        <td style="padding:10px 8px;color:#334155;">${{ number_format((float)$item['price'], 2) }}</td>
                                        <td style="padding:10px 8px;text-align:center;color:#334155;">{{ $item['qty'] }}</td>
                                        <td style="padding:10px 12px;text-align:right;font-weight:700;color:#0f172a;">${{ number_format((float)$item['price'] * (int)$item['qty'], 2) }}</td>
                                    </tr>
                                    @endforeach
                                </tbody>
                            </table>

                            @if(!empty($data['note']))
                            <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:16px;font-size:12px;color:#334155;">
                                <strong style="color:#0f172a;">Note:</strong> {{ $data['note'] }}
                            </div>
                            @endif

                            <div style="background-color:#f3e8ff;border:1px solid #d8b4fe;border-radius:10px;padding:12px 16px;margin-bottom:22px;text-align:right;">
                                <span style="font-size:13px;font-weight:700;color:#3b1768;">Estimated Total: </span>
                                <span style="font-size:18px;font-weight:800;color:#170a3d;">${{ number_format((float)$data['estimatedTotal'], 2) }}</span>
                            </div>

                            <!-- Accept / Decline Buttons -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
                                <tr>
                                    <td align="center">
                                        <a href="{{ url('/repair/estimate/' . $data['estimateRequestId'] . '/accept') }}" target="_blank" style="display:inline-block;margin:4px 6px;padding:12px 24px;border-radius:10px;background-color:#10b981;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
                                            Accept Estimate
                                        </a>
                                        <a href="{{ url('/repair/estimate/' . $data['estimateRequestId'] . '/decline') }}" target="_blank" style="display:inline-block;margin:4px 6px;padding:12px 24px;border-radius:10px;background-color:#e11d48;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
                                            Decline Estimate
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">
                                Thank you for considering Wright Finder Motors!
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 24px;text-align:center;font-size:12px;color:#64748b;">
                            <strong style="color:#0f172a;">Wright Finder Motors</strong><br>
                            <a href="https://wrightfindermotors.com" style="color:#3b1768;text-decoration:none;">wrightfindermotors.com</a>
                            &nbsp;&bull;&nbsp; +1937-475-4737
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>