<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Repair Appointment Rescheduled – Wright Finder Motors</title>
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
                                Appointment Rescheduled
                            </h1>
                            <p style="margin:8px 0 0;font-size:13px;color:#cbd5e1;">
                                Booking ID: <strong style="color:#ffffff;">{{ $data['appointmentId'] }}</strong>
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
                                Your repair appointment with Wright Finder Motors has been <strong style="color:#2563eb;">rescheduled</strong>. Please review your updated date and time below.
                            </p>

                            <!-- Appointment Details -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:18px;">
                                <tr>
                                    <td style="padding:16px 18px;">
                                        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#3b1768;margin-bottom:10px;">
                                            Updated Appointment Details
                                        </div>
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;color:#334155;">
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;width:130px;font-weight:600;">Booking ID:</td>
                                                <td style="padding:4px 0;font-weight:700;color:#0f172a;">{{ $data['appointmentId'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Vehicle:</td>
                                                <td style="padding:4px 0;font-weight:700;color:#0f172a;">{{ $data['year'] }} {{ $data['make'] }} {{ $data['model'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;vertical-align:top;">Services:</td>
                                                <td style="padding:4px 0;font-weight:600;color:#0f172a;">{{ $data['servicesDisplay'] }}</td>
                                            </tr>
                                            @if(!empty($data['previousDate']) || !empty($data['previousTime']))
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Previous Slot:</td>
                                                <td style="padding:4px 0;color:#94a3b8;text-decoration:line-through;">{{ $data['previousDate'] }} at {{ $data['previousTime'] }}</td>
                                            </tr>
                                            @endif
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:700;">New Date:</td>
                                                <td style="padding:4px 0;font-weight:800;color:#2563eb;">{{ $data['appointmentDate'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:700;">New Time:</td>
                                                <td style="padding:4px 0;font-weight:800;color:#2563eb;">{{ $data['appointmentTime'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:4px 0;color:#64748b;font-weight:600;">Location:</td>
                                                <td style="padding:4px 0;font-weight:600;color:#0f172a;">{{ $data['serviceLocation'] }}</td>
                                            </tr>
                                            <tr>
                                                <td style="padding:6px 0 0;color:#64748b;font-weight:700;">Status:</td>
                                                <td style="padding:6px 0 0;font-weight:800;color:#2563eb;font-size:14px;">Rescheduled</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:18px;">
                                <tr>
                                    <td style="border-radius:10px;background-color:#170a3d;">
                                        <a href="{{ url('/repair/appointment/' . $data['appointmentId']) }}" target="_blank" style="display:inline-block;padding:12px 22px;font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;">
                                            View My Appointment
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">
                                We look forward to serving you at your new scheduled time!
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 24px;text-align:center;font-size:12px;color:#64748b;">
                            <strong style="color:#0f172a;">Wright Finder Motors</strong><br>
                            <a href="https://wrightfindermotors.com" style="color:#3b1768;text-decoration:none;">wrightfindermotors.com</a>
                            &nbsp;|&nbsp; +1937-475-4737
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>