<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Reservation Request – WFM Admin</title>
    <style>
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

        body {
            margin: 0;
            padding: 0;
            width: 100% !important;
            height: 100% !important;
            background-color: #0b041c;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #334155;
        }

        @media only screen and (max-width: 600px) {
            .email-container {
                width: 100% !important;
                border-radius: 0 !important;
            }

            .content-padding {
                padding: 24px 18px !important;
            }

            .header-padding {
                padding: 28px 18px !important;
            }

            .details-padding {
                padding: 16px 14px !important;
            }

            .hero-title {
                font-size: 22px !important;
                line-height: 28px !important;
            }

            .detail-label {
                display: block !important;
                width: 100% !important;
                padding-bottom: 2px !important;
            }

            .detail-value {
                display: block !important;
                width: 100% !important;
                padding-bottom: 10px !important;
            }

            .action-btn {
                display: block !important;
                width: 100% !important;
                text-align: center !important;
                box-sizing: border-box !important;
            }
        }
    </style>
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light only">
    <style>
        :root {
            color-scheme: light only;
            supported-color-schemes: light only;
        }

        @media (prefers-color-scheme: dark) {
            :root {
                color-scheme: light only !important;
            }

            body,
            .email-bg {
                background-color: #0b041c !important;
                color: #334155 !important;
            }
        }
    </style>
</head>

