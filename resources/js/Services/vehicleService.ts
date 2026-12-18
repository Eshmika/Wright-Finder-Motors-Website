export interface DetailedVehicle {
    id: string;
    title: string;
    make: string;
    model: string;
    year: number;
    vin: string;
    availabilities: string;
    titleStatus: string;
    trim: string;
    bodyStyle: string;
    mileage: string;
    exteriorColor: string;
    interiorColor: string;
    seatMaterial: string;
    engine: string;
    engineTypeSize: string;
    transmission: string;
    driveline: string;
    fuelType: string;
    powerOptions: string;
    condition: string;
    driveCondition: string;
    interiorFeatures: string[];
    clientName: string;
    clientPhone: string;
    clientEmail: string;
    purchaseDate: string;
    soldDate?: string;
    tradeStatus?: string;
    price: number;
    originalPrice: number;
    discount: number;
    rentPrice?: number;
    rentDiscount?: number;
    rentOrSell?: string;
    sourceType?: string;
    financingStatus?: string;
    taxResponsibility?: string;
    dispatcherName?: string;
    dispatcherPhone?: string;
    pickupLocation?: string;
    driverName?: string;
    driverPhone?: string;
    driverCompany?: string;
    driverInformation?: string;
    soldPrice?: string;
    downPayment?: string;
    allMaterialsExpenses?: string;
    papePrice?: string;
    iaaiPriceBeforeFees?: string;
    iaaiTotalPriceWithFees?: string;
    loanAmount?: string;
    totalCost?: string;
    profit?: string;
    taxAmount?: string;
    priceOnTitle?: string;
    remainLoan?: string;
    overpayment?: string;
    dispatcherPrice?: string;
    transportFees?: string;
    tradeValue?: string;
    tradeIn?: string;
    comment?: string;
    sellerName?: string;
    acquisitionDate?: string;
    privateNotes?: string;
    purchasedCarName?: string;
    purchasePrice?: string;
    mainImageUrl?: string;
    images: string[];
}

export function formatDriveImageUrl(url: string): string {
    if (!url) return "";
    const trimmed = url.trim();
    if (!trimmed) return "";

    const match = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }

    const matchId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (matchId && matchId[1]) {
        return `https://lh3.googleusercontent.com/d/${matchId[1]}`;
    }

    return trimmed;
}

export function parseCsv(text: string): string[][] {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (char === '"') {
            if (insideQuotes && nextChar === '"') {
                currentCell += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === "," && !insideQuotes) {
            currentRow.push(currentCell.trim());
            currentCell = "";
        } else if ((char === "\r" || char === "\n") && !insideQuotes) {
            if (char === "\r" && nextChar === "\n") {
                i++;
            }
            currentRow.push(currentCell.trim());
            if (currentRow.some((c) => c !== "")) {
                rows.push(currentRow);
            }
            currentRow = [];
            currentCell = "";
        } else {
            currentCell += char;
        }
    }

    if (currentCell.length > 0 || currentRow.length > 0) {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c !== "")) {
            rows.push(currentRow);
        }
    }

    return rows;
}

export const SHEET_CSV_URL = "/sheet-csv?sheet=Vehicle%20details";

