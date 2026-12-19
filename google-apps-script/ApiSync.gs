/**
 * Google Apps Script Web App for Wright Finder Motors
 * Compatible with Eshmika/Wright-Finder-Motors Code.gs
 *
 * HOW TO USE / INSTALL:
 * 1. Open your Google Spreadsheet:
 *    https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE
 * 2. In the top menu, go to: Extensions > Apps Script.
 * 3. In the script editor (where your existing Code.gs is located), paste this code:
 *    - EITHER add this to the bottom of your Code.gs
 *    - OR create a new script file (click + > Script, name it "ApiSync.gs") and paste this entire code.
 *    (Note: If you already have a doGet(e) in Code.gs, leave that one and only replace or add doPost(e)).
 * 4. Click "Deploy" (blue button at top right) > "New deployment" (or "Manage deployments" > Edit > New version).
 * 5. Configuration:
 *    - Select type: "Web app"
 *    - Description: "WFM Vehicle Webhook Sync"
 *    - Execute as: "Me" (your Google account)
 *    - Who has access: "Anyone" (CRITICAL: Must be "Anyone" so the website can post data!)
 * 6. Click "Deploy" and Authorize access when prompted.
 * 7. Copy the Web app URL (looks like: https://script.google.com/macros/s/.../exec).
 * 8. In the website Admin panel > Add New Car, paste this URL into the Webhook URL field,
 *    or add it to your .env file as:
 *    GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
 */

/**
 * Handle POST requests from the website Admin Panel (Add New Car)
 */
