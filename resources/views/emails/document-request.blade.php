<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Document Request – Wright Finder Motors</title>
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

        img {
            -ms-interpolation-mode: bicubic;
            border: 0;
            outline: none;
            text-decoration: none;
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
                        <td align="center" style="background: linear-gradient(135deg, #2c1a4d 0%, #512b81 100%); background-color: #2c1a4d; padding: 32px 24px; color: #ffffff;">
                            <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 0.5px; color: #ffffff;">WRIGHT FINDER MOTORS</h1>
                            <p style="margin: 8px 0 0 0; font-size: 14px; color: #e9d5ff; font-weight: 400;">Secure Document Portal</p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 32px 28px; background-color: #ffffff; color: #1f2937;">
                            <h2 style="color: #2c1a4d; margin: 0 0 14px 0; font-size: 19px; font-weight: 700; border-bottom: 2px solid #f3f4f6; padding-bottom: 12px;">
                                Document Request: {{ $data['subject'] ?? 'Required Documents' }}
                            </h2>

                            <p style="font-size: 15px; line-height: 1.6; margin: 16px 0 12px 0; color: #1f2937;">
                                Dear Client,
                            </p>

                            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px 0; color: #374151;">
                                The team at Wright Finder Motors requires one or more documents to complete your process. Please review the request and submit your files securely using the portal link below:
                            </p>

                            @if (!empty($data['carId']) && $data['carId'] !== 'N/A')
                                <p style="font-size: 13px; color: #512b81; font-weight: 600; margin: 0 0 12px 0;">
                                    Vehicle / Reference ID: {{ $data['carId'] }}
                                </p>
                            @endif

                            <!-- Request Details Box -->
                            <div style="background-color: #f5f3f7; border-left: 4px solid #512b81; padding: 16px 18px; margin: 20px 0; border-radius: 0 8px 8px 0; font-size: 14px; line-height: 1.6; color: #374151;">
                                <strong style="color: #2c1a4d;">Request details / instructions:</strong><br>
                                {!! nl2br(e($data['message'] ?? '')) !!}
                            </div>

                            <!-- Reference Documents -->
                            @if (!empty($data['adminFileLinks']) && is_array($data['adminFileLinks']))
                                <div style="margin: 22px 0; padding: 14px 16px; background-color: #faf9fd; border: 1px solid #ede9fe; border-radius: 10px;">
                                    <strong style="font-size: 14px; color: #2c1a4d; display: block; margin-bottom: 8px;">Reference documents provided by sender:</strong>
                                    <ul style="padding-left: 20px; font-size: 14px; margin: 0; color: #512b81;">
                                        @foreach ($data['adminFileLinks'] as $linkItem)
                                            @php
                                                if (is_array($linkItem)) {
                                                    $linkName = $linkItem['name'] ?? 'Document';
                                                    $linkUrl = $linkItem['url'] ?? '#';
                                                } else {
                                                    $parts = explode(' -> ', (string) $linkItem, 2);
                                                    $linkName = $parts[0] ?? 'Document';
                                                    $linkUrl = $parts[1] ?? '#';
                                                }
                                            @endphp
                                            <li style="margin-bottom: 4px;">
                                                <a href="{{ $linkUrl }}" style="color: #512b81; font-weight: 600; text-decoration: underline;">{{ $linkName }}</a>
                                            </li>
                                        @endforeach
                                    </ul>
                                </div>
                            @endif

                            <!-- CTA Button -->
                            @if (!empty($data['uploadLink']))
                                <div style="text-align: center; margin: 32px 0 24px 0;">
                                    <a href="{{ $data['uploadLink'] }}" style="background: linear-gradient(135deg, #512b81 0%, #2c1a4d 100%); background-color: #512b81; color: #ffffff; padding: 14px 34px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 6px 15px rgba(81, 43, 129, 0.25);">
                                        Upload Requested Document
                                    </a>
                                </div>
                            @endif

                            <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 28px 0 20px 0;">

                            <p style="color: #6b7280; font-size: 12px; line-height: 1.5; text-align: center; margin: 0;">
                                This is a secure connection. Do not share your upload link with anyone.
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