export async function fetchAllVehicles(): Promise<DetailedVehicle[]> {
    const res = await fetch(SHEET_CSV_URL);
    if (!res.ok) {
        throw new Error(`Failed to fetch vehicles: ${res.statusText}`);
    }
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim());
    const getIndex = (name: string): number => {
        return headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
    };

    const carIdIdx = getIndex("Car ID");
    const carNameIdx = getIndex("Car Name");
    const modelIdx = getIndex("Model");
    const yearIdx = getIndex("Year");
    const mileageIdx = getIndex("Mileage");
    const priceIdx = getIndex("Price");
    const discountIdx = getIndex("Discount");
    const rentPriceIdx = getIndex("Rent Price");
    const rentDiscountIdx = getIndex("Rent Discount");
    const vinIdx = getIndex("VIN") !== -1 ? getIndex("VIN") : 8; // Column I is index 8 (0-indexed: A=0, B=1, ... I=8)
    const statusIdx = getIndex("Status");
    const titleIdx = getIndex("Title");
    const trimIdx = getIndex("Trim");
    const bodyStyleIdx = getIndex("Body Style");
    const rentOrSellIdx = getIndex("Rent or Sell");
    const engineIdx = getIndex("Engine");
    const engineTypeSizeIdx = getIndex("Engine Type/Size");
    const transmissionIdx = getIndex("Transmission");
    const drivelineIdx = getIndex("Driveline");
    const fuelTypeIdx = getIndex("Fuel Type");
    const powerOptionsIdx = getIndex("Power Options");
    const driveConditionIdx = getIndex("Drive Condition");
    const conditionIdx = getIndex("Condition");
    const seatMaterialIdx = getIndex("Seat Material");
    const interiorColorIdx = getIndex("Interior Color");
    const exteriorColorIdx = getIndex("Exterior Color");
    const interiorFeaturesIdx = getIndex("Interior Features");
    const mainImageIdx = getIndex("Main Image URLs");
    const subImagesIdx = getIndex("Sub Image URLs");
    const clientNameIdx = getIndex("CLIENT NAME");
    const purchaseDateIdx = getIndex("PURCHASE DATE");
    const soldDateIdx = getIndex("SOLD DATE");
    const tradeStatusIdx = getIndex("Trade status");
    const clientPhoneIdx = getIndex("Client Phone");
    const clientEmailIdx = getIndex("Client Email");
    const sourceTypeIdx = getIndex("Source Type");
    const financingStatusIdx = getIndex("Financing status");
    const taxResponsibilityIdx = getIndex("Tax Responsibility");
    const dispatcherNameIdx = getIndex("Dispatcher Name");
    const dispatcherPhoneIdx = getIndex("Dispatcher Phone number");
    const pickupLocationIdx = getIndex("CAR PICKUP LOCATION");
    const driverNameIdx = getIndex("DRIVER NAME");
    const driverPhoneIdx = getIndex("Driver Phone");
    const driverCompanyIdx = getIndex("Driver Company");
    const driverInformationIdx = getIndex("DRIVER INFORMATION");
    const soldPriceIdx = getIndex("SOLD PRICE");
    const downPaymentIdx = getIndex("DOWN PAYMENT");
    const allMaterialsExpensesIdx = getIndex("All Materials Expenses");
    const papePriceIdx = getIndex("PAPE PRICE");
    const iaaiPriceBeforeFeesIdx = getIndex("IAAI Price Before Fees");
    const iaaiTotalPriceWithFeesIdx = getIndex("IAAI TOTAL PRICE W/ FEES");
    const loanAmountIdx = getIndex("LOAN AMOUNT");
    const totalCostIdx = getIndex("TOTAL COST");
    const profitIdx = getIndex("PROFIT");
    const taxAmountIdx = getIndex("Tax Amount");
    const priceOnTitleIdx = getIndex("Price on title");
    const remainLoanIdx = getIndex("REMAIN LOAN");
    const overpaymentIdx = getIndex("OVERPAYMENT");
    const dispatcherPriceIdx = getIndex("Dispatcher Price");
    const transportFeesIdx = getIndex("TRANSPORT FEES");
    const tradeValueIdx = getIndex("Trade Value");
    const tradeInIdx = getIndex("Trade In");
    const commentIdx = getIndex("Comment");
    const sellerNameIdx = getIndex("Seller Name");
    const acquisitionDateIdx = getIndex("Acquisition Date");
    const privateNotesIdx = getIndex("Private Notes");
    const purchasedCarNameIdx = getIndex("Purchased Car Name");
    const purchasePriceIdx = getIndex("Purchase Price");

    const vehicles: DetailedVehicle[] = [];

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;

        const carId =
            carIdIdx !== -1 ? row[carIdIdx]?.trim() || `car-${i}` : `car-${i}`;
        const carName = carNameIdx !== -1 ? row[carNameIdx]?.trim() || "" : "";
        const model = modelIdx !== -1 ? row[modelIdx]?.trim() || "" : "";
        const yearStr = yearIdx !== -1 ? row[yearIdx]?.trim() || "" : "";

        if (!carName && !model) continue;

        const year = parseInt(yearStr.replace(/[^0-9]/g, ""), 10) || 0;
        const titleParts = [carName, model, yearStr].filter(Boolean);
        const title = titleParts.join(" ") || `Vehicle #${i}`;

        const originalPrice =
            priceIdx !== -1
                ? parseFloat(row[priceIdx]?.replace(/[^0-9.]/g, "") || "0")
                : 0;
        const discount =
            discountIdx !== -1
                ? parseFloat(row[discountIdx]?.replace(/[^0-9.]/g, "") || "0")
                : 0;

        const finalPrice =
            discount > 0 && originalPrice >= discount
                ? originalPrice - discount
                : originalPrice;

        const rawMain = mainImageIdx !== -1 ? row[mainImageIdx] || "" : "";
        const rawSubs = subImagesIdx !== -1 ? row[subImagesIdx] || "" : "";
        const allImageStrings = `${rawMain},${rawSubs}`;
        const images = allImageStrings
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .map(formatDriveImageUrl)
            .filter(Boolean);

        const rawFeatures =
            interiorFeaturesIdx !== -1 ? row[interiorFeaturesIdx] || "" : "";
        const interiorFeatures = rawFeatures
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean);

        vehicles.push({
            id: carId,
            title,
            make: carName,
            model,
            year,
            vin: vinIdx !== -1 ? row[vinIdx]?.trim() || "" : "",
            availabilities:
                statusIdx !== -1 ? row[statusIdx]?.trim() || "" : "",
            titleStatus: titleIdx !== -1 ? row[titleIdx]?.trim() || "" : "",
            trim: trimIdx !== -1 ? row[trimIdx]?.trim() || "" : "",
            bodyStyle:
                bodyStyleIdx !== -1 ? row[bodyStyleIdx]?.trim() || "" : "",
            mileage: mileageIdx !== -1 ? row[mileageIdx]?.trim() || "" : "",
            exteriorColor:
                exteriorColorIdx !== -1
                    ? row[exteriorColorIdx]?.trim() || ""
                    : "",
            interiorColor:
                interiorColorIdx !== -1
                    ? row[interiorColorIdx]?.trim() || ""
                    : "",
            seatMaterial:
                seatMaterialIdx !== -1
                    ? row[seatMaterialIdx]?.trim() || ""
                    : "",
            engine: engineIdx !== -1 ? row[engineIdx]?.trim() || "" : "",
            engineTypeSize:
                engineTypeSizeIdx !== -1
                    ? row[engineTypeSizeIdx]?.trim() || ""
                    : "",
            transmission:
                transmissionIdx !== -1
                    ? row[transmissionIdx]?.trim() || ""
                    : "",
            driveline:
                drivelineIdx !== -1 ? row[drivelineIdx]?.trim() || "" : "",
            fuelType: fuelTypeIdx !== -1 ? row[fuelTypeIdx]?.trim() || "" : "",
            powerOptions:
                powerOptionsIdx !== -1
                    ? row[powerOptionsIdx]?.trim() || ""
                    : "",
            condition:
                conditionIdx !== -1 ? row[conditionIdx]?.trim() || "" : "",
            driveCondition:
                driveConditionIdx !== -1
                    ? row[driveConditionIdx]?.trim() || ""
                    : "",
            interiorFeatures,
            clientName:
                clientNameIdx !== -1 ? row[clientNameIdx]?.trim() || "" : "",
            clientPhone:
                clientPhoneIdx !== -1 ? row[clientPhoneIdx]?.trim() || "" : "",
            clientEmail:
                clientEmailIdx !== -1 ? row[clientEmailIdx]?.trim() || "" : "",
            purchaseDate:
                purchaseDateIdx !== -1
                    ? row[purchaseDateIdx]?.trim() || ""
                    : "",
            soldDate: soldDateIdx !== -1 ? row[soldDateIdx]?.trim() || "" : "",
            tradeStatus:
                tradeStatusIdx !== -1 ? row[tradeStatusIdx]?.trim() || "" : "",
            price: finalPrice,
            originalPrice,
            discount,
            rentPrice:
                rentPriceIdx !== -1
                    ? parseFloat(
                          row[rentPriceIdx]?.replace(/[^0-9.]/g, "") || "0",
                      ) || undefined
                    : undefined,
            rentDiscount:
                rentDiscountIdx !== -1
                    ? parseFloat(
                          row[rentDiscountIdx]?.replace(/[^0-9.]/g, "") || "0",
                      ) || undefined
                    : undefined,
            rentOrSell:
                rentOrSellIdx !== -1 ? row[rentOrSellIdx]?.trim() || "" : "",
            sourceType:
                sourceTypeIdx !== -1 ? row[sourceTypeIdx]?.trim() || "" : "",
            financingStatus:
                financingStatusIdx !== -1
                    ? row[financingStatusIdx]?.trim() || ""
                    : "",
            taxResponsibility:
                taxResponsibilityIdx !== -1
                    ? row[taxResponsibilityIdx]?.trim() || ""
                    : "",
            dispatcherName:
                dispatcherNameIdx !== -1
                    ? row[dispatcherNameIdx]?.trim() || ""
                    : "",
            dispatcherPhone:
                dispatcherPhoneIdx !== -1
                    ? row[dispatcherPhoneIdx]?.trim() || ""
                    : "",
            pickupLocation:
                pickupLocationIdx !== -1
                    ? row[pickupLocationIdx]?.trim() || ""
                    : "",
            driverName:
                driverNameIdx !== -1 ? row[driverNameIdx]?.trim() || "" : "",
            driverPhone:
                driverPhoneIdx !== -1 ? row[driverPhoneIdx]?.trim() || "" : "",
            driverCompany:
                driverCompanyIdx !== -1
                    ? row[driverCompanyIdx]?.trim() || ""
                    : "",
            driverInformation:
                driverInformationIdx !== -1
                    ? row[driverInformationIdx]?.trim() || ""
                    : "",
            soldPrice:
                soldPriceIdx !== -1 ? row[soldPriceIdx]?.trim() || "" : "",
            downPayment:
                downPaymentIdx !== -1 ? row[downPaymentIdx]?.trim() || "" : "",
            allMaterialsExpenses:
                allMaterialsExpensesIdx !== -1
                    ? row[allMaterialsExpensesIdx]?.trim() || ""
                    : "",
            papePrice:
                papePriceIdx !== -1 ? row[papePriceIdx]?.trim() || "" : "",
            iaaiPriceBeforeFees:
                iaaiPriceBeforeFeesIdx !== -1
                    ? row[iaaiPriceBeforeFeesIdx]?.trim() || ""
                    : "",
            iaaiTotalPriceWithFees:
                iaaiTotalPriceWithFeesIdx !== -1
                    ? row[iaaiTotalPriceWithFeesIdx]?.trim() || ""
                    : "",
            loanAmount:
                loanAmountIdx !== -1 ? row[loanAmountIdx]?.trim() || "" : "",
            totalCost:
                totalCostIdx !== -1 ? row[totalCostIdx]?.trim() || "" : "",
            profit: profitIdx !== -1 ? row[profitIdx]?.trim() || "" : "",
            taxAmount:
                taxAmountIdx !== -1 ? row[taxAmountIdx]?.trim() || "" : "",
            priceOnTitle:
                priceOnTitleIdx !== -1
                    ? row[priceOnTitleIdx]?.trim() || ""
                    : "",
            remainLoan:
                remainLoanIdx !== -1 ? row[remainLoanIdx]?.trim() || "" : "",
            overpayment:
                overpaymentIdx !== -1 ? row[overpaymentIdx]?.trim() || "" : "",
            dispatcherPrice:
                dispatcherPriceIdx !== -1
                    ? row[dispatcherPriceIdx]?.trim() || ""
                    : "",
            transportFees:
                transportFeesIdx !== -1
                    ? row[transportFeesIdx]?.trim() || ""
                    : "",
            tradeValue:
                tradeValueIdx !== -1 ? row[tradeValueIdx]?.trim() || "" : "",
            tradeIn: tradeInIdx !== -1 ? row[tradeInIdx]?.trim() || "" : "",
            comment: commentIdx !== -1 ? row[commentIdx]?.trim() || "" : "",
            sellerName:
                sellerNameIdx !== -1 ? row[sellerNameIdx]?.trim() || "" : "",
            acquisitionDate:
                acquisitionDateIdx !== -1
                    ? row[acquisitionDateIdx]?.trim() || ""
                    : "",
            privateNotes:
                privateNotesIdx !== -1
                    ? row[privateNotesIdx]?.trim() || ""
                    : "",
            purchasedCarName:
                purchasedCarNameIdx !== -1
                    ? row[purchasedCarNameIdx]?.trim() || ""
                    : "",
            purchasePrice:
                purchasePriceIdx !== -1
                    ? row[purchasePriceIdx]?.trim() || ""
                    : "",
            mainImageUrl: images.length > 0 ? images[0] : "",
            images,
        });
    }

    // Status Rank ordering: Available -> Pending -> Sold -> other
    const statusRank = (status?: string): number => {
        const s = (status || "").toLowerCase().trim();
        if (s.startsWith("avail")) return 1;
        if (s.startsWith("pend")) return 2;
        if (s.startsWith("sold")) return 3;
        return 4;
    };

    // Reverse to get newest rows first, then sort stably by status priority
    const reversed = vehicles.reverse();
    return [...reversed].sort((a, b) => {
        return statusRank(a.availabilities) - statusRank(b.availabilities);
    });
}

