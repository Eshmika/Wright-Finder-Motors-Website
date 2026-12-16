<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Purchase Agreement Ready for Signature – Wright Finder Motors</title>
    <style>
        :root {
            color-scheme: light;
            supported-color-schemes: light;
        }

        body,
        table,
        td,
        p,
        a,
        li,
        blockquote {
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
    </style>
</head>

<body style="margin: 0; padding: 0; background-color: #f4f3f7; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f3f7; padding: 24px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 4px 16px rgba(44, 26, 77, 0.08);">

                    <!-- Header -->
                    <tr>
                        <td align="center" style="background: linear-gradient(135deg, #170a3d 0%, #3a1f62 100%); background-color: #170a3d; padding: 32px 24px; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 0.8px; color: #ffffff;">WRIGHT FINDER MOTORS</h1>
                            <p style="margin: 8px 0 0 0; font-size: 14px; color: #e9d5ff; font-weight: 400;">Secure Financing &amp; Agreement Center</p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 32px 28px; background-color: #ffffff; color: #1f2937;">
                            <h2 style="color: #3a1f62; margin: 0 0 14px 0; font-size: 20px; font-weight: 700; border-bottom: 2px solid #f3f4f6; padding-bottom: 12px;">
                                Purchase Agreement Ready for Signature
                            </h2>

                            <p style="font-size: 15px; line-height: 1.6; margin: 16px 0 12px 0; color: #1f2937;">
                                Dear {{ $data['clientName'] ?? 'Client' }},
                            </p>

                            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px 0; color: #374151;">
                                Thank you for purchasing your vehicle through Wright Finder Motors. We are pleased to inform you that your purchasing agreement for the vehicle listed below is ready to sign.
                            </p>

                            <!-- Vehicle Details Card -->
                            <div style="background-color: #f6f4fa; border-left: 4px solid #3a1f62; padding: 16px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size: 14px; color: #374151;">
                                    <tr>
                                        <td style="padding: 5px 0; font-weight: 700; width: 40%; color: #1f2937;">Vehicle:</td>
                                        <td style="padding: 5px 0;">{{ trim(($data['year'] ?? '') . ' ' . ($data['carName'] ?? '') . ' ' . ($data['model'] ?? '')) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 5px 0; font-weight: 700; color: #1f2937;">Stock Number:</td>
                                        <td style="padding: 5px 0;">{{ $data['carId'] ?? '' }}</td>
                                    </tr>
                                </table>
                            </div>

                            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 24px 0; color: #374151;">
                                Please review the agreement and execute your signature using the button below to finalize the purchasing process:
                            </p>

                            <!-- CTA Button -->
                            @if (!empty($data['signLink']))
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{{ $data['signLink'] }}" style="background: linear-gradient(135deg, #3a1f62 0%, #170a3d 100%); background-color: #3a1f62; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(58, 31, 98, 0.3);">
                                    Review &amp; Sign Agreement
                                </a>
                            </div>
                            @endif

                            <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 28px 0 20px 0;">

                            <p style="color: #6b7280; font-size: 12px; line-height: 1.5; text-align: center; margin: 0;">
                                If you have any questions or require assistance, please feel free to reach out to our support team.
                            </p>
                            <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 8px 0 0 0;">
                                &copy; {{ date('Y') }} Wright Finder Motors. All rights reserved.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>

</html>