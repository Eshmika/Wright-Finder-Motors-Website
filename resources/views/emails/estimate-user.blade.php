<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>We Received Your Estimate Request – Wright Finder Motors</title>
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
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0b041c;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.35);">
                    <!-- Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#170a3d 0%,#3b1768 100%);padding:32px 28px;text-align:center;">
                            <div style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#f43f5e;margin-bottom:8px;">
                                Wright Finder Motors
                            </div>
                            <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3;">
                                Estimate Request Received
                            </h1>
                            <p style="margin:8px 0 0;font-size:13px;color:#cbd5e1;">
                                Request ID: <strong style="color:#ffffff;">{{ $data['estimateRequestId'] }}</strong>
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding:28px;">
                            <p style="margin:0 0 14px;font-size:15px;font-weight:700;color:#0f172a;">
                                Hello {{ $data['fullName'] }},
                            </p>
                            <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">
                                Thank you for choosing Wright Finder Motors!
                            </p>
                            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#334155;">
                                We have successfully received your repair estimate request. Our team will review the information and contact you by email with the next steps.
                            </p>

                            <!-- Details Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:18px 20px;">
                                        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#3b1768;margin-bottom:12px;">
                                            Your Estimate Request
                                        </div>
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;color:#334155;">
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;width:150px;font-weight:600;">Request ID:</td>
                                                <td style="padding:5px 0;font-weight:700;color:#0f172a;">{{ $data['estimateRequestId'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;font-weight:600;">Vehicle:</td>
                                                <td style="padding:5px 0;font-weight:700;color:#0f172a;">{{ $data['year'] }} {{ $data['make'] }} {{ $data['model'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;font-weight:600;">Mileage:</td>
                                                <td style="padding:5px 0;font-weight:600;color:#0f172a;">{{ $data['mileage'] ?: 'N/A' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;font-weight:600;">Services Requested:</td>
                                                <td style="padding:5px 0;font-weight:600;color:#0f172a;">{{ $data['servicesNeeded'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;font-weight:600;">Additional Details:</td>
                                                <td style="padding:5px 0;color:#334155;">{{ $data['additionalDetails'] ?: 'None provided' }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:5px 0;color:#64748b;font-weight:600;">Service Location:</td>
                                                <td style="padding:5px 0;font-weight:600;color:#0f172a;">{{ $data['serviceLocation'] }}</td>
                                            </tr>
                                        </table>
                                        <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;font-size:13px;">
                                            <strong style="color:#0f172a;">Request Status:</strong>
                                            <span style="display:inline-block;margin-left:6px;padding:3px 10px;border-radius:999px;background-color:#fef3c7;color:#92400e;font-weight:700;font-size:12px;">
                                                Pending Review
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 20px;font-size:12px;line-height:1.6;color:#64748b;">
                                Please note that submitting an estimate request does not confirm a repair appointment or guarantee a final repair price. The final estimate will depend on the vehicle and the work required.
                            </p>

                            <p style="margin:0 0 12px;font-size:13px;font-weight:600;color:#0f172a;">
                                You can check your request here:
                            </p>

                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
                                <tr>
                                    <td style="border-radius:10px;background-color:#170a3d;">
                                        <a href="{{ url('/repair/estimate/' . $data['estimateRequestId']) }}" target="_blank" style="display:inline-block;padding:12px 22px;font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;">
                                            View My Estimate Request
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 20px;font-size:13px;color:#475569;">
                                No longer need this estimate?
                                <a href="{{ url('/repair/estimate/' . $data['estimateRequestId'] . '/cancel') }}" target="_blank" style="color:#e11d48;font-weight:700;text-decoration:underline;">
                                    Cancel Estimate Request
                                </a>
                            </p>

                            <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">
                                Thank you for considering Wright Finder Motors!
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;font-size:12px;color:#64748b;">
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