export interface ReservationRecord {
    confirmationNumber: string;
    timestamp: string;
    carId: string;
    carTitle: string;
    rentalRate: number;
    discount: number;
    couponCode?: string;
    couponDiscount?: number;
    estimatedTotal: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    age: string;
    residency: string;
    pickupLocation: string;
    pickupDate: string;
    pickupTime: string;
    returnLocation: string;
    returnDate: string;
    returnTime: string;
    paymentOption: string;
    paymentStatus: string;
    reservationStatus?: string;
    notes: string;
    amountReceived?: number;
    // Joined vehicle details
    vehicle?: DetailedVehicle;
}

export const RESERVATION_SHEET_CSV_URL = "/sheet-csv?sheet=Reservation";

export async function fetchAllReservations(): Promise<ReservationRecord[]> {
    const res = await fetch(RESERVATION_SHEET_CSV_URL);
    if (!res.ok) {
        throw new Error(`Failed to fetch reservations: ${res.statusText}`);
    }
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim());
    const getIndex = (name: string): number => {
        return headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
    };

    const confIdx = getIndex("Confirmation Number");
    const timestampIdx = getIndex("Timestamp");
    const carIdIdx = getIndex("Car ID");
    const carTitleIdx = getIndex("Car Title");
    const rentalRateIdx = getIndex("Rental Rate");
    const discountIdx = getIndex("Discount");
    const couponCodeIdx =
        getIndex("Coupon Code") !== -1
            ? getIndex("Coupon Code")
            : getIndex("Coupon");
    const couponDiscountIdx = getIndex("Coupon Discount");
    let estTotalIdx = getIndex("Estimated Total");
    if (estTotalIdx === -1) {
        estTotalIdx = getIndex("Total Estimate");
    }
    const firstNameIdx = getIndex("First Name");
    const lastNameIdx = getIndex("Last Name");
    const emailIdx = getIndex("Email");
    const phoneIdx =
        getIndex("Mobile Phone") !== -1
            ? getIndex("Mobile Phone")
            : getIndex("Phone");
    const ageIdx = getIndex("Age");
    const residencyIdx = getIndex("Residency");
    const pickupLocIdx = getIndex("Pickup Location");
    const pickupDateIdx = getIndex("Pickup Date");
    const pickupTimeIdx =
        getIndex("Pickup Time (EST)") !== -1
            ? getIndex("Pickup Time (EST)")
            : getIndex("Pickup Time");
    const returnLocIdx = getIndex("Return Location");
    const returnDateIdx = getIndex("Return Date");
    const returnTimeIdx =
        getIndex("Return Time (EST)") !== -1
            ? getIndex("Return Time (EST)")
            : getIndex("Return Time");
    const paymentOptionIdx = getIndex("Payment Option");
    const paymentStatusIdx = getIndex("Payment Status");
    const resStatusIdx =
        getIndex("Reservation Status") !== -1
            ? getIndex("Reservation Status")
            : getIndex("Status");
    const notesIdx =
        getIndex("Special Notes") !== -1
            ? getIndex("Special Notes")
            : getIndex("Notes");
    const amountReceivedIdx = getIndex("Amount Received");

    const reservations: ReservationRecord[] = [];

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;

        const confirmationNumber =
            confIdx !== -1 ? row[confIdx]?.trim() || `RES-${i}` : `RES-${i}`;
        const carId = carIdIdx !== -1 ? row[carIdIdx]?.trim() || "" : "";

        if (!confirmationNumber && !carId) continue;

        const rentalRate =
            rentalRateIdx !== -1
                ? parseFloat(row[rentalRateIdx]?.replace(/[^0-9.]/g, "") || "0")
                : 0;
        const discount =
            discountIdx !== -1
                ? parseFloat(row[discountIdx]?.replace(/[^0-9.]/g, "") || "0")
                : 0;
        const couponCode =
            couponCodeIdx !== -1 ? row[couponCodeIdx]?.trim() || "" : "";
        const couponDiscount =
            couponDiscountIdx !== -1
                ? parseFloat(
                      row[couponDiscountIdx]?.replace(/[^0-9.]/g, "") || "0",
                  )
                : 0;
        const estimatedTotal =
            estTotalIdx !== -1
                ? parseFloat(row[estTotalIdx]?.replace(/[^0-9.]/g, "") || "0")
                : 0;

        const rawPaymentStatus =
            paymentStatusIdx !== -1 ? row[paymentStatusIdx]?.trim() || "" : "";
        let paymentStatus = "Pending";
        const plower = rawPaymentStatus.toLowerCase();
        if (plower.includes("partial")) {
            paymentStatus = "Partial";
        } else if (plower.includes("paid") && !plower.includes("unpaid")) {
            paymentStatus = "Paid";
        } else if (plower.includes("unpaid")) {
            paymentStatus = "Unpaid";
        } else if (
            plower.includes("pending") ||
            plower.includes("no payment") ||
            !rawPaymentStatus
        ) {
            paymentStatus = "Pending";
        } else {
            paymentStatus = rawPaymentStatus;
        }

        const amountReceived =
            amountReceivedIdx !== -1
                ? parseFloat(
                      row[amountReceivedIdx]?.replace(/[^0-9.]/g, "") || "0",
                  )
                : 0;

        const rawResStatus =
            resStatusIdx !== -1 ? row[resStatusIdx]?.trim() || "" : "";
        let reservationStatus = "Pending";
        const rlower = rawResStatus.toLowerCase();
        if (rlower.includes("cancel")) {
            reservationStatus = "Cancelled";
        } else if (rlower.includes("complet")) {
            reservationStatus = "Completed";
        } else if (rlower.includes("active")) {
            reservationStatus = "Active";
        } else if (rlower.includes("approv")) {
            reservationStatus = "Approved";
        } else if (rlower.includes("decline") || rlower.includes("reject")) {
            reservationStatus = "Declined";
        } else {
            reservationStatus = "Pending";
        }

        reservations.push({
            confirmationNumber,
            timestamp:
                timestampIdx !== -1 ? row[timestampIdx]?.trim() || "" : "",
            carId,
            carTitle: carTitleIdx !== -1 ? row[carTitleIdx]?.trim() || "" : "",
            rentalRate,
            discount,
            couponCode,
            couponDiscount,
            estimatedTotal,
            firstName:
                firstNameIdx !== -1 ? row[firstNameIdx]?.trim() || "" : "",
            lastName: lastNameIdx !== -1 ? row[lastNameIdx]?.trim() || "" : "",
            email: emailIdx !== -1 ? row[emailIdx]?.trim() || "" : "",
            phone: phoneIdx !== -1 ? row[phoneIdx]?.trim() || "" : "",
            age: ageIdx !== -1 ? row[ageIdx]?.trim() || "" : "",
            residency:
                residencyIdx !== -1 ? row[residencyIdx]?.trim() || "" : "",
            pickupLocation:
                pickupLocIdx !== -1 ? row[pickupLocIdx]?.trim() || "" : "",
            pickupDate:
                pickupDateIdx !== -1 ? row[pickupDateIdx]?.trim() || "" : "",
            pickupTime:
                pickupTimeIdx !== -1 ? row[pickupTimeIdx]?.trim() || "" : "",
            returnLocation:
                returnLocIdx !== -1 ? row[returnLocIdx]?.trim() || "" : "",
            returnDate:
                returnDateIdx !== -1 ? row[returnDateIdx]?.trim() || "" : "",
            returnTime:
                returnTimeIdx !== -1 ? row[returnTimeIdx]?.trim() || "" : "",
            paymentOption:
                paymentOptionIdx !== -1
                    ? row[paymentOptionIdx]?.trim() || ""
                    : "",
            paymentStatus,
            reservationStatus,
            notes: notesIdx !== -1 ? row[notesIdx]?.trim() || "" : "",
            amountReceived,
        });
    }

    // Newest reservations first
    return reservations.reverse();
}