<body style="margin: 0; padding: 20px 0; background-color: #0b041c;">
    @php
    $firstName = $data['firstName'] ?? '';
    $lastName = $data['lastName'] ?? '';
    $fullName = trim("{$firstName} {$lastName}");

    $carYear = $data['carYear'] ?? '';
    $carMake = $data['carMake'] ?? '';
    $carModel = $data['carModel'] ?? '';
    $carTitle = $data['carTitle'] ?? '';

    // Build [Year] [Car Name] [Model]
    $vehicleNameParts = array_filter([$carYear, $carMake, $carModel]);
    $vehicleDisplay = !empty($vehicleNameParts) ? implode(' ', $vehicleNameParts) : ($carTitle ?: 'Vehicle');

    $stockId = $data['carId'] ?? 'N/A';
    $confirmationNumber = $data['confirmationNumber'] ?? 'N/A';

    $pickupDate = $data['pickupDate'] ?? '';
    $pickupTime = $data['pickupTime'] ?? '';

    $returnDate = $data['returnDate'] ?? '';
    $returnTime = $data['returnTime'] ?? '';

    $rawTotal = $data['estimatedTotal'] ?? ($data['totalEstimate'] ?? ($data['rentalRate'] ?? 0));
    $estimatedTotal = is_numeric($rawTotal) ? '$' . number_format((float)$rawTotal, 2) : (string)$rawTotal;

    $paymentOption = $data['paymentOption'] ?? 'Pending';
    $status = $data['reservationStatus'] ?? 'Pending';

    $customerEmail = $data['email'] ?? '';
    $customerPhone = $data['phone'] ?? '';

    $appUrl = rtrim(config('app.url') ?: 'https://wrightfindermotors.com', '/');
    $cancellationUrl = url("/rent/reservations/{$confirmationNumber}/cancel");
    $policyUrl = 'https://wrightfindermotors.com/privacy-policy';
    $websiteUrl = 'https://wrightfindermotors.com/';
    $adminPortalUrl = url("/admin/rent-reservations/{$confirmationNumber}");
    @endphp

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
            <td align="center" style="padding: 12px;">
                <!-- Main Card Container -->
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="email-container" style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; overflow: hidden; box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45); border: 1px solid rgba(255, 255, 255, 0.08);">

                    <!-- Branded Header -->
                    <tr>
                        <td class="header-padding" style="background: linear-gradient(135deg, #170a3d 0%, #20134e 50%, #2e1047 100%); padding: 36px 32px 30px 32px; text-align: center; border-bottom: 4px solid #fd2a29;">
                            <div style="display: inline-block; padding: 5px 14px; background-color: rgba(253, 42, 41, 0.18); border: 1px solid rgba(253, 42, 41, 0.45); border-radius: 9999px; margin-bottom: 12px;">
                                <span style="color: #fd2a29; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase;">
                                    Admin Alert &bull; New Reservation Request
                                </span>
                            </div>
                            <h1 class="hero-title" style="color: #ffffff; font-size: 26px; font-weight: 800; margin: 0 0 6px 0; letter-spacing: -0.5px;">
                                Wright Finder <span style="color: #fd2a29;">Motors</span>
                            </h1>
                            <p style="color: #cbd5e1; font-size: 13px; margin: 0; line-height: 1.5;">
                                A new vehicle reservation request was submitted online.
                            </p>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td class="content-padding" style="padding: 32px 32px 28px 32px; background-color: #ffffff;">

                            <!-- Greeting -->
                            <h2 style="font-size: 18px; color: #170a3d; margin: 0 0 10px 0; font-weight: 700;">
                                Hello Admin,
                            </h2>
                            <p style="font-size: 14px; color: #475569; line-height: 1.65; margin: 0 0 22px 0;">
                                A new rental reservation request has been submitted by <strong>{{ $fullName ?: 'a customer' }}</strong>. Please review the details below and manage this reservation in the Admin Portal.
                            </p>

                            <!-- Reservation Details Card -->
                            <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; margin-bottom: 24px; overflow: hidden;">
                                <tr>
                                    <td class="details-padding" style="padding: 20px 22px; border-bottom: 2px solid #fd2a29; background: #ffffff;">
                                        <h3 style="margin: 0; font-size: 15px; font-weight: 800; color: #170a3d; text-transform: uppercase; letter-spacing: 0.8px;">
                                            Reservation Details
                                        </h3>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="details-padding" style="padding: 16px 22px;">
                                        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; width: 38%; vertical-align: top; font-weight: 600;">
                                                    &bull; Reservation ID:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 14px; color: #170a3d; font-weight: 800; font-family: monospace;">
                                                    {{ $confirmationNumber }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Customer Name:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 700;">
                                                    {{ $fullName ?: 'N/A' }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Vehicle:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 14px; color: #0f172a; font-weight: 700;">
                                                    {{ $vehicleDisplay }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Stock ID:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px; color: #fd2a29; font-weight: 800; font-family: monospace;">
                                                    #{{ $stockId }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Pickup:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700;">
                                                    {{ $pickupDate }} {{ $pickupTime ? $pickupTime . ' (EST)' : '' }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Return:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700;">
                                                    {{ $returnDate }} {{ $returnTime ? $returnTime . ' (EST)' : '' }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Total:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 15px; color: #16a34a; font-weight: 800;">
                                                    {{ $estimatedTotal }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Payment Method:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px; color: #0f172a; font-weight: 700;">
                                                    {{ $paymentOption }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600;">
                                                    &bull; Status:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px;">
                                                    <span style="display: inline-block; padding: 3px 10px; background-color: #fef3c7; border: 1px solid #fde68a; border-radius: 9999px; font-size: 11px; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px;">
                                                        {{ $status }}
                                                    </span>
                                                </td>
                                            </tr>
                                            @if(!empty($customerEmail) || !empty($customerPhone))
                                            <tr>
                                                <td class="detail-label" style="padding: 8px 0; font-size: 13px; color: #64748b; vertical-align: top; font-weight: 600; border-top: 1px dashed #e2e8f0;">
                                                    &bull; Customer Contact:
                                                </td>
                                                <td class="detail-value" style="padding: 8px 0; font-size: 13px; color: #0f172a; border-top: 1px dashed #e2e8f0;">
                                                    @if(!empty($customerEmail))
                                                    <a href="mailto:{{ $customerEmail }}" style="color: #fd2a29; font-weight: 700; text-decoration: none;">{{ $customerEmail }}</a>
                                                    @endif
                                                    @if(!empty($customerPhone))
                                                    <span style="color: #94a3b8; margin: 0 4px;">|</span>
                                                    <a href="tel:{{ $customerPhone }}" style="color: #170a3d; font-weight: 700; text-decoration: none;">{{ $customerPhone }}</a>
                                                    @endif
                                                </td>
                                            </tr>
                                            @endif
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Admin Quick Action: Review or Cancel -->
                            <div style="text-align: center; margin-bottom: 18px;">
                                <a href="{{ $adminPortalUrl }}" class="action-btn" style="display: inline-block; background-color: #170a3d; color: #ffffff; font-size: 13px; font-weight: 700; padding: 12px 22px; border-radius: 10px; text-decoration: none; margin: 4px; box-shadow: 0 6px 16px rgba(23, 10, 61, 0.28);">
                                    Open in Admin Dashboard &rarr;
                                </a>
                                <a href="{{ url('/rent/reservations/' . $confirmationNumber . '/cancel?source=admin') }}" class="action-btn" style="display: inline-block; background-color: #fd2a29; color: #ffffff; font-size: 13px; font-weight: 700; padding: 12px 22px; border-radius: 10px; text-decoration: none; margin: 4px; box-shadow: 0 6px 16px rgba(253, 42, 41, 0.28);">
                                    Cancel Reservation
                                </a>
                            </div>
                            <p style="text-align: center; font-size: 12px; color: #64748b; margin: 0 0 24px 0;">
                                Or view all reservations at
                                <a href="{{ url('/admin/rent-reservations') }}" style="color: #fd2a29; font-weight: 700; text-decoration: underline;">
                                    {{ url('/admin/rent-reservations') }}
                                </a>
                            </p>

                            <!-- Signoff -->
                            <p style="font-size: 12px; color: #64748b; line-height: 1.6; margin: 0;">
                                Automated Admin Notification &bull; <strong style="color: #170a3d;">Wright Finder Motors</strong>
                            </p>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #170a3d; padding: 22px 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <p style="margin: 0 0 6px 0; color: #e2e8f0; font-size: 12px; font-weight: 600;">
                                &copy; {{ date('Y') }} Wright Finder Motors. All rights reserved.
                            </p>
                            <p style="margin: 0; color: #94a3b8; font-size: 11px;">
                                Dayton, OH, United States &bull; Phone: +1 937-475-4737 &bull; <a href="{{ $websiteUrl }}" style="color: #fd2a29; text-decoration: none;">wrightfindermotors.com</a>
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>

</html>