function doPost(e) {
    try {
        var rawData = e && e.postData ? e.postData.contents : null;
        if (!rawData) {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "error",
                    message: "No post data received in request.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        var data = JSON.parse(rawData);

        // ==========================================
        // FINANCE & EXPENSES API BRIDGE (Calls Code.gs functions)
        // All Expenses, Payment, WFM Business Expenses, Other Expenses
        // ==========================================
        if (data.action === "get_expenses") {
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", data: getExpenses() }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_expense") {
            var resSaveExp = saveExpense(data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resSaveExp }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_expense") {
            var resUpdExp = updateExpense(data.rowNumber, data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resUpdExp }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "delete_expense") {
            var resDelExp = deleteExpense(data.rowNumber);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resDelExp }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_payments") {
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", data: getPayments() }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_payment") {
            var resSavePay = savePayment(data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resSavePay }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_payment") {
            var resUpdPay = updatePayment(data.rowNumber, data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resUpdPay }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "delete_payment") {
            var resDelPay = deletePayment(data.rowNumber);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resDelPay }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_wfm_expenses") {
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", data: getWfmExpenses() }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_wfm_expense") {
            var resSaveWfm = saveWfmExpense(data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resSaveWfm }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_wfm_expense") {
            var resUpdWfm = updateWfmExpense(data.rowNumber, data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resUpdWfm }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "delete_wfm_expense") {
            var resDelWfm = deleteWfmExpense(data.rowNumber);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resDelWfm }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_other_expenses") {
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", data: getOtherExpenses() }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_other_expense") {
            var resSaveOth = saveOtherExpense(data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resSaveOth }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_other_expense") {
            var resUpdOth = updateOtherExpense(data.rowNumber, data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resUpdOth }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "delete_other_expense") {
            var resDelOth = deleteOtherExpense(data.rowNumber);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resDelOth }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // ==========================================
        // INBOX CHAT / CLIENT DOCUMENT REQUESTS API BRIDGE
        // ==========================================
        if (data.action === "get_document_requests") {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    data: getDocumentRequests(),
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_vehicles") {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    data: getVehicles(),
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "send_document_request") {
            var resDocReq = sendClientDocumentRequestEmail(
                data.email || "",
                data.subject || "",
                data.message || "",
                data.adminFiles || [],
                data.carId || "",
                data.skipEmail === true,
            );
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resDocReq }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_car_list") {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    data: getCarListItems(),
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_car_list_item") {
            saveCarListItem(data.itemData || data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success" }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_car_list_item") {
            updateCarListItem(data.rowNumber, data.itemData || data);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success" }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "delete_car_list_item") {
            deleteCarListItem(data.rowNumber);
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success" }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "get_agreement_data") {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    data: getAgreementData(
                        data.carId || "",
                        data.ignoreSignedCheck === true,
                    ),
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "update_agreement_status") {
            var resAgStatus = updateAgreementStatus(
                data.carId || "",
                data.status || "Sent",
            );
            return ContentService.createTextOutput(
                JSON.stringify({ status: "success", result: resAgStatus }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "save_installment_terms") {
            var resTerms = saveInstallmentDetails(
                data.carId || "",
                data.frequency || "",
                data.endDate || "",
            );
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: resTerms && resTerms.success ? "success" : "error",
                    message:
                        resTerms && resTerms.message
                            ? resTerms.message
                            : "Failed to save installment terms.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "submit_signed_agreement") {
            var resSign = submitSignedAgreement(
                data.carId || "",
                data.signatureData || data,
            );
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: resSign && resSign.success ? "success" : "error",
                    message:
                        resSign && resSign.message
                            ? resSign.message
                            : "Failed to submit agreement.",
                    result: resSign,
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }
        if (data.action === "upload_client_document") {
            var resUpload = uploadClientDocument(
                data.requestId || "",
                data.filesData || [],
            );
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: resUpload && resUpload.success ? "success" : "error",
                    message: resUpload && resUpload.message ? resUpload.message : "Upload failed.",
                    result: resUpload,
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Target Google Drive Folder ID
        var FOLDER_ID = "1EUPGHZPwovNhVOsIc-AEEJqUinAqEZKK";
        var folder;
        try {
            folder = DriveApp.getFolderById(FOLDER_ID);
        } catch (fErr) {
            folder = null;
        }

        // Helper to upload Base64 images to Google Drive
        function uploadBase64Image(fileObj, defaultPrefix) {
            if (!fileObj) return "";
            var b64 = fileObj.base64 || fileObj.data;
            if (!b64) return "";

            try {
                var contentType =
                    fileObj.type || fileObj.mimeType || "image/webp";
                var ext =
                    contentType.indexOf("webp") !== -1
                        ? ".webp"
                        : contentType.indexOf("png") !== -1
                          ? ".png"
                          : ".jpg";
                var fileName =
                    fileObj.name ||
                    defaultPrefix + "_" + new Date().getTime() + ext;
                var decodedData = Utilities.base64Decode(b64);
                var blob = Utilities.newBlob(
                    decodedData,
                    contentType,
                    fileName,
                );

                var file = null;
                // Method 1: Create directly in target folder
                if (folder && folder.createFile) {
                    try {
                        file = folder.createFile(blob);
                    } catch (createInFolderErr) {
                        file = null;
                    }
                }

                // Method 2: Fallback to DriveApp root and move to folder
                if (!file) {
                    file = DriveApp.createFile(blob);
                    if (folder) {
                        try {
                            file.moveTo(folder);
                        } catch (moveErr) {
                            // Leave in Drive if moveTo fails
                        }
                    }
                }

                // Try to make file viewable via link (ignore if account permissions restrict it)
                try {
                    file.setSharing(
                        DriveApp.Access.ANYONE_WITH_LINK,
                        DriveApp.Permission.VIEW,
                    );
                } catch (shareErr) {
                    // Non-fatal if domain/workspace restricts public links
                }

                var fileId = file.getId();
                return (
                    "https://drive.google.com/file/d/" +
                    fileId +
                    "/view?usp=drivesdk"
                );
            } catch (err) {
                console.error(
                    "Upload failed for " +
                        defaultPrefix +
                        ": " +
                        err.toString(),
                );
                return "";
            }
        }

        // 1. Process Main Image
        var mainImageUrl = "";
        if (data.mainImage && (data.mainImage.base64 || data.mainImage.data)) {
            mainImageUrl = uploadBase64Image(data.mainImage, "main");
        } else if (
            data.mainImages &&
            Array.isArray(data.mainImages) &&
            data.mainImages.length > 0
        ) {
            var firstMain = data.mainImages[0];
            mainImageUrl = uploadBase64Image(firstMain, "main");
        } else if (typeof data.mainImageUrl === "string" && data.mainImageUrl) {
            mainImageUrl = data.mainImageUrl;
        }

        // 2. Process Sub Images
        var subImageUrls = [];
        if (data.subImages && Array.isArray(data.subImages)) {
            for (var i = 0; i < data.subImages.length; i++) {
                var sub = data.subImages[i];
                if (sub && (sub.base64 || sub.data)) {
                    var uploaded = uploadBase64Image(sub, "sub_" + (i + 1));
                    if (uploaded) subImageUrls.push(uploaded);
                } else if (typeof sub === "string" && sub) {
                    subImageUrls.push(sub);
                }
            }
        } else if (typeof data.subImageUrls === "string" && data.subImageUrls) {
            subImageUrls.push(data.subImageUrls);
        }
        var subImagesJoined = subImageUrls.join(", ");

        // 3. Target Google Sheet: "Vehicle details" or "Reservation" tab
        var SPREADSHEET_ID = "16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE";
        var ss;
        try {
            ss = SpreadsheetApp.getActiveSpreadsheet();
            if (!ss) ss = SpreadsheetApp.openById(SPREADSHEET_ID);
        } catch (ssErr) {
            ss = SpreadsheetApp.openById(SPREADSHEET_ID);
        }

        // Action: ADD ESTIMATE (Save to "Estimate" tab)
        if (data.action === "addEstimate") {
            var estSheet = ss.getSheetByName("Estimate");
            if (!estSheet) {
                estSheet = ss.insertSheet("Estimate");
            }

            var estHeaders = [
                "Estimate Request ID",
                "Timestamp",
                "Year",
                "Make",
                "Model",
                "Mileage",
                "Services Needed",
                "Additional Details",
                "Service Location",
                "Full Name",
                "Email",
                "Phone",
                "Status",
            ];

            if (estSheet.getLastRow() === 0) {
                estSheet.appendRow(estHeaders);
            }

            estSheet.appendRow([
                data.estimateRequestId || "",
                data.timestamp || new Date().toISOString(),
                data.year || "",
                data.make || "",
                data.model || "",
                data.mileage || "",
                data.servicesNeeded || "",
                data.additionalDetails || "",
                data.serviceLocation || "",
                data.fullName || "",
                data.email || "",
                data.phone || "",
                data.status || "New",
            ]);

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Estimate saved to Google Sheet.",
                    estimateRequestId: data.estimateRequestId || "",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: SAVE ESTIMATE BUILD OR UPDATE ESTIMATE STATUS
        if (
            data.action === "saveEstimateBuild" ||
            data.action === "updateEstimateStatus"
        ) {
            var estSheet = ss.getSheetByName("Estimate");
            if (!estSheet) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Estimate sheet not found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var lastRow = estSheet.getLastRow();
            var lastCol = estSheet.getLastColumn();
            if (lastRow < 2) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "No estimate rows found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var headers = estSheet
                .getRange(1, 1, 1, lastCol)
                .getValues()[0]
                .map(function (h) {
                    return h.toString().trim();
                });

            function ensureCol(colName) {
                for (var i = 0; i < headers.length; i++) {
                    if (headers[i].toLowerCase() === colName.toLowerCase()) {
                        return i + 1;
                    }
                }
                var newCol = headers.length + 1;
                estSheet.getRange(1, newCol).setValue(colName);
                headers.push(colName);
                return newCol;
            }

            var idCol = ensureCol("Estimate Request ID");
            var targetId = (data.estimateRequestId || "")
                .toString()
                .trim()
                .toLowerCase();
            var idVals = estSheet
                .getRange(2, idCol, lastRow - 1, 1)
                .getValues();
            var foundRow = -1;
            for (var r = 0; r < idVals.length; r++) {
                if (
                    idVals[r][0] &&
                    idVals[r][0].toString().trim().toLowerCase() === targetId
                ) {
                    foundRow = r + 2;
                    break;
                }
            }

            if (foundRow === -1) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Estimate Request ID not found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            if (data.action === "updateEstimateStatus") {
                var statusCol = ensureCol("Status");
                estSheet
                    .getRange(foundRow, statusCol)
                    .setValue(data.status || "New");
            } else if (data.action === "saveEstimateBuild") {
                var buildCol = ensureCol("Build Estimate");
                var totalCol = ensureCol("Estimated Total");
                var noteCol = ensureCol("Estimate Note");
                estSheet
                    .getRange(foundRow, buildCol)
                    .setValue(data.buildEstimate || "[]");
                estSheet
                    .getRange(foundRow, totalCol)
                    .setValue(data.estimatedTotal || 0);
                estSheet
                    .getRange(foundRow, noteCol)
                    .setValue(data.estimateNote || "");
            }

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Estimate updated in Google Sheet.",
                    estimateRequestId: data.estimateRequestId || "",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: ADD TECHNICIAN (Upload photo to Drive + Save to "Technician" tab)
        if (data.action === "addTechnician") {
            var techSheet = ss.getSheetByName("Technician");
            if (!techSheet) {
                techSheet = ss.insertSheet("Technician");
            }

            var techHeaders = [
                "Technician ID",
                "Photo",
                "Name",
                "Phone",
                "Email",
                "Schedule Hours",
                "Working Days",
                "Status",
                "Timestamp",
            ];

            if (techSheet.getLastRow() === 0) {
                techSheet.appendRow(techHeaders);
            }

            var photoUrl = "";
            if (data.imageBase64) {
                try {
                    var folderName = "WFM_Technicians";
                    var folders = DriveApp.getFoldersByName(folderName);
                    var folder = folders.hasNext()
                        ? folders.next()
                        : DriveApp.createFolder(folderName);
                    var decoded = Utilities.base64Decode(data.imageBase64);
                    var blob = Utilities.newBlob(
                        decoded,
                        data.imageMimeType || "image/jpeg",
                        data.imageName ||
                            (data.technicianId || "tech") + ".jpg",
                    );
                    var file = folder.createFile(blob);
                    file.setSharing(
                        DriveApp.Access.ANYONE_WITH_LINK,
                        DriveApp.Permission.VIEW,
                    );
                    photoUrl = "https://drive.google.com/uc?id=" + file.getId();
                } catch (imgErr) {
                    photoUrl = "";
                }
            }

            techSheet.appendRow([
                data.technicianId || "",
                photoUrl,
                data.name || "",
                data.phone || "",
                data.email || "",
                data.scheduleHours || "",
                data.workingDays || "",
                data.status || "Active",
                data.timestamp || new Date().toISOString(),
            ]);

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Technician saved.",
                    technicianId: data.technicianId || "",
                    photoUrl: photoUrl,
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: UPDATE TECHNICIAN DETAILS OR SCHEDULE
        if (
            data.action === "updateTechnicianDetails" ||
            data.action === "updateTechnicianSchedule"
        ) {
            var techSheet = ss.getSheetByName("Technician");
            if (!techSheet || techSheet.getLastRow() < 2) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Technician sheet not found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var tLastRow = techSheet.getLastRow();
            var tLastCol = techSheet.getLastColumn();
            var tHeaders = techSheet
                .getRange(1, 1, 1, tLastCol)
                .getValues()[0]
                .map(function (h) {
                    return h.toString().trim();
                });

            function ensureTechCol(colName) {
                for (var i = 0; i < tHeaders.length; i++) {
                    if (tHeaders[i].toLowerCase() === colName.toLowerCase()) {
                        return i + 1;
                    }
                }
                var newCol = tHeaders.length + 1;
                techSheet.getRange(1, newCol).setValue(colName);
                tHeaders.push(colName);
                return newCol;
            }

            var tIdCol = ensureTechCol("Technician ID");
            var tTargetId = (data.technicianId || "")
                .toString()
                .trim()
                .toLowerCase();
            var tIdVals = techSheet
                .getRange(2, tIdCol, tLastRow - 1, 1)
                .getValues();
            var tFoundRow = -1;
            for (var tr = 0; tr < tIdVals.length; tr++) {
                if (
                    tIdVals[tr][0] &&
                    tIdVals[tr][0].toString().trim().toLowerCase() === tTargetId
                ) {
                    tFoundRow = tr + 2;
                    break;
                }
            }

            if (tFoundRow === -1) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Technician ID not found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            if (data.action === "updateTechnicianDetails") {
                if (data.imageBase64) {
                    try {
                        var folders =
                            DriveApp.getFoldersByName("WFM_Technicians");
                        var folder = folders.hasNext()
                            ? folders.next()
                            : DriveApp.createFolder("WFM_Technicians");
                        var decoded = Utilities.base64Decode(data.imageBase64);
                        var blob = Utilities.newBlob(
                            decoded,
                            data.imageMimeType || "image/webp",
                            data.imageName ||
                                (data.technicianId || "tech") + ".webp",
                        );
                        var file = folder.createFile(blob);
                        file.setSharing(
                            DriveApp.Access.ANYONE_WITH_LINK,
                            DriveApp.Permission.VIEW,
                        );
                        techSheet
                            .getRange(tFoundRow, ensureTechCol("Photo"))
                            .setValue(
                                "https://drive.google.com/uc?id=" +
                                    file.getId(),
                            );
                    } catch (e) {}
                }
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Name"))
                    .setValue(data.name || "");
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Phone"))
                    .setValue(data.phone || "");
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Email"))
                    .setValue(data.email || "");
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Status"))
                    .setValue(data.status || "Active");
            } else if (data.action === "updateTechnicianSchedule") {
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Schedule Hours"))
                    .setValue(data.scheduleHours || "");
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Appointment Duration"))
                    .setValue(data.appointmentDuration || "");
                techSheet
                    .getRange(tFoundRow, ensureTechCol("Break Time"))
                    .setValue(data.breakTime || "");
            }

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Technician updated.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: ADD TECHNICIAN BLOCK TIME
        if (data.action === "addTechnicianBlockTime") {
            var btSheet = ss.getSheetByName("Technician Block Time");
            if (!btSheet) {
                btSheet = ss.insertSheet("Technician Block Time");
            }
            if (btSheet.getLastRow() === 0) {
                btSheet.appendRow([
                    "Technician ID",
                    "Technician Name",
                    "Block Date",
                    "From Time",
                    "To Time",
                    "Reason",
                    "Timestamp",
                ]);
            }
            btSheet.appendRow([
                data.technicianId || "",
                data.technicianName || "",
                data.blockDate || "",
                data.fromTime || "",
                data.toTime || "",
                data.reason || "",
                data.timestamp || new Date().toISOString(),
            ]);
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Block time saved.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: ADD TECHNICIAN SET DAYS OFF / HOLIDAY
        if (data.action === "addTechnicianDaysOff") {
            var doSheet = ss.getSheetByName("Technician Set Days Off/ Holiday");
            if (!doSheet) {
                doSheet = ss.insertSheet("Technician Set Days Off/ Holiday");
            }
            if (doSheet.getLastRow() === 0) {
                doSheet.appendRow([
                    "Technician ID",
                    "Technician Name",
                    "Type",
                    "Start Date",
                    "End Date",
                    "Holiday Name",
                    "Timestamp",
                ]);
            }
            doSheet.appendRow([
                data.technicianId || "",
                data.technicianName || "",
                data.type || "",
                data.startDate || "",
                data.endDate || "",
                data.holidayName || "",
                data.timestamp || new Date().toISOString(),
            ]);
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Days off / holiday saved.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: UPDATE TECHNICIAN STATUS (Active / Deactivated)
        if (data.action === "updateTechnicianStatus") {
            var stSheet = ss.getSheetByName("Technician");
            if (stSheet && stSheet.getLastRow() >= 2) {
                var stLastRow = stSheet.getLastRow();
                var stHeaders = stSheet
                    .getRange(1, 1, 1, stSheet.getLastColumn())
                    .getValues()[0]
                    .map(function (h) {
                        return h.toString().trim().toLowerCase();
                    });
                var stIdCol = stHeaders.indexOf("technician id") + 1;
                var stCol = stHeaders.indexOf("status") + 1;
                if (stIdCol > 0 && stCol > 0) {
                    var stTarget = (data.technicianId || "")
                        .toString()
                        .trim()
                        .toLowerCase();
                    var stVals = stSheet
                        .getRange(2, stIdCol, stLastRow - 1, 1)
                        .getValues();
                    for (var sr = 0; sr < stVals.length; sr++) {
                        if (
                            stVals[sr][0] &&
                            stVals[sr][0].toString().trim().toLowerCase() ===
                                stTarget
                        ) {
                            stSheet
                                .getRange(sr + 2, stCol)
                                .setValue(data.status || "Active");
                            break;
                        }
                    }
                }
            }
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Technician status updated.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: DELETE TECHNICIAN PERMANENTLY ACROSS ALL 3 TABS
        if (data.action === "deleteTechnicianPermanently") {
            var delTarget = (data.technicianId || "")
                .toString()
                .trim()
                .toLowerCase();
            var tabNames = [
                "Technician",
                "Technician Set Days Off/ Holiday",
                "Technician Block Time",
            ];
            for (var ti = 0; ti < tabNames.length; ti++) {
                var tSheet = ss.getSheetByName(tabNames[ti]);
                if (!tSheet || tSheet.getLastRow() < 2) continue;
                var hRow = tSheet
                    .getRange(1, 1, 1, tSheet.getLastColumn())
                    .getValues()[0]
                    .map(function (h) {
                        return h.toString().trim().toLowerCase();
                    });
                var idColIdx = hRow.indexOf("technician id") + 1;
                if (idColIdx <= 0) continue;
                var vals = tSheet
                    .getRange(2, idColIdx, tSheet.getLastRow() - 1, 1)
                    .getValues();
                for (var ri = vals.length - 1; ri >= 0; ri--) {
                    if (
                        vals[ri][0] &&
                        vals[ri][0].toString().trim().toLowerCase() ===
                            delTarget
                    ) {
                        tSheet.deleteRow(ri + 2);
                    }
                }
            }
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Technician permanently deleted.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: ADD APPOINTMENT (Save to "Appointment" tab)
        if (data.action === "addAppointment") {
            var aptSheet = ss.getSheetByName("Appointment");
            if (!aptSheet) {
                aptSheet = ss.insertSheet("Appointment");
            }
            if (aptSheet.getLastRow() === 0) {
                aptSheet.appendRow([
                    "Appointment ID",
                    "Timestamp",
                    "Year",
                    "Make",
                    "Model",
                    "Mileage",
                    "Appointment Date",
                    "Appointment Time",
                    "Full Name",
                    "Phone",
                    "Email",
                    "Service Location",
                    "Services",
                    "Subtotal",
                    "Coupon Code",
                    "Discount",
                    "Tax (7.25%)",
                    "Estimated Total",
                    "Status",
                    "Technician ID",
                    "Payment Status",
                ]);
            }
            aptSheet.appendRow([
                data.appointmentId || "",
                data.timestamp || new Date().toISOString(),
                data.year || "",
                data.make || "",
                data.model || "",
                data.mileage || "",
                data.appointmentDate || "",
                data.appointmentTime || "",
                data.fullName || "",
                data.phone || "",
                data.email || "",
                data.serviceLocation || "",
                data.services || "",
                data.subtotal || 0,
                data.couponCode || "",
                data.discount || 0,
                data.tax || 0,
                data.estimatedTotal || 0,
                data.status || "Pending",
                data.technicianId || "",
                data.paymentStatus || "Unpaid",
            ]);

            // Also save selected services into many-to-many join table: "Appointment Services"
            if (Array.isArray(data.lineItems) && data.lineItems.length > 0) {
                var newAptId = (data.appointmentId || "").toString().trim();
                var joinSheetAdd = ss.getSheetByName("Appointment Services");
                if (!joinSheetAdd) {
                    joinSheetAdd = ss.insertSheet("Appointment Services");
                }
                if (joinSheetAdd.getLastRow() === 0) {
                    joinSheetAdd.appendRow([
                        "Appointment Service ID",
                        "Appointment ID",
                        "Service ID",
                        "Service Name",
                        "Description",
                        "Category",
                        "Qty",
                        "Price",
                        "Total",
                    ]);
                }
                for (var ali = 0; ali < data.lineItems.length; ali++) {
                    var aItem = data.lineItems[ali];
                    var aQty = Number(aItem.qty || 1);
                    var aPrice = Number(aItem.price || 0);
                    var aTotal = Number(
                        aItem.total !== undefined ? aItem.total : aQty * aPrice,
                    );
                    joinSheetAdd.appendRow([
                        aItem.id ||
                            "AS-" +
                                newAptId +
                                "-" +
                                (ali + 1) +
                                "-" +
                                new Date().getTime(),
                        newAptId,
                        aItem.serviceId || "",
                        aItem.serviceName || "",
                        aItem.description || "",
                        aItem.category || "Other",
                        aQty,
                        aPrice,
                        aTotal,
                    ]);
                }
            }

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Appointment saved.",
                    appointmentId: data.appointmentId || "",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: UPDATE APPOINTMENT OR STATUS OR RESCHEDULE
        if (
            data.action === "updateAppointment" ||
            data.action === "updateAppointmentStatus" ||
            data.action === "rescheduleAppointment"
        ) {
            var aptSheet = ss.getSheetByName("Appointment");
            if (aptSheet && aptSheet.getLastRow() >= 2) {
                var aLastRow = aptSheet.getLastRow();
                var aHeaders = aptSheet
                    .getRange(1, 1, 1, aptSheet.getLastColumn())
                    .getValues()[0]
                    .map(function (h) {
                        return h.toString().trim().toLowerCase();
                    });
                var aIdCol = aHeaders.indexOf("appointment id") + 1;
                if (aIdCol > 0) {
                    var aTarget = (data.appointmentId || "")
                        .toString()
                        .trim()
                        .toLowerCase();
                    var aVals = aptSheet
                        .getRange(2, aIdCol, aLastRow - 1, 1)
                        .getValues();
                    for (var ar = 0; ar < aVals.length; ar++) {
                        if (
                            aVals[ar][0] &&
                            aVals[ar][0].toString().trim().toLowerCase() ===
                                aTarget
                        ) {
                            var rowNum = ar + 2;
                            if (data.action === "updateAppointmentStatus") {
                                var stCol = aHeaders.indexOf("status") + 1;
                                if (stCol > 0)
                                    aptSheet
                                        .getRange(rowNum, stCol)
                                        .setValue(data.status || "Cancelled");
                            } else if (
                                data.action === "rescheduleAppointment"
                            ) {
                                var rDtCol =
                                    aHeaders.indexOf("appointment date") + 1;
                                var rTmCol =
                                    aHeaders.indexOf("appointment time") + 1;
                                var rTechCol =
                                    aHeaders.indexOf("technician id") + 1;
                                var rStCol = aHeaders.indexOf("status") + 1;
                                if (rDtCol > 0 && data.appointmentDate)
                                    aptSheet
                                        .getRange(rowNum, rDtCol)
                                        .setValue(data.appointmentDate);
                                if (rTmCol > 0 && data.appointmentTime)
                                    aptSheet
                                        .getRange(rowNum, rTmCol)
                                        .setValue(data.appointmentTime);
                                if (
                                    rTechCol > 0 &&
                                    data.technicianId !== undefined
                                )
                                    aptSheet
                                        .getRange(rowNum, rTechCol)
                                        .setValue(data.technicianId || "");
                                if (rStCol > 0)
                                    aptSheet
                                        .getRange(rowNum, rStCol)
                                        .setValue(data.status || "Rescheduled");
                            } else {
                                var dtCol =
                                    aHeaders.indexOf("appointment date") + 1;
                                var tmCol =
                                    aHeaders.indexOf("appointment time") + 1;
                                var locCol =
                                    aHeaders.indexOf("service location") + 1;
                                var srvCol = aHeaders.indexOf("services") + 1;
                                if (dtCol > 0 && data.appointmentDate)
                                    aptSheet
                                        .getRange(rowNum, dtCol)
                                        .setValue(data.appointmentDate);
                                if (tmCol > 0 && data.appointmentTime)
                                    aptSheet
                                        .getRange(rowNum, tmCol)
                                        .setValue(data.appointmentTime);
                                if (locCol > 0 && data.serviceLocation)
                                    aptSheet
                                        .getRange(rowNum, locCol)
                                        .setValue(data.serviceLocation);
                                if (srvCol > 0 && data.services)
                                    aptSheet
                                        .getRange(rowNum, srvCol)
                                        .setValue(data.services);
                                var uTechCol =
                                    aHeaders.indexOf("technician id") + 1;
                                if (
                                    uTechCol > 0 &&
                                    data.technicianId !== undefined
                                )
                                    aptSheet
                                        .getRange(rowNum, uTechCol)
                                        .setValue(data.technicianId || "");
                                var uSubCol = aHeaders.indexOf("subtotal") + 1;
                                if (
                                    uSubCol > 0 &&
                                    data.subtotal !== undefined &&
                                    data.subtotal !== null
                                )
                                    aptSheet
                                        .getRange(rowNum, uSubCol)
                                        .setValue(data.subtotal);
                                var uDiscCol = aHeaders.indexOf("discount") + 1;
                                if (
                                    uDiscCol > 0 &&
                                    data.discount !== undefined &&
                                    data.discount !== null
                                )
                                    aptSheet
                                        .getRange(rowNum, uDiscCol)
                                        .setValue(data.discount);
                                var uTaxCol =
                                    aHeaders.indexOf("tax (7.25%)") + 1;
                                if (uTaxCol === 0)
                                    uTaxCol = aHeaders.indexOf("tax") + 1;
                                if (
                                    uTaxCol > 0 &&
                                    data.tax !== undefined &&
                                    data.tax !== null
                                )
                                    aptSheet
                                        .getRange(rowNum, uTaxCol)
                                        .setValue(data.tax);
                                var uTotCol =
                                    aHeaders.indexOf("estimated total") + 1;
                                if (
                                    uTotCol > 0 &&
                                    data.estimatedTotal !== undefined &&
                                    data.estimatedTotal !== null
                                )
                                    aptSheet
                                        .getRange(rowNum, uTotCol)
                                        .setValue(data.estimatedTotal);
                            }
                            break;
                        }
                    }
                }
            }
            if (
                data.action === "updateAppointment" &&
                Array.isArray(data.lineItems) &&
                data.lineItems.length > 0 &&
                data.appointmentId
            ) {
                var uAptId = data.appointmentId.toString().trim();
                var uJoinSheet = ss.getSheetByName("Appointment Services");
                if (!uJoinSheet) {
                    uJoinSheet = ss.insertSheet("Appointment Services");
                }
                if (uJoinSheet.getLastRow() === 0) {
                    uJoinSheet.appendRow([
                        "Appointment Service ID",
                        "Appointment ID",
                        "Service ID",
                        "Service Name",
                        "Description",
                        "Category",
                        "Qty",
                        "Price",
                        "Total",
                    ]);
                }
                var ujLastRow = uJoinSheet.getLastRow();
                if (ujLastRow >= 2) {
                    var ujVals = uJoinSheet
                        .getRange(2, 2, ujLastRow - 1, 1)
                        .getValues();
                    for (var ujr = ujVals.length - 1; ujr >= 0; ujr--) {
                        if (
                            ujVals[ujr][0] &&
                            ujVals[ujr][0].toString().trim().toLowerCase() ===
                                uAptId.toLowerCase()
                        ) {
                            uJoinSheet.deleteRow(ujr + 2);
                        }
                    }
                }
                for (var uli = 0; uli < data.lineItems.length; uli++) {
                    var uItem = data.lineItems[uli];
                    var uQty = Number(uItem.qty || 1);
                    var uPrice = Number(uItem.price || 0);
                    var uTotal = Number(
                        uItem.total !== undefined ? uItem.total : uQty * uPrice,
                    );
                    uJoinSheet.appendRow([
                        uItem.id ||
                            "AS-" +
                                uAptId +
                                "-" +
                                (uli + 1) +
                                "-" +
                                new Date().getTime(),
                        uAptId,
                        uItem.serviceId || "",
                        uItem.serviceName || "",
                        uItem.description || "",
                        uItem.category || "General",
                        uQty,
                        uPrice,
                        uTotal,
                    ]);
                }
            }
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Appointment updated.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: SAVE APPOINTMENT DETAILS & CHECKOUT (Appointment tab + Appointment Services join table)
        if (data.action === "saveAppointmentDetails") {
            var aptSheet = ss.getSheetByName("Appointment");
            var targetAptId = (data.appointmentId || "").toString().trim();
            if (aptSheet && aptSheet.getLastRow() >= 2 && targetAptId) {
                var aLastCol = aptSheet.getLastColumn();
                var aHeadersRaw = aptSheet
                    .getRange(1, 1, 1, aLastCol)
                    .getValues()[0];
                var aHeaders = aHeadersRaw.map(function (h) {
                    return h.toString().trim().toLowerCase();
                });

                var ensureAptCol = function (headerName) {
                    var idx = aHeaders.indexOf(headerName.toLowerCase());
                    if (idx !== -1) return idx + 1;
                    aLastCol++;
                    aptSheet.getRange(1, aLastCol).setValue(headerName);
                    aHeaders.push(headerName.toLowerCase());
                    return aLastCol;
                };

                var aIdCol = aHeaders.indexOf("appointment id") + 1;
                if (aIdCol > 0) {
                    var aLastRow = aptSheet.getLastRow();
                    var aVals = aptSheet
                        .getRange(2, aIdCol, aLastRow - 1, 1)
                        .getValues();
                    for (var ar = 0; ar < aVals.length; ar++) {
                        if (
                            aVals[ar][0] &&
                            aVals[ar][0].toString().trim().toLowerCase() ===
                                targetAptId.toLowerCase()
                        ) {
                            var rowNum = ar + 2;
                            if (data.status !== undefined)
                                aptSheet
                                    .getRange(rowNum, ensureAptCol("Status"))
                                    .setValue(data.status);
                            if (data.paymentStatus !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Payment Status"),
                                    )
                                    .setValue(data.paymentStatus);
                            if (data.services !== undefined)
                                aptSheet
                                    .getRange(rowNum, ensureAptCol("Services"))
                                    .setValue(data.services);
                            if (data.subtotal !== undefined)
                                aptSheet
                                    .getRange(rowNum, ensureAptCol("Subtotal"))
                                    .setValue(data.subtotal);
                            if (data.couponCode !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Coupon Code"),
                                    )
                                    .setValue(data.couponCode);
                            if (data.discount !== undefined)
                                aptSheet
                                    .getRange(rowNum, ensureAptCol("Discount"))
                                    .setValue(data.discount);
                            if (data.tax !== undefined) {
                                var taxIdx = aHeaders.indexOf("tax (7.25%)");
                                if (taxIdx === -1)
                                    taxIdx = aHeaders.indexOf("tax");
                                var taxCol =
                                    taxIdx !== -1
                                        ? taxIdx + 1
                                        : ensureAptCol("Tax (7.25%)");
                                aptSheet
                                    .getRange(rowNum, taxCol)
                                    .setValue(data.tax);
                            }
                            if (data.estimatedTotal !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Estimated Total"),
                                    )
                                    .setValue(data.estimatedTotal);
                            if (data.serviceNote !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Service Note"),
                                    )
                                    .setValue(data.serviceNote);
                            if (data.amountPaid !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Amount Paid"),
                                    )
                                    .setValue(data.amountPaid);
                            if (data.lastPaymentDate !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Last Payment Date"),
                                    )
                                    .setValue(data.lastPaymentDate);
                            if (data.lastPaymentMethod !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Last Payment Method"),
                                    )
                                    .setValue(data.lastPaymentMethod);
                            if (data.transactionId !== undefined)
                                aptSheet
                                    .getRange(
                                        rowNum,
                                        ensureAptCol("Transaction ID"),
                                    )
                                    .setValue(data.transactionId);
                            break;
                        }
                    }
                }
            }

            // Sync many-to-many join table: "Appointment Services"
            if (Array.isArray(data.lineItems) && targetAptId) {
                var joinSheet = ss.getSheetByName("Appointment Services");
                if (!joinSheet) {
                    joinSheet = ss.insertSheet("Appointment Services");
                }
                if (joinSheet.getLastRow() === 0) {
                    joinSheet.appendRow([
                        "Appointment Service ID",
                        "Appointment ID",
                        "Service ID",
                        "Service Name",
                        "Description",
                        "Category",
                        "Qty",
                        "Price",
                        "Total",
                    ]);
                }
                // Remove existing rows for this Appointment ID (bottom-up)
                var jLastRow = joinSheet.getLastRow();
                if (jLastRow >= 2) {
                    var jVals = joinSheet
                        .getRange(2, 2, jLastRow - 1, 1)
                        .getValues();
                    for (var jr = jVals.length - 1; jr >= 0; jr--) {
                        if (
                            jVals[jr][0] &&
                            jVals[jr][0].toString().trim().toLowerCase() ===
                                targetAptId.toLowerCase()
                        ) {
                            joinSheet.deleteRow(jr + 2);
                        }
                    }
                }
                // Append updated line items
                for (var li = 0; li < data.lineItems.length; li++) {
                    var item = data.lineItems[li];
                    var qty = Number(item.qty || 1);
                    var price = Number(item.price || 0);
                    var total = Number(
                        item.total !== undefined ? item.total : qty * price,
                    );
                    joinSheet.appendRow([
                        item.id ||
                            "AS-" +
                                targetAptId +
                                "-" +
                                (li + 1) +
                                "-" +
                                new Date().getTime(),
                        targetAptId,
                        item.serviceId || "",
                        item.serviceName || "",
                        item.description || "",
                        item.category || "Other",
                        qty,
                        price,
                        total,
                    ]);
                }
            }

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message: "Appointment details and services saved.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: RESERVE (Save to "Reservation" tab)
        if (data.action === "reserve") {
            var resSheet = ss.getSheetByName("Reservation");
            if (!resSheet) {
                resSheet = ss.insertSheet("Reservation");
            }

            var resHeaders = [
                "Confirmation Number",
                "Timestamp",
                "Car ID",
                "Car Title",
                "Rental Rate",
                "Discount",
                "Coupon Code",
                "Coupon Discount",
                "Estimated Total",
                "First Name",
                "Last Name",
                "Email",
                "Mobile Phone",
                "Age",
                "Residency",
                "Pickup Location",
                "Pickup Date",
                "Pickup Time (EST)",
                "Return Location",
                "Return Date",
                "Return Time (EST)",
                "Payment Option",
                "Payment Status",
                "Reservation Status",
                "Special Notes",
            ];

            if (resSheet.getLastRow() === 0) {
                resSheet.appendRow(resHeaders);
                // Style header row
                var headerRange = resSheet.getRange(1, 1, 1, resHeaders.length);
                headerRange.setBackground("#170a3d");
                headerRange.setFontColor("#ffffff");
                headerRange.setFontWeight("bold");
            } else {
                // Ensure dynamic columns exist: Estimated Total, Coupon Code, Coupon Discount, Reservation Status
                var existingHeaderRange = resSheet.getRange(
                    1,
                    1,
                    1,
                    resSheet.getLastColumn(),
                );
                var currentHeaders = existingHeaderRange
                    .getValues()[0]
                    .map(function (h) {
                        return h ? h.toString().trim() : "";
                    });

                function ensureColumn(colName, afterColName) {
                    var exists = currentHeaders.some(function (h) {
                        return h.toLowerCase() === colName.toLowerCase();
                    });
                    if (!exists) {
                        var insertIdx = -1;
                        if (afterColName) {
                            insertIdx = currentHeaders.findIndex(function (h) {
                                return (
                                    h.toLowerCase() ===
                                    afterColName.toLowerCase()
                                );
                            });
                        }
                        if (insertIdx !== -1) {
                            resSheet.insertColumnAfter(insertIdx + 1);
                            var cell = resSheet.getRange(1, insertIdx + 2);
                            cell.setValue(colName);
                            cell.setBackground("#170a3d");
                            cell.setFontColor("#ffffff");
                            cell.setFontWeight("bold");
                            // refresh current headers array
                            currentHeaders.splice(insertIdx + 1, 0, colName);
                        } else {
                            var newCol = resSheet.getLastColumn() + 1;
                            var cell = resSheet.getRange(1, newCol);
                            cell.setValue(colName);
                            cell.setBackground("#170a3d");
                            cell.setFontColor("#ffffff");
                            cell.setFontWeight("bold");
                            currentHeaders.push(colName);
                        }
                    }
                }

                ensureColumn("Estimated Total", "Discount");
                ensureColumn("Coupon Code", "Discount");
                ensureColumn("Coupon Discount", "Coupon Code");
                ensureColumn("Reservation Status", "Payment Status");
            }

            // Deduplication check: verify confirmation number does not already exist
            var confirmationCode = (data.confirmationNumber || "")
                .toString()
                .trim()
                .toUpperCase();
            var totalResRows = resSheet.getLastRow();
            if (confirmationCode && totalResRows > 1) {
                var existingCodes = resSheet
                    .getRange(2, 1, totalResRows - 1, 1)
                    .getValues();
                for (var r = 0; r < existingCodes.length; r++) {
                    if (
                        existingCodes[r][0] &&
                        existingCodes[r][0].toString().trim().toUpperCase() ===
                            confirmationCode
                    ) {
                        return ContentService.createTextOutput(
                            JSON.stringify({
                                status: "success",
                                message:
                                    "Reservation " +
                                    confirmationCode +
                                    " already recorded (duplicate request ignored).",
                                confirmationNumber: confirmationCode,
                                paymentStatus:
                                    data.paymentStatus ||
                                    "No payment received (Pending Reservation)",
                                rowNumber: r + 2,
                            }),
                        ).setMimeType(ContentService.MimeType.JSON);
                    }
                }
            }

            // Read updated dynamic headers
            var activeResHeaders = resSheet
                .getRange(1, 1, 1, resSheet.getLastColumn())
                .getValues()[0];
            var reservationRow = new Array(activeResHeaders.length).fill("");

            for (var colIdx = 0; colIdx < activeResHeaders.length; colIdx++) {
                var colHeader = activeResHeaders[colIdx].toString().trim();
                var headerLower = colHeader.toLowerCase();

                switch (headerLower) {
                    case "confirmation number":
                        reservationRow[colIdx] = data.confirmationNumber || "";
                        break;
                    case "timestamp":
                        reservationRow[colIdx] =
                            data.timestamp || new Date().toISOString();
                        break;
                    case "car id":
                        reservationRow[colIdx] = data.carId || "";
                        break;
                    case "car title":
                        reservationRow[colIdx] = data.carTitle || "";
                        break;
                    case "rental rate":
                        reservationRow[colIdx] =
                            data.rentalRate !== undefined
                                ? data.rentalRate
                                : "";
                        break;
                    case "discount":
                        reservationRow[colIdx] =
                            data.discount !== undefined ? data.discount : "";
                        break;
                    case "coupon code":
                    case "coupon":
                        reservationRow[colIdx] = data.couponCode || "";
                        break;
                    case "coupon discount":
                        reservationRow[colIdx] =
                            data.couponDiscount !== undefined
                                ? data.couponDiscount
                                : "";
                        break;
                    case "estimated total":
                    case "total estimate":
                        reservationRow[colIdx] =
                            data.estimatedTotal !== undefined
                                ? data.estimatedTotal
                                : data.totalEstimate !== undefined
                                  ? data.totalEstimate
                                  : "";
                        break;
                    case "first name":
                        reservationRow[colIdx] = data.firstName || "";
                        break;
                    case "last name":
                        reservationRow[colIdx] = data.lastName || "";
                        break;
                    case "email":
                        reservationRow[colIdx] = data.email || "";
                        break;
                    case "mobile phone":
                    case "phone":
                        reservationRow[colIdx] = data.phone || "";
                        break;
                    case "age":
                        reservationRow[colIdx] = data.age || "";
                        break;
                    case "residency":
                        reservationRow[colIdx] = data.residency || "";
                        break;
                    case "pickup location":
                        reservationRow[colIdx] = data.pickupLocation || "";
                        break;
                    case "pickup date":
                        reservationRow[colIdx] = data.pickupDate || "";
                        break;
                    case "pickup time (est)":
                    case "pickup time":
                        reservationRow[colIdx] = data.pickupTime || "";
                        break;
                    case "return location":
                        reservationRow[colIdx] = data.returnLocation || "";
                        break;
                    case "return date":
                        reservationRow[colIdx] = data.returnDate || "";
                        break;
                    case "return time (est)":
                    case "return time":
                        reservationRow[colIdx] = data.returnTime || "";
                        break;
                    case "payment option":
                        reservationRow[colIdx] = data.paymentOption || "";
                        break;
                    case "payment status":
                        reservationRow[colIdx] =
                            data.paymentStatus || "Pending";
                        break;
                    case "reservation status":
                    case "status":
                        reservationRow[colIdx] =
                            data.reservationStatus || "Pending";
                        break;
                    case "special notes":
                    case "notes":
                        reservationRow[colIdx] = data.notes || "";
                        break;
                    default:
                        if (data[colHeader] !== undefined) {
                            reservationRow[colIdx] = data[colHeader];
                        }
                        break;
                }
            }

            resSheet.appendRow(reservationRow);
            var resRowNumber = resSheet.getLastRow();

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message:
                        "Reservation " +
                        (data.confirmationNumber || "") +
                        " recorded in Reservation sheet row " +
                        resRowNumber,
                    confirmationNumber: data.confirmationNumber,
                    paymentStatus: data.paymentStatus || "Pending",
                    reservationStatus: data.reservationStatus || "Pending",
                    rowNumber: resRowNumber,
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // ==========================================
        // ACTION: UPDATE_RESERVATION_STATUS
        // Update paymentStatus, paymentOption, and/or reservationStatus
        // ==========================================
        if (data.action === "update_reservation_status") {
            var resSheet = ss.getSheetByName("Reservation");
            if (!resSheet) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Sheet tab 'Reservation' not found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var targetConfNum = (data.confirmationNumber || "")
                .toString()
                .trim()
                .toUpperCase();
            if (!targetConfNum) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Confirmation Number is required.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var lastCol = resSheet.getLastColumn();
            var totalRows = resSheet.getLastRow();
            if (lastCol < 1 || totalRows < 2) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "No reservation rows found.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var headers = resSheet.getRange(1, 1, 1, lastCol).getValues()[0];
            var confColIdx = -1;
            var paymentStatusColIdx = -1;
            var paymentOptionColIdx = -1;
            var resStatusColIdx = -1;
            var amountReceivedColIdx = -1;

            for (var c = 0; c < headers.length; c++) {
                var h = headers[c]
                    ? headers[c].toString().trim().toLowerCase()
                    : "";
                if (h === "confirmation number") confColIdx = c + 1;
                if (h === "payment status") paymentStatusColIdx = c + 1;
                if (h === "payment option") paymentOptionColIdx = c + 1;
                if (h === "amount received") amountReceivedColIdx = c + 1;
                if (h === "reservation status" || h === "status")
                    resStatusColIdx = c + 1;
            }

            // Ensure Reservation Status column exists if missing
            if (resStatusColIdx === -1) {
                resSheet.insertColumnAfter(lastCol);
                resStatusColIdx = lastCol + 1;
                lastCol = resStatusColIdx;
                var newHdr = resSheet.getRange(1, resStatusColIdx);
                newHdr.setValue("Reservation Status");
                newHdr.setBackground("#170a3d");
                newHdr.setFontColor("#ffffff");
                newHdr.setFontWeight("bold");
            }

            // Ensure Amount Received column exists if missing and data provides it
            if (
                amountReceivedColIdx === -1 &&
                data.amountReceived !== undefined
            ) {
                resSheet.insertColumnAfter(lastCol);
                amountReceivedColIdx = lastCol + 1;
                lastCol = amountReceivedColIdx;
                var newAmtHdr = resSheet.getRange(1, amountReceivedColIdx);
                newAmtHdr.setValue("Amount Received");
                newAmtHdr.setBackground("#170a3d");
                newAmtHdr.setFontColor("#ffffff");
                newAmtHdr.setFontWeight("bold");
            }

            var confVals = resSheet
                .getRange(2, confColIdx, totalRows - 1, 1)
                .getValues();
            var targetRow = -1;
            for (var r = 0; r < confVals.length; r++) {
                if (
                    confVals[r][0] &&
                    confVals[r][0].toString().trim().toUpperCase() ===
                        targetConfNum
                ) {
                    targetRow = r + 2;
                    break;
                }
            }

            if (targetRow === -1) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message:
                            "Reservation " +
                            targetConfNum +
                            " not found in sheet.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            if (data.paymentStatus && paymentStatusColIdx > 0) {
                resSheet
                    .getRange(targetRow, paymentStatusColIdx)
                    .setValue(data.paymentStatus);
            }
            if (data.paymentOption && paymentOptionColIdx > 0) {
                resSheet
                    .getRange(targetRow, paymentOptionColIdx)
                    .setValue(data.paymentOption);
            }
            if (data.reservationStatus && resStatusColIdx > 0) {
                resSheet
                    .getRange(targetRow, resStatusColIdx)
                    .setValue(data.reservationStatus);
            }
            if (data.amountReceived !== undefined && amountReceivedColIdx > 0) {
                resSheet
                    .getRange(targetRow, amountReceivedColIdx)
                    .setValue(data.amountReceived);
            }

            // Optional updates for reservation details, extension, or customer edits
            for (var c = 0; c < headers.length; c++) {
                var hdr = headers[c]
                    ? headers[c].toString().trim().toLowerCase()
                    : "";
                var colNum = c + 1;
                if (
                    data.firstName !== undefined &&
                    (hdr === "first name" || hdr === "firstname")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.firstName);
                } else if (
                    data.lastName !== undefined &&
                    (hdr === "last name" || hdr === "lastname")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.lastName);
                } else if (data.email !== undefined && hdr === "email") {
                    resSheet.getRange(targetRow, colNum).setValue(data.email);
                } else if (
                    data.phone !== undefined &&
                    (hdr === "mobile phone" || hdr === "phone")
                ) {
                    resSheet.getRange(targetRow, colNum).setValue(data.phone);
                } else if (
                    data.pickupDate !== undefined &&
                    hdr === "pickup date"
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.pickupDate);
                } else if (
                    data.pickupTime !== undefined &&
                    (hdr === "pickup time (est)" || hdr === "pickup time")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.pickupTime);
                } else if (
                    data.pickupLocation !== undefined &&
                    hdr === "pickup location"
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.pickupLocation);
                } else if (
                    data.returnDate !== undefined &&
                    hdr === "return date"
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.returnDate);
                } else if (
                    data.returnTime !== undefined &&
                    (hdr === "return time (est)" || hdr === "return time")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.returnTime);
                } else if (
                    data.returnLocation !== undefined &&
                    hdr === "return location"
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.returnLocation);
                } else if (
                    data.notes !== undefined &&
                    (hdr === "special notes" || hdr === "notes")
                ) {
                    resSheet.getRange(targetRow, colNum).setValue(data.notes);
                } else if (
                    data.estimatedTotal !== undefined &&
                    (hdr === "estimated total" || hdr === "total estimate")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.estimatedTotal);
                } else if (
                    data.carId !== undefined &&
                    (hdr === "car id" || hdr === "carid")
                ) {
                    resSheet.getRange(targetRow, colNum).setValue(data.carId);
                } else if (
                    data.carTitle !== undefined &&
                    (hdr === "car title" ||
                        hdr === "cartitle" ||
                        hdr === "car name")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.carTitle);
                } else if (
                    data.rentalRate !== undefined &&
                    (hdr === "rental rate" ||
                        hdr === "rentalrate" ||
                        hdr === "rate")
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.rentalRate);
                } else if (data.age !== undefined && hdr === "age") {
                    resSheet.getRange(targetRow, colNum).setValue(data.age);
                } else if (
                    data.residency !== undefined &&
                    hdr === "residency"
                ) {
                    resSheet
                        .getRange(targetRow, colNum)
                        .setValue(data.residency);
                }
            }

            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "success",
                    message:
                        "Reservation " +
                        targetConfNum +
                        " updated successfully.",
                    confirmationNumber: targetConfNum,
                    paymentStatus: data.paymentStatus,
                    paymentOption: data.paymentOption,
                    reservationStatus: data.reservationStatus,
                    rowNumber: targetRow,
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // ==========================================
        // ACTION: SYNC_COUPONS / SAVE_COUPON / DELETE_COUPON
        // ==========================================
        if (
            data.action === "sync_coupons" ||
            data.action === "save_coupon" ||
            data.action === "delete_coupon"
        ) {
            var couponSheet = ss.getSheetByName("Coupons");
            var couponHeaders = [
                "Coupon ID",
                "Code",
                "Title",
                "Category",
                "Discount Percent",
                "Start Date",
                "End Date",
                "Status",
                "Description",
                "Updated At",
            ];

            if (!couponSheet) {
                couponSheet = ss.insertSheet("Coupons");
                couponSheet.appendRow(couponHeaders);
                couponSheet
                    .getRange(1, 1, 1, couponHeaders.length)
                    .setFontWeight("bold");
            } else if (couponSheet.getLastColumn() < 1) {
                couponSheet.appendRow(couponHeaders);
                couponSheet
                    .getRange(1, 1, 1, couponHeaders.length)
                    .setFontWeight("bold");
            }

            // Sub-action: DELETE_COUPON
            if (data.action === "delete_coupon") {
                var delCode = (data.code || "").toString().trim().toUpperCase();
                var delId = (data.id || "").toString().trim().toLowerCase();
                var lastR = couponSheet.getLastRow();
                var deleted = false;

                if (lastR > 1) {
                    var vals = couponSheet
                        .getRange(2, 1, lastR - 1, 2)
                        .getValues();
                    for (var d = 0; d < vals.length; d++) {
                        var rowId = (vals[d][0] || "")
                            .toString()
                            .trim()
                            .toLowerCase();
                        var rowCode = (vals[d][1] || "")
                            .toString()
                            .trim()
                            .toUpperCase();
                        if (
                            (delCode && rowCode === delCode) ||
                            (delId && rowId === delId)
                        ) {
                            couponSheet.deleteRow(d + 2);
                            deleted = true;
                            break;
                        }
                    }
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message: deleted
                            ? "Coupon " + delCode + " deleted."
                            : "Coupon not found in sheet.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            // Sub-action: SAVE_COUPON (Single add or update)
            if (data.action === "save_coupon" && data.coupon) {
                var c = data.coupon;
                var cCode = (c.code || "").toString().trim().toUpperCase();
                var lastRow = couponSheet.getLastRow();
                var foundRow = -1;

                if (lastRow > 1) {
                    var codeVals = couponSheet
                        .getRange(2, 2, lastRow - 1, 1)
                        .getValues();
                    for (var k = 0; k < codeVals.length; k++) {
                        if (
                            codeVals[k][0] &&
                            codeVals[k][0].toString().trim().toUpperCase() ===
                                cCode
                        ) {
                            foundRow = k + 2;
                            break;
                        }
                    }
                }

                var cRowData = [
                    c.id || "coupon-" + new Date().getTime(),
                    cCode,
                    c.title || "",
                    c.category || "custom",
                    c.discountPercent !== undefined ? c.discountPercent : 15,
                    c.startDate || "",
                    c.endDate || "",
                    c.status || "active",
                    c.description || "",
                    new Date().toISOString(),
                ];

                if (foundRow > 0) {
                    couponSheet
                        .getRange(foundRow, 1, 1, cRowData.length)
                        .setValues([cRowData]);
                } else {
                    couponSheet.appendRow(cRowData);
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message: "Coupon " + cCode + " saved successfully.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            // Sub-action: SYNC_COUPONS (Bulk batch sync)
            if (
                data.action === "sync_coupons" &&
                data.coupons &&
                data.coupons.length > 0
            ) {
                var list = data.coupons;
                var nowIso = new Date().toISOString();

                // Clear existing data rows except header
                var lastRowBefore = couponSheet.getLastRow();
                if (lastRowBefore > 1) {
                    couponSheet.deleteRows(2, lastRowBefore - 1);
                }

                var batchRows = [];
                for (var b = 0; b < list.length; b++) {
                    var item = list[b];
                    batchRows.push([
                        item.id || "coupon-" + b,
                        (item.code || "").toString().trim().toUpperCase(),
                        item.title || "",
                        item.category || "custom",
                        item.discountPercent !== undefined
                            ? item.discountPercent
                            : 15,
                        item.startDate || "",
                        item.endDate || "",
                        item.status || "active",
                        item.description || "",
                        nowIso,
                    ]);
                }

                if (batchRows.length > 0) {
                    couponSheet
                        .getRange(2, 1, batchRows.length, couponHeaders.length)
                        .setValues(batchRows);
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message:
                            "Successfully synced " +
                            batchRows.length +
                            " coupons to 'Coupons' tab.",
                        count: batchRows.length,
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }
        }

        // ==========================================
        // ACTION: CATEGORY MANAGEMENT ("Category" tab)
        // save_category / delete_category
        // ==========================================
        if (
            data.action === "save_category" ||
            data.action === "delete_category"
        ) {
            var catSheet = ss.getSheetByName("Category");
            var catHeaders = [
                "Category ID",
                "Category Name",
                "Category Icon",
                "Description",
                "Status",
                "Updated At",
            ];

            if (!catSheet) {
                catSheet = ss.insertSheet("Category");
                catSheet.appendRow(catHeaders);
                var catHeaderRange = catSheet.getRange(
                    1,
                    1,
                    1,
                    catHeaders.length,
                );
                catHeaderRange.setBackground("#170a3d");
                catHeaderRange.setFontColor("#ffffff");
                catHeaderRange.setFontWeight("bold");
            }

            var catLastCol = catSheet.getLastColumn();
            var catTotalRows = catSheet.getLastRow();

            // Process SVG Icon Upload if provided as fileObj
            var catIconUrlOrSvg = data.icon || data.categoryIcon || "";
            if (data.iconFile && (data.iconFile.base64 || data.iconFile.data)) {
                var uploadedIcon = uploadBase64Image(data.iconFile, "icon");
                if (uploadedIcon) {
                    catIconUrlOrSvg = uploadedIcon;
                }
            }

            var targetCatId = (data.id || data.categoryId || "")
                .toString()
                .trim();
            var targetCatName = (data.name || data.categoryName || "")
                .toString()
                .trim();

            if (data.action === "delete_category") {
                if (!targetCatId && !targetCatName) {
                    return ContentService.createTextOutput(
                        JSON.stringify({
                            status: "error",
                            message:
                                "Category ID or Name is required for deletion.",
                        }),
                    ).setMimeType(ContentService.MimeType.JSON);
                }

                if (catTotalRows > 1) {
                    var catVals = catSheet
                        .getRange(2, 1, catTotalRows - 1, 2)
                        .getValues();
                    for (var cr = catVals.length - 1; cr >= 0; cr--) {
                        var rowId = (catVals[cr][0] || "").toString().trim();
                        var rowName = (catVals[cr][1] || "").toString().trim();
                        if (
                            (targetCatId &&
                                rowId.toLowerCase() ===
                                    targetCatId.toLowerCase()) ||
                            (targetCatName &&
                                rowName.toLowerCase() ===
                                    targetCatName.toLowerCase())
                        ) {
                            catSheet.deleteRow(cr + 2);
                            return ContentService.createTextOutput(
                                JSON.stringify({
                                    status: "success",
                                    message: "Category deleted successfully.",
                                }),
                            ).setMimeType(ContentService.MimeType.JSON);
                        }
                    }
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Category not found for deletion.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            // Save Category (Insert or Update)
            if (data.action === "save_category") {
                if (!targetCatName) {
                    return ContentService.createTextOutput(
                        JSON.stringify({
                            status: "error",
                            message: "Category Name is required.",
                        }),
                    ).setMimeType(ContentService.MimeType.JSON);
                }

                var catFoundRow = -1;
                var oldCatName = "";
                var oldCatStatus = "";
                if (catTotalRows > 1) {
                    var catSearch = catSheet
                        .getRange(2, 1, catTotalRows - 1, 5)
                        .getValues();
                    for (var r = 0; r < catSearch.length; r++) {
                        var cid = (catSearch[r][0] || "").toString().trim();
                        var cname = (catSearch[r][1] || "").toString().trim();
                        if (
                            (targetCatId &&
                                cid.toLowerCase() ===
                                    targetCatId.toLowerCase()) ||
                            (!targetCatId &&
                                cname.toLowerCase() ===
                                    targetCatName.toLowerCase())
                        ) {
                            catFoundRow = r + 2;
                            oldCatName = cname;
                            oldCatStatus = (catSearch[r][4] || "")
                                .toString()
                                .trim();
                            break;
                        }
                    }
                }

                var finalCatId = targetCatId || "CAT-" + catTotalRows;
                var newCatStatus = data.status || "Active";
                var catRow = [
                    finalCatId,
                    targetCatName,
                    catIconUrlOrSvg,
                    data.description || "",
                    newCatStatus,
                    new Date().toISOString(),
                ];

                if (catFoundRow > 0) {
                    catSheet
                        .getRange(catFoundRow, 1, 1, catRow.length)
                        .setValues([catRow]);

                    // Cascade category name & status changes to all matching services in "Service" tab
                    var nameChanged =
                        oldCatName &&
                        oldCatName.toLowerCase() !==
                            targetCatName.toLowerCase();
                    var statusChanged =
                        oldCatStatus &&
                        oldCatStatus.toLowerCase() !==
                            newCatStatus.toLowerCase();

                    if (oldCatName && (nameChanged || statusChanged)) {
                        var srvSheetCascade = ss.getSheetByName("Service");
                        if (
                            srvSheetCascade &&
                            srvSheetCascade.getLastRow() >= 2
                        ) {
                            var sLastRow = srvSheetCascade.getLastRow();
                            var sHeaders = srvSheetCascade
                                .getRange(
                                    1,
                                    1,
                                    1,
                                    srvSheetCascade.getLastColumn(),
                                )
                                .getValues()[0]
                                .map(function (h) {
                                    return h.toString().trim().toLowerCase();
                                });
                            var sCatCol = sHeaders.indexOf("category") + 1;
                            var sStatusCol = sHeaders.indexOf("status") + 1;
                            if (sCatCol > 0) {
                                var sRows = srvSheetCascade
                                    .getRange(
                                        2,
                                        1,
                                        sLastRow - 1,
                                        srvSheetCascade.getLastColumn(),
                                    )
                                    .getValues();
                                for (var sr = 0; sr < sRows.length; sr++) {
                                    var rowCat = (sRows[sr][sCatCol - 1] || "")
                                        .toString()
                                        .trim();
                                    if (
                                        rowCat.toLowerCase() ===
                                        oldCatName.toLowerCase()
                                    ) {
                                        if (nameChanged) {
                                            srvSheetCascade
                                                .getRange(sr + 2, sCatCol)
                                                .setValue(targetCatName);
                                        }
                                        if (statusChanged && sStatusCol > 0) {
                                            var curSrvStatus = (
                                                sRows[sr][sStatusCol - 1] || ""
                                            )
                                                .toString()
                                                .trim();
                                            if (
                                                curSrvStatus.toLowerCase() !==
                                                "built estimate"
                                            ) {
                                                srvSheetCascade
                                                    .getRange(
                                                        sr + 2,
                                                        sStatusCol,
                                                    )
                                                    .setValue(newCatStatus);
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Also update Category name in "Appointment Services" join table if renamed
                        if (nameChanged) {
                            var joinSheetCascade = ss.getSheetByName(
                                "Appointment Services",
                            );
                            if (
                                joinSheetCascade &&
                                joinSheetCascade.getLastRow() >= 2
                            ) {
                                var jLast = joinSheetCascade.getLastRow();
                                var jHeaders = joinSheetCascade
                                    .getRange(
                                        1,
                                        1,
                                        1,
                                        joinSheetCascade.getLastColumn(),
                                    )
                                    .getValues()[0]
                                    .map(function (h) {
                                        return h
                                            .toString()
                                            .trim()
                                            .toLowerCase();
                                    });
                                var jCatCol = jHeaders.indexOf("category") + 1;
                                if (jCatCol > 0) {
                                    var jCats = joinSheetCascade
                                        .getRange(2, jCatCol, jLast - 1, 1)
                                        .getValues();
                                    for (var jc = 0; jc < jCats.length; jc++) {
                                        if (
                                            (jCats[jc][0] || "")
                                                .toString()
                                                .trim()
                                                .toLowerCase() ===
                                            oldCatName.toLowerCase()
                                        ) {
                                            joinSheetCascade
                                                .getRange(jc + 2, jCatCol)
                                                .setValue(targetCatName);
                                        }
                                    }
                                }
                            }
                        }
                    }
                } else {
                    catSheet.appendRow(catRow);
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message:
                            "Category '" +
                            targetCatName +
                            "' saved successfully.",
                        id: finalCatId,
                        icon: catIconUrlOrSvg,
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }
        }

        // ==========================================
        // ACTION: REPAIR SERVICE MANAGEMENT ("Service" tab)
        // save_service / delete_service
        // ==========================================
        if (
            data.action === "save_service" ||
            data.action === "delete_service"
        ) {
            var srvSheet = ss.getSheetByName("Service");
            var srvHeaders = [
                "Service ID",
                "Service Name",
                "Image URL",
                "Category",
                "Price",
                "Labor Time",
                "Service Description",
                "Service Includes",
                "Status",
                "Updated At",
            ];

            if (!srvSheet) {
                srvSheet = ss.insertSheet("Service");
                srvSheet.appendRow(srvHeaders);
                var srvHeaderRange = srvSheet.getRange(
                    1,
                    1,
                    1,
                    srvHeaders.length,
                );
                srvHeaderRange.setBackground("#170a3d");
                srvHeaderRange.setFontColor("#ffffff");
                srvHeaderRange.setFontWeight("bold");
            }

            var srvTotalRows = srvSheet.getLastRow();
            var targetSrvId = (data.id || data.serviceId || "")
                .toString()
                .trim();
            var targetSrvName = (data.name || data.serviceName || "")
                .toString()
                .trim();

            if (data.action === "delete_service") {
                if (!targetSrvId && !targetSrvName) {
                    return ContentService.createTextOutput(
                        JSON.stringify({
                            status: "error",
                            message:
                                "Service ID or Service Name is required for deletion.",
                        }),
                    ).setMimeType(ContentService.MimeType.JSON);
                }

                if (srvTotalRows > 1) {
                    var srvVals = srvSheet
                        .getRange(2, 1, srvTotalRows - 1, 2)
                        .getValues();
                    for (var sr = srvVals.length - 1; sr >= 0; sr--) {
                        var sId = (srvVals[sr][0] || "").toString().trim();
                        var sName = (srvVals[sr][1] || "").toString().trim();
                        if (
                            (targetSrvId &&
                                sId.toLowerCase() ===
                                    targetSrvId.toLowerCase()) ||
                            (targetSrvName &&
                                sName.toLowerCase() ===
                                    targetSrvName.toLowerCase())
                        ) {
                            srvSheet.deleteRow(sr + 2);
                            return ContentService.createTextOutput(
                                JSON.stringify({
                                    status: "success",
                                    message: "Service deleted successfully.",
                                }),
                            ).setMimeType(ContentService.MimeType.JSON);
                        }
                    }
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Service not found for deletion.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            // Save Service (Insert or Update)
            if (data.action === "save_service") {
                if (!targetSrvName) {
                    return ContentService.createTextOutput(
                        JSON.stringify({
                            status: "error",
                            message: "Service Name is required.",
                        }),
                    ).setMimeType(ContentService.MimeType.JSON);
                }

                var srvImageUrl = data.image || data.imageUrl || "";
                if (
                    data.imageFile &&
                    (data.imageFile.base64 || data.imageFile.data)
                ) {
                    var uploadedSrvImg = uploadBase64Image(
                        data.imageFile,
                        "service",
                    );
                    if (uploadedSrvImg) {
                        srvImageUrl = uploadedSrvImg;
                    }
                }

                var srvFoundRow = -1;
                if (srvTotalRows > 1) {
                    var srvSearch = srvSheet
                        .getRange(2, 1, srvTotalRows - 1, 2)
                        .getValues();
                    for (var s = 0; s < srvSearch.length; s++) {
                        var sid = (srvSearch[s][0] || "").toString().trim();
                        var sname = (srvSearch[s][1] || "").toString().trim();
                        if (
                            (targetSrvId &&
                                sid.toLowerCase() ===
                                    targetSrvId.toLowerCase()) ||
                            (!targetSrvId &&
                                sname.toLowerCase() ===
                                    targetSrvName.toLowerCase())
                        ) {
                            srvFoundRow = s + 2;
                            break;
                        }
                    }
                }

                var includesJoined = "";
                if (Array.isArray(data.includes)) {
                    includesJoined = data.includes.join("\n");
                } else if (typeof data.includes === "string") {
                    includesJoined = data.includes;
                }

                var finalSrvId = targetSrvId || "SRV-" + srvTotalRows;
                var srvRow = [
                    finalSrvId,
                    targetSrvName,
                    srvImageUrl,
                    data.category || "Maintenance",
                    data.price !== undefined ? data.price : "0",
                    data.laborTime || "30 min",
                    data.description || "",
                    includesJoined,
                    data.status || "Active",
                    new Date().toISOString(),
                ];

                if (srvFoundRow > 0) {
                    srvSheet
                        .getRange(srvFoundRow, 1, 1, srvRow.length)
                        .setValues([srvRow]);
                } else {
                    srvSheet.appendRow(srvRow);
                }

                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message:
                            "Service '" +
                            targetSrvName +
                            "' saved successfully.",
                        id: finalSrvId,
                        imageUrl: srvImageUrl,
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }
        }

        var sheet = ss.getSheetByName("Vehicle details");
        if (!sheet) {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "error",
                    message:
                        "Sheet tab 'Vehicle details' was not found in the spreadsheet.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        // Action: DELETE
        if (data.action === "delete") {
            var deleteCarId = (data.carId || "")
                .toString()
                .trim()
                .toLowerCase();
            if (!deleteCarId) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "Car ID is required for delete action.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var lastCol = sheet.getLastColumn();
            var totalRows = sheet.getLastRow();
            if (lastCol < 1 || totalRows < 2) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message: "No vehicle records found in sheet to delete.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
            var carIdColIdx = -1;
            for (var c = 0; c < headers.length; c++) {
                if (headers[c].toString().trim().toLowerCase() === "car id") {
                    carIdColIdx = c + 1;
                    break;
                }
            }

            if (carIdColIdx === -1) {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message:
                            "Column 'Car ID' not found in 'Vehicle details' sheet.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }

            var idValues = sheet
                .getRange(2, carIdColIdx, totalRows - 1, 1)
                .getValues();
            var rowToDelete = -1;
            for (var r = 0; r < idValues.length; r++) {
                if (
                    idValues[r][0] &&
                    idValues[r][0].toString().trim().toLowerCase() ===
                        deleteCarId
                ) {
                    rowToDelete = r + 2; // +2 for 1-based index and header offset
                    break;
                }
            }

            if (rowToDelete > 0) {
                sheet.deleteRow(rowToDelete);
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "success",
                        message:
                            "Vehicle " +
                            data.carId +
                            " was deleted from row " +
                            rowToDelete +
                            " in Google Sheet.",
                        deletedRow: rowToDelete,
                        carId: data.carId,
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            } else {
                return ContentService.createTextOutput(
                    JSON.stringify({
                        status: "error",
                        message:
                            "Vehicle with ID '" +
                            data.carId +
                            "' was not found in 'Vehicle details' sheet.",
                    }),
                ).setMimeType(ContentService.MimeType.JSON);
            }
        }

        // 4. Read headers dynamically from Row 1
        var lastCol = sheet.getLastColumn();
        if (lastCol < 1) {
            return ContentService.createTextOutput(
                JSON.stringify({
                    status: "error",
                    message:
                        "The 'Vehicle details' sheet has no headers in row 1.",
                }),
            ).setMimeType(ContentService.MimeType.JSON);
        }

        var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
        var newRow = new Array(headers.length).fill("");

        // Auto-generate timestamp (e.g. 6/18/2026 21:43:27) if not provided
        var rowTimestamp =
            data.timestamp ||
            Utilities.formatDate(
                new Date(),
                Session.getScriptTimeZone() || "GMT",
                "M/d/yyyy HH:mm:ss",
            );

        // 5. Map fields to exact columns by header name
        for (var col = 0; col < headers.length; col++) {
            var h = headers[col].toString().trim();

            switch (h) {
                case "Timestamp":
                    newRow[col] = rowTimestamp;
                    break;
                case "Car ID":
                    newRow[col] = data.carId || "";
                    break;
                case "Car Name":
                    newRow[col] = data.carName || "";
                    break;
                case "Model":
                    newRow[col] = data.model || "";
                    break;
                case "Year":
                    newRow[col] = data.year || "";
                    break;
                case "Mileage":
                    newRow[col] = data.mileage || "";
                    break;
                case "Price":
                    newRow[col] =
                        data.price !== undefined && data.price !== null
                            ? data.price
                            : "";
                    break;
                case "Discount":
                    newRow[col] =
                        data.discount !== undefined && data.discount !== null
                            ? data.discount
                            : "";
                    break;
                case "Rent Price":
                    newRow[col] =
                        data.rentPrice !== undefined && data.rentPrice !== null
                            ? data.rentPrice
                            : "";
                    break;
                case "Rent Discount":
                    newRow[col] =
                        data.rentDiscount !== undefined &&
                        data.rentDiscount !== null
                            ? data.rentDiscount
                            : "";
                    break;
                case "VIN":
                    newRow[col] = data.vin || "";
                    break;
                case "Status":
                    newRow[col] = data.status || "";
                    break;
                case "Title":
                    newRow[col] = data.title || "";
                    break;
                case "Trim":
                    newRow[col] = data.trim || "";
                    break;
                case "Body Style":
                    newRow[col] = data.bodyStyle || "";
                    break;
                case "Rent or Sell":
                    newRow[col] = data.rentOrSell || "Sell";
                    break;
                case "Engine":
                    newRow[col] = data.engine || "";
                    break;
                case "Engine Type/Size":
                    newRow[col] = data.engineTypeSize || data.engineType || "";
                    break;
                case "Transmission":
                    newRow[col] = data.transmission || "";
                    break;
                case "Driveline":
                    newRow[col] = data.driveline || "";
                    break;
                case "Fuel Type":
                    newRow[col] = data.fuelType || "";
                    break;
                case "Power Options":
                    newRow[col] = data.powerOptions || data.power || "";
                    break;
                case "Drive Condition":
                    newRow[col] = data.driveCondition || "";
                    break;
                case "Condition":
                    newRow[col] = data.condition || "";
                    break;
                case "Seat Material":
                    newRow[col] = data.seatMaterial || "";
                    break;
                case "Interior Color":
                    newRow[col] = data.interiorColor || "";
                    break;
                case "Exterior Color":
                    newRow[col] = data.exteriorColor || "";
                    break;
                case "Interior Features":
                    newRow[col] =
                        data.interiorFeatures || data.interiorFeaturesStr || "";
                    break;
                case "Main Image URLs":
                    newRow[col] = mainImageUrl;
                    break;
                case "Sub Image URLs":
                    newRow[col] = subImagesJoined;
                    break;
                case "NOTES":
                    newRow[col] = data.notes || "";
                    break;
                case "CLIENT NAME":
                    newRow[col] = data.clientName || "";
                    break;
                case "Client Phone":
                    newRow[col] = data.clientPhone || "";
                    break;
                case "Client Email":
                    newRow[col] = data.clientEmail || "";
                    break;
                case "PURCHASE DATE":
                    newRow[col] = data.purchaseDate || "";
                    break;
                case "Trade status":
                    newRow[col] = data.tradeStatus || "";
                    break;
                default:
                    if (data[h] !== undefined) {
                        newRow[col] = data[h];
                    }
                    break;
            }
        }

        // 6. Save or Update row in "Vehicle details"
        var isEdit =
            data.editMode === true ||
            data.action === "edit" ||
            data.action === "update";
        var targetRowIndex = -1;
        var carIdToFind = (data.originalCarId || data.carId || "")
            .toString()
            .trim()
            .toLowerCase();

        if (isEdit && carIdToFind) {
            var carIdColIdx = -1;
            for (var c = 0; c < headers.length; c++) {
                if (headers[c].toString().trim().toLowerCase() === "car id") {
                    carIdColIdx = c + 1;
                    break;
                }
            }

            if (carIdColIdx !== -1) {
                var totalRows = sheet.getLastRow();
                if (totalRows > 1) {
                    var idValues = sheet
                        .getRange(2, carIdColIdx, totalRows - 1, 1)
                        .getValues();
                    for (var r = 0; r < idValues.length; r++) {
                        if (
                            idValues[r][0] &&
                            idValues[r][0].toString().trim().toLowerCase() ===
                                carIdToFind
                        ) {
                            targetRowIndex = r + 2; // +2 for 1-based index and header row offset
                            break;
                        }
                    }
                }
            }
        }

        var updatedRowNumber;
        if (targetRowIndex > 0) {
            // Update existing row while preserving any columns not provided in newRow
            var existingRow = sheet
                .getRange(targetRowIndex, 1, 1, newRow.length)
                .getValues()[0];
            for (var col = 0; col < newRow.length; col++) {
                if (
                    newRow[col] === "" ||
                    newRow[col] === undefined ||
                    newRow[col] === null
                ) {
                    newRow[col] = existingRow[col];
                }
            }
            sheet
                .getRange(targetRowIndex, 1, 1, newRow.length)
                .setValues([newRow]);
            updatedRowNumber = targetRowIndex;
        } else {
            // Append as new row
            sheet.appendRow(newRow);
            updatedRowNumber = sheet.getLastRow();
        }

        // 6b. Handle Trade automatic status updates (matching Code.gs)
        var purchasedCarIdVal = (data["Purchased Car Name"] || "")
            .toString()
            .trim();
        var tradeStatusVal = (
            data["Trade status"] ||
            data.tradeStatus ||
            ""
        )
            .toString()
            .trim();

        if (purchasedCarIdVal) {
            var tradeStatusColIdx = -1;
            var carIdLookupColIdx = -1;
            for (var hIdx = 0; hIdx < headers.length; hIdx++) {
                var hLower = headers[hIdx].toString().trim().toLowerCase();
                if (hLower === "car id") carIdLookupColIdx = hIdx + 1;
                if (hLower === "trade status") tradeStatusColIdx = hIdx + 1;
            }
            if (carIdLookupColIdx !== -1 && tradeStatusColIdx !== -1) {
                var lastR = sheet.getLastRow();
                if (lastR > 1) {
                    var allCarIds = sheet
                        .getRange(2, carIdLookupColIdx, lastR - 1, 1)
                        .getValues();
                    for (var rIdx = 0; rIdx < allCarIds.length; rIdx++) {
                        if (
                            allCarIds[rIdx][0] &&
                            allCarIds[rIdx][0]
                                .toString()
                                .trim()
                                .toLowerCase() ===
                                purchasedCarIdVal.toLowerCase()
                        ) {
                            sheet
                                .getRange(rIdx + 2, tradeStatusColIdx)
                                .setValue("Trading");
                            break;
                        }
                    }
                }
            }
        }

        if (isEdit && tradeStatusVal === "Trade" && purchasedCarIdVal) {
            var statusColIdx = -1;
            for (var sIdx = 0; sIdx < headers.length; sIdx++) {
                if (
                    headers[sIdx].toString().trim().toLowerCase() === "status"
                ) {
                    statusColIdx = sIdx + 1;
                    break;
                }
            }
            if (statusColIdx !== -1 && updatedRowNumber > 1) {
                sheet.getRange(updatedRowNumber, statusColIdx).setValue("Sold");
            }
        }

        // 7. Return JSON response
        return ContentService.createTextOutput(
            JSON.stringify({
                status: "success",
                message:
                    "Vehicle " +
                    (data.carId || "") +
                    (targetRowIndex > 0
                        ? " updated successfully in row "
                        : " saved successfully to row ") +
                    updatedRowNumber,
                isUpdated: targetRowIndex > 0,
                rowNumber: updatedRowNumber,
                carId: data.carId,
                mainImageUrl: mainImageUrl,
                subImageUrls: subImagesJoined,
            }),
        ).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
        return ContentService.createTextOutput(
            JSON.stringify({
                status: "error",
                message: err.toString(),
            }),
        ).setMimeType(ContentService.MimeType.JSON);
    }
}