/**
 * Trigger backend approval email to Customer and Administrator
 */
export async function sendReservationApprovalEmail(
    reservation: Partial<ReservationRecord>,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const payload = {
            confirmationNumber: reservation.confirmationNumber,
            carId: reservation.carId || "",
            carTitle: reservation.carTitle || "",
            carMake: reservation.vehicle?.make || "",
            carModel: reservation.vehicle?.model || "",
            carYear: reservation.vehicle?.year || "",
            rentalRate: reservation.rentalRate || 0,
            discount: reservation.discount || 0,
            couponCode: reservation.couponCode || "",
            couponDiscount: reservation.couponDiscount || 0,
            estimatedTotal: reservation.estimatedTotal || 0,
            firstName: reservation.firstName || "",
            lastName: reservation.lastName || "",
            email: reservation.email || "",
            phone: reservation.phone || "",
            age: reservation.age || "",
            residency: reservation.residency || "",
            pickupLocation: reservation.pickupLocation || "",
            pickupDate: reservation.pickupDate || "",
            pickupTime: reservation.pickupTime || "",
            returnLocation: reservation.returnLocation || "",
            returnDate: reservation.returnDate || "",
            returnTime: reservation.returnTime || "",
            paymentOption: reservation.paymentOption || "",
            paymentStatus: reservation.paymentStatus || "Paid",
            reservationStatus: "Approved",
            notes: reservation.notes || "",
        };

        const res = await fetch("/rent/reservations/send-approval-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrfToken,
            },
            body: JSON.stringify(payload),
        });

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send reservation approval email:", err);
        return {
            status: "error",
            message: err?.message || "Failed to send approval email.",
        };
    }
}

export interface AlternativeOfferPayload {
    confirmationNumber: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    // Original car details
    originalCarYear?: string | number;
    originalCarMake?: string;
    originalCarModel?: string;
    originalCarTitle?: string;
    originalEstimatedTotal?: number;
    originalRentalRate?: number;
    // Alternative car details
    alternativeCarId?: string;
    alternativeCarYear?: string | number;
    alternativeCarMake?: string;
    alternativeCarModel?: string;
    alternativeCarTitle?: string;
    alternativeEstimatedTotal?: number;
    alternativeRentalRate?: number;
    priceDifference?: string;
}

/**
 * Trigger backend alternative vehicle offer email to Customer and Administrator
 */
export async function sendAlternativeOfferEmail(
    payload: AlternativeOfferPayload,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const res = await fetch(
            "/rent/reservations/send-alternative-offer-email",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-TOKEN": csrfToken,
                },
                body: JSON.stringify(payload),
            },
        );

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send alternative offer email:", err);
        return {
            status: "error",
            message: err?.message || "Failed to send alternative offer email.",
        };
    }
}

export interface CancellationEmailPayload {
    confirmationNumber: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    carYear?: string | number;
    carMake?: string;
    carModel?: string;
    carTitle?: string;
    pickupDate?: string;
    cancellationDate?: string;
}

/**
 * Trigger backend cancellation confirmation email to Customer and Administrator
 */
export async function sendReservationCancellationEmail(
    payload: CancellationEmailPayload,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const res = await fetch("/rent/reservations/send-cancellation-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrfToken,
            },
            body: JSON.stringify(payload),
        });

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send cancellation email:", err);
        return {
            status: "error",
            message: err?.message || "Failed to send cancellation email.",
        };
    }
}

export interface CompletedEmailPayload {
    confirmationNumber: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    carYear?: string | number;
    carMake?: string;
    carModel?: string;
    carTitle?: string;
    actualReturnDateTime?: string;
    estimatedTotal?: number | string;
    totalEstimate?: number | string;
    rentalRate?: number | string;
    paymentStatus?: string;
}

/**
 * Format current date & time in EST format (e.g. "2026-11-19 01:25 PM EST")
 */
export function formatEstNow(): string {
    try {
        const d = new Date();
        const estStr = d.toLocaleString("en-US", {
            timeZone: "America/New_York",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
        // estStr is e.g. "11/19/2026, 01:25 PM"
        const [datePart, timePart] = estStr.split(", ");
        if (datePart && timePart) {
            const [m, day, y] = datePart.split("/");
            return `${y}-${m}-${day} ${timePart} EST`;
        }
        return `${d.toISOString().split("T")[0]} EST`;
    } catch {
        return `${new Date().toISOString().split("T")[0]} EST`;
    }
}

/**
 * Trigger backend rental completed email to Customer and Administrator
 */
export async function sendReservationCompletedEmail(
    payload: CompletedEmailPayload,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const res = await fetch("/rent/reservations/send-completed-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrfToken,
            },
            body: JSON.stringify(payload),
        });

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send completed email:", err);
        return {
            status: "error",
            message: err?.message || "Failed to send completed email.",
        };
    }
}

export interface PaymentEmailPayload {
    confirmationNumber: string;
    firstName?: string;
    lastName?: string;
    email: string;
    phone?: string;
    amountReceived: number | string;
    paymentOption?: string;
    paymentDate?: string;
    remainingBalance?: number | string;
    estimatedTotal?: number | string;
}

/**
 * Trigger backend payment confirmation email to Customer and Administrator
 */
export async function sendPaymentConfirmationEmail(
    payload: PaymentEmailPayload,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const res = await fetch("/rent/reservations/send-payment-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrfToken,
            },
            body: JSON.stringify(payload),
        });

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send payment confirmation email:", err);
        return {
            status: "error",
            message:
                err?.message || "Failed to send payment confirmation email.",
        };
    }
}

export interface RentalExtendedEmailPayload {
    confirmationNumber: string;
    firstName?: string;
    lastName?: string;
    email: string;
    phone?: string;
    carYear?: string | number;
    carMake?: string;
    carModel?: string;
    carTitle?: string;
    previousReturnDateTime?: string;
    newReturnDateTime?: string;
    additionalDays: number | string;
    extensionCharge: number | string;
    updatedRentalTotal: number | string;
}

/**
 * Trigger backend rental extended confirmation email to Customer and Administrator
 */
export async function sendRentalExtendedEmail(
    payload: RentalExtendedEmailPayload,
): Promise<{ status: string; message: string }> {
    try {
        const csrfToken =
            (
                document.querySelector(
                    'meta[name="csrf-token"]',
                ) as HTMLMetaElement
            )?.content || "";

        const res = await fetch("/rent/reservations/send-extended-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrfToken,
            },
            body: JSON.stringify(payload),
        });

        return await res.json();
    } catch (err: any) {
        console.error("Failed to send rental extended email:", err);
        return {
            status: "error",
            message: err?.message || "Failed to send rental extended email.",
        };
    }
}
