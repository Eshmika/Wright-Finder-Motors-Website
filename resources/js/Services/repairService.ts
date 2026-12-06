import { parseCsv, formatDriveImageUrl } from "@/Services/vehicleService";

export interface ServiceCategory {
    id: string;
    name: string;
    icon: string; // SVG code, Drive URL, or identifier
    description?: string;
    status: "Active" | "Inactive";
    serviceCount?: number;
}

export interface RepairService {
    id: string;
    name: string;
    image?: string;
    category: string;
    price: number | string;
    laborTime: string; // e.g. "30 min", "1 hr 30 min"
    description?: string;
    includes: string[]; // Unordered list items
    status: "Active" | "Inactive" | "Built Estimate";
}

export const CATEGORY_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Category";

export const SERVICE_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Service";

export const ESTIMATE_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Estimate";

export const TECHNICIAN_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Technician";

export const TECHNICIAN_BLOCK_TIME_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Technician%20Block%20Time";

export const TECHNICIAN_DAYS_OFF_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Technician%20Set%20Days%20Off%2F%20Holiday";

export const APPOINTMENT_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Appointment";

export const APPOINTMENT_SERVICES_SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/gviz/tq?tqx=out:csv&sheet=Appointment%20Services";

export interface AppointmentServiceItem {
    id: string;
    appointmentId: string;
    serviceId: string;
    serviceName: string;
    description: string;
    category: string;
    qty: number;
    price: number;
    total: number;
}

export interface RepairAppointment {
    id: string;
    timestamp: string;
    year: string;
    make: string;
    model: string;
    mileage: string;
    appointmentDate: string;
    appointmentTime: string;
    fullName: string;
    phone: string;
    email: string;
    serviceLocation: string;
    services: string;
    subtotal: string;
    couponCode: string;
    discount: string;
    tax: string;
    estimatedTotal: string;
    status: string;
    technicianId?: string;
    paymentStatus?: string;
    serviceNote?: string;
    amountPaid?: string;
    lastPaymentDate?: string;
    lastPaymentMethod?: string;
    transactionId?: string;
}

export interface TechnicianBlockTime {
    technicianId: string;
    blockDate: string;
    fromTime: string;
    toTime: string;
}

export interface TechnicianDaysOff {
    technicianId: string;
    type: string;
    startDate: string;
    endDate: string;
}

export interface Technician {
    id: string;
    photo: string;
    name: string;
    phone: string;
    email: string;
    scheduleHours: string;
    workingDays: string;
    breakTime?: string;
    appointmentDuration?: string;
    status: "Active" | "Inactive" | "Deactivated";
    timestamp?: string;
}

export interface EstimateRequest {
    id: string;
    year: string;
    make: string;
    model: string;
    mileage: string;
    servicesNeeded: string;
    additionalDetails: string;
    serviceLocation: string;
    fullName: string;
    email: string;
    phone: string;
    status: string;
    timestamp: string;
    buildEstimate?: string;
    estimatedTotal?: string;
    estimateNote?: string;
}

// Standard preset icons available for quick selection or preview
export const PRESET_CATEGORY_ICONS: {
    [key: string]: { label: string; svg: string; color: string; bg: string };
} = {
    Maintenance: {
        label: "Maintenance",
        color: "text-blue-600",
        bg: "bg-blue-50 border-blue-200",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08v0c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"/></svg>`,
    },
    Brakes: {
        label: "Brakes",
        color: "text-rose-600",
        bg: "bg-rose-50 border-rose-200",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/></svg>`,
    },
    Tires: {
        label: "Tires",
        color: "text-emerald-600",
        bg: "bg-emerald-50 border-emerald-200",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    },
    HVAC: {
        label: "HVAC",
        color: "text-sky-600",
        bg: "bg-sky-50 border-sky-200",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M12 2v20"/><path d="M2 12h20"/><path d="m4.93 4.93 14.14 14.14"/><path d="m19.07 4.93-14.14 14.14"/></svg>`,
    },
    Electrical: {
        label: "Electrical",
        color: "text-purple",
        bg: "bg-purple/10 border-purple/20",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect width="16" height="10" x="4" y="7" rx="2"/><line x1="6" x2="6" y1="4" y2="7"/><line x1="18" x2="18" y1="4" y2="7"/><line x1="8" x2="10" y1="12" y2="12"/><line x1="14" x2="16" y1="12" y2="12"/><line x1="15" x2="15" y1="11" y2="13"/></svg>`,
    },
    Diagnostics: {
        label: "Diagnostics",
        color: "text-amber-600",
        bg: "bg-amber-50 border-amber-200",
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M4 10h16M2 14h20M9 6v12M15 6v12"/></svg>`,
    },
};

// Default fallback categories if sheet is initial/empty
export const DEFAULT_CATEGORIES: ServiceCategory[] = [];

export async function fetchAllCategories(): Promise<ServiceCategory[]> {
    try {
        const res = await fetch(CATEGORY_SHEET_CSV_URL);
        if (!res.ok) {
            return DEFAULT_CATEGORIES;
        }
        const text = await res.text();
        if (
            text.includes("<!DOCTYPE html") ||
            text.includes("<html") ||
            text.trim().length === 0
        ) {
            return DEFAULT_CATEGORIES;
        }
        const rows = parseCsv(text);
        if (rows.length < 2) return DEFAULT_CATEGORIES;

        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));

        const idIdx = getIdx("id");
        const nameIdx = getIdx("name");
        const iconIdx = getIdx("icon");
        const descIdx = getIdx("desc");
        const statusIdx = getIdx("status");

        const sheetCategories: ServiceCategory[] = [];
        const seenNames = new Set<string>();

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length === 0) continue;
            const name = nameIdx !== -1 ? row[nameIdx]?.trim() : row[1]?.trim();
            if (!name) continue;

            const id =
                idIdx !== -1 && row[idIdx]?.trim()
                    ? row[idIdx].trim()
                    : `CAT-${i}`;
            const icon = iconIdx !== -1 ? row[iconIdx]?.trim() || name : name;
            const description = descIdx !== -1 ? row[descIdx]?.trim() : "";
            const rawStatus =
                statusIdx !== -1 ? row[statusIdx]?.trim() : "Active";
            const status: "Active" | "Inactive" =
                rawStatus.toLowerCase().includes("inact") ||
                rawStatus.toLowerCase() === "false"
                    ? "Inactive"
                    : "Active";

            seenNames.add(name.toLowerCase());
            sheetCategories.push({ id, name, icon, description, status });
        }

        // Include default preset categories if not already present in the sheet
        const mergedCategories: ServiceCategory[] = [...sheetCategories];
        for (const defCat of DEFAULT_CATEGORIES) {
            if (!seenNames.has(defCat.name.toLowerCase())) {
                mergedCategories.push(defCat);
            }
        }

        return mergedCategories.length > 0
            ? mergedCategories
            : DEFAULT_CATEGORIES;
    } catch {
        return DEFAULT_CATEGORIES;
    }
}

export async function fetchAllServices(): Promise<RepairService[]> {
    try {
        const res = await fetch(SERVICE_SHEET_CSV_URL);
        if (!res.ok) {
            return [];
        }
        const text = await res.text();
        if (
            text.includes("<!DOCTYPE html") ||
            text.includes("<html") ||
            text.trim().length === 0
        ) {
            return [];
        }
        const rows = parseCsv(text);
        if (rows.length < 2) return [];

        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));

        const idIdx = getIdx("id");
        const nameIdx =
            getIdx("service name") !== -1
                ? getIdx("service name")
                : getIdx("name");
        const imageIdx = getIdx("image");
        const catIdx = getIdx("category");
        const priceIdx = getIdx("price");
        const laborIdx = getIdx("labor");
        const descIdx = getIdx("desc");
        const incIdx = getIdx("include");
        const statusIdx = getIdx("status");

        const list: RepairService[] = [];
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length === 0) continue;
            const name = nameIdx !== -1 ? row[nameIdx]?.trim() : row[1]?.trim();
            if (!name) continue;

            const id =
                idIdx !== -1 && row[idIdx]?.trim()
                    ? row[idIdx].trim()
                    : `SRV-${i}`;
            const rawImage = imageIdx !== -1 ? row[imageIdx]?.trim() : "";
            const image = formatDriveImageUrl(rawImage);
            const category =
                catIdx !== -1 ? row[catIdx]?.trim() : "Maintenance";
            const price = priceIdx !== -1 ? row[priceIdx]?.trim() : "0";
            const laborTime =
                laborIdx !== -1 ? row[laborIdx]?.trim() : "30 min";
            const description = descIdx !== -1 ? row[descIdx]?.trim() : "";
            const rawIncludes = incIdx !== -1 ? row[incIdx]?.trim() : "";
            const includes = rawIncludes
                ? rawIncludes
                      .split("\n")
                      .map((s) => s.replace(/^[•\-\*]\s*/, "").trim())
                      .filter(Boolean)
                : [];
            const rawStatus =
                statusIdx !== -1 ? row[statusIdx]?.trim() : "Active";
            const status: "Active" | "Inactive" =
                rawStatus.toLowerCase().includes("inact") ||
                rawStatus.toLowerCase() === "false"
                    ? "Inactive"
                    : "Active";

            list.push({
                id,
                name,
                image,
                category,
                price,
                laborTime,
                description,
                includes,
                status,
            });
        }
        return list;
    } catch {
        return [];
    }
}

export function expandYearsSold(yearsSold: string): string[] {
    if (!yearsSold) return [];
    const set = new Set<string>();
    const currentYear = new Date().getFullYear();

    // Match ranges like 2017-2026, 2017–2026, 2017—2026, 2017 to 2026, 2017-Present
    const rangeRegex =
        /\b((?:19|20)\d{2})\s*(?:-|–|—|to)\s*((?:19|20)\d{2}|present)\b/gi;
    let match: RegExpExecArray | null;
    while ((match = rangeRegex.exec(yearsSold)) !== null) {
        const start = Number(match[1]);
        const end =
            match[2].toLowerCase() === "present"
                ? currentYear
                : Number(match[2]);
        const min = Math.min(start, end);
        const max = Math.max(start, end);
        for (let y = min; y <= max; y++) {
            set.add(String(y));
        }
    }

    // Also include any standalone 4-digit years
    const singleMatches = yearsSold.match(/\b(19|20)\d{2}\b/g);
    if (singleMatches) {
        singleMatches.forEach((y) => set.add(y));
    }

    return Array.from(set);
}

export async function fetchAllEstimates(): Promise<EstimateRequest[]> {
    try {
        const res = await fetch(ESTIMATE_SHEET_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (
            text.includes("<!DOCTYPE html") ||
            text.includes("<html") ||
            text.trim().length === 0
        ) {
            return [];
        }
        const rows = parseCsv(text);
        if (rows.length < 2) return [];

        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));

        const idIdx = getIdx("id");
        const yearIdx = getIdx("year");
        const makeIdx = getIdx("make");
        const modelIdx = getIdx("model");
        const mileageIdx = getIdx("mileage");
        const servicesIdx = getIdx("service");
        const detailsIdx = getIdx("detail");
        const locationIdx = getIdx("location");
        const nameIdx = getIdx("name");
        const emailIdx = getIdx("email");
        const phoneIdx = getIdx("phone");
        const statusIdx = getIdx("status");
        const timestampIdx = getIdx("timestamp");
        const dateIdx = timestampIdx !== -1 ? timestampIdx : getIdx("date");
        const buildIdx = getIdx("build estimate");
        const totalIdx = getIdx("estimated total");
        const noteIdx = getIdx("estimate note");

        const list: EstimateRequest[] = [];
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length === 0) continue;
            const id =
                idIdx !== -1 ? row[idIdx]?.trim() || "" : row[0]?.trim() || "";
            const fullName = nameIdx !== -1 ? row[nameIdx]?.trim() || "" : "";
            if (!id && !fullName) continue;

            list.push({
                id: id || `EST-${i}`,
                year: yearIdx !== -1 ? row[yearIdx]?.trim() || "" : "",
                make: makeIdx !== -1 ? row[makeIdx]?.trim() || "" : "",
                model: modelIdx !== -1 ? row[modelIdx]?.trim() || "" : "",
                mileage: mileageIdx !== -1 ? row[mileageIdx]?.trim() || "" : "",
                servicesNeeded:
                    servicesIdx !== -1 ? row[servicesIdx]?.trim() || "" : "",
                additionalDetails:
                    detailsIdx !== -1 ? row[detailsIdx]?.trim() || "" : "",
                serviceLocation:
                    locationIdx !== -1 ? row[locationIdx]?.trim() || "" : "",
                fullName,
                email: emailIdx !== -1 ? row[emailIdx]?.trim() || "" : "",
                phone: phoneIdx !== -1 ? row[phoneIdx]?.trim() || "" : "",
                status:
                    statusIdx !== -1 && row[statusIdx]?.trim()
                        ? row[statusIdx].trim()
                        : "New",
                timestamp: dateIdx !== -1 ? row[dateIdx]?.trim() || "" : "",
                buildEstimate:
                    buildIdx !== -1 ? row[buildIdx]?.trim() || "" : "",
                estimatedTotal:
                    totalIdx !== -1 ? row[totalIdx]?.trim() || "" : "",
                estimateNote: noteIdx !== -1 ? row[noteIdx]?.trim() || "" : "",
            });
        }
        return list.reverse();
    } catch {
        return [];
    }
}

export async function fetchAllTechnicians(): Promise<Technician[]> {
    try {
        const res = await fetch(TECHNICIAN_SHEET_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (
            text.includes("<!DOCTYPE html") ||
            text.includes("<html") ||
            text.trim().length === 0
        ) {
            return [];
        }
        const rows = parseCsv(text);
        if (rows.length < 2) return [];

        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));

        const idIdx = getIdx("id");
        const photoIdx = getIdx("photo");
        const nameIdx = getIdx("name");
        const phoneIdx = getIdx("phone");
        const emailIdx = getIdx("email");
        const scheduleIdx = getIdx("schedule");
        const daysIdx = getIdx("working");
        const breakIdx = getIdx("break");
        const durationIdx = getIdx("duration");
        const statusIdx = getIdx("status");
        const tsIdx = getIdx("timestamp");

        const list: Technician[] = [];
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.length === 0) continue;
            const name = nameIdx !== -1 ? row[nameIdx]?.trim() || "" : "";
            if (!name) continue;

            const rawStatus =
                statusIdx !== -1
                    ? row[statusIdx]?.trim() || "Active"
                    : "Active";
            const lowerStatus = rawStatus.toLowerCase();
            const status: "Active" | "Inactive" | "Deactivated" =
                lowerStatus === "deactivated"
                    ? "Deactivated"
                    : lowerStatus === "inactive"
                      ? "Inactive"
                      : "Active";

            list.push({
                id:
                    idIdx !== -1
                        ? row[idIdx]?.trim() || `TECH-${i}`
                        : `TECH-${i}`,
                photo: photoIdx !== -1 ? row[photoIdx]?.trim() || "" : "",
                name,
                phone: phoneIdx !== -1 ? row[phoneIdx]?.trim() || "" : "",
                email: emailIdx !== -1 ? row[emailIdx]?.trim() || "" : "",
                scheduleHours:
                    scheduleIdx !== -1 ? row[scheduleIdx]?.trim() || "" : "",
                workingDays: daysIdx !== -1 ? row[daysIdx]?.trim() || "" : "",
                breakTime: breakIdx !== -1 ? row[breakIdx]?.trim() || "" : "",
                appointmentDuration:
                    durationIdx !== -1 ? row[durationIdx]?.trim() || "" : "",
                status,
                timestamp: tsIdx !== -1 ? row[tsIdx]?.trim() || "" : "",
            });
        }
        return list.reverse();
    } catch {
        return [];
    }
}

function parseTimeToMinutes(timeStr: string): number | null {
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const mins = parseInt(match[2], 10);
    const period = match[3].toUpperCase();
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return hours * 60 + mins;
}

export async function fetchTechnicianBlockTimes(): Promise<
    TechnicianBlockTime[]
> {
    try {
        const res = await fetch(TECHNICIAN_BLOCK_TIME_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (text.includes("<html") || !text.trim()) return [];
        const rows = parseCsv(text);
        if (rows.length < 2) return [];
        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const idIdx = headers.findIndex((h) => h.includes("technician id"));
        const dateIdx = headers.findIndex((h) => h.includes("block date"));
        const fromIdx = headers.findIndex((h) => h.includes("from"));
        const toIdx = headers.findIndex((h) => h.includes("to"));
        return rows.slice(1).map((r) => ({
            technicianId: idIdx !== -1 ? r[idIdx]?.trim() || "" : "",
            blockDate: dateIdx !== -1 ? r[dateIdx]?.trim() || "" : "",
            fromTime: fromIdx !== -1 ? r[fromIdx]?.trim() || "" : "",
            toTime: toIdx !== -1 ? r[toIdx]?.trim() || "" : "",
        }));
    } catch {
        return [];
    }
}

export async function fetchTechnicianDaysOff(): Promise<TechnicianDaysOff[]> {
    try {
        const res = await fetch(TECHNICIAN_DAYS_OFF_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (text.includes("<html") || !text.trim()) return [];
        const rows = parseCsv(text);
        if (rows.length < 2) return [];
        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const idIdx = headers.findIndex((h) => h.includes("technician id"));
        const typeIdx = headers.findIndex((h) => h.includes("type"));
        const startIdx = headers.findIndex((h) => h.includes("start date"));
        const endIdx = headers.findIndex((h) => h.includes("end date"));
        return rows.slice(1).map((r) => ({
            technicianId: idIdx !== -1 ? r[idIdx]?.trim() || "" : "",
            type: typeIdx !== -1 ? r[typeIdx]?.trim() || "" : "",
            startDate: startIdx !== -1 ? r[startIdx]?.trim() || "" : "",
            endDate: endIdx !== -1 ? r[endIdx]?.trim() || "" : "",
        }));
    } catch {
        return [];
    }
}

export function isTechnicianCurrentlyUnavailable(
    technicianId: string,
    blockTimes: TechnicianBlockTime[],
    daysOff: TechnicianDaysOff[],
): boolean {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const targetId = technicianId.trim().toLowerCase();

    for (const d of daysOff) {
        if (d.technicianId.trim().toLowerCase() !== targetId) continue;
        if (!d.startDate) continue;
        if (d.type === "Date Range" && d.endDate) {
            if (today >= d.startDate && today <= d.endDate) return true;
        } else if (today === d.startDate) {
            return true;
        }
    }

    for (const b of blockTimes) {
        if (b.technicianId.trim().toLowerCase() !== targetId) continue;
        if (b.blockDate !== today) continue;
        const fromMins = parseTimeToMinutes(b.fromTime);
        const toMins = parseTimeToMinutes(b.toTime);
        if (
            fromMins !== null &&
            toMins !== null &&
            nowMinutes >= fromMins &&
            nowMinutes < toMins
        ) {
            return true;
        }
    }

    return false;
}

export async function fetchAllAppointments(): Promise<RepairAppointment[]> {
    try {
        const res = await fetch(APPOINTMENT_SHEET_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (text.includes("<html") || !text.trim()) return [];
        const rows = parseCsv(text);
        if (rows.length < 2) return [];
        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));
        return rows.slice(1).map((r) => ({
            id: r[getIdx("appointment id")]?.trim() || "",
            timestamp: r[getIdx("timestamp")]?.trim() || "",
            year: r[getIdx("year")]?.trim() || "",
            make: r[getIdx("make")]?.trim() || "",
            model: r[getIdx("model")]?.trim() || "",
            mileage: r[getIdx("mileage")]?.trim() || "",
            appointmentDate: r[getIdx("appointment date")]?.trim() || "",
            appointmentTime: r[getIdx("appointment time")]?.trim() || "",
            fullName: r[getIdx("full name")]?.trim() || "",
            phone: r[getIdx("phone")]?.trim() || "",
            email: r[getIdx("email")]?.trim() || "",
            serviceLocation: r[getIdx("service location")]?.trim() || "",
            services: r[getIdx("services")]?.trim() || "",
            subtotal: r[getIdx("subtotal")]?.trim() || "0",
            couponCode: r[getIdx("coupon")]?.trim() || "",
            discount: r[getIdx("discount")]?.trim() || "0",
            tax: r[getIdx("tax")]?.trim() || "0",
            estimatedTotal: r[getIdx("estimated total")]?.trim() || "0",
            status: r[getIdx("status")]?.trim() || "Pending",
            technicianId: r[getIdx("technician id")]?.trim() || "",
            paymentStatus: r[getIdx("payment status")]?.trim() || "Unpaid",
            serviceNote: r[getIdx("service note")]?.trim() || "",
            amountPaid: r[getIdx("amount paid")]?.trim() || "0",
            lastPaymentDate: r[getIdx("last payment date")]?.trim() || "",
            lastPaymentMethod: r[getIdx("last payment method")]?.trim() || "",
            transactionId: r[getIdx("transaction id")]?.trim() || "",
        }));
    } catch {
        return [];
    }
}

export async function fetchAppointmentServices(
    appointmentId?: string,
): Promise<AppointmentServiceItem[]> {
    try {
        const res = await fetch(APPOINTMENT_SERVICES_SHEET_CSV_URL);
        if (!res.ok) return [];
        const text = await res.text();
        if (text.includes("<html") || !text.trim()) return [];
        const rows = parseCsv(text);
        if (rows.length < 2) return [];
        const headers = rows[0].map((h) => h.trim().toLowerCase());
        const getIdx = (name: string) =>
            headers.findIndex((h) => h.includes(name));
        const items: AppointmentServiceItem[] = rows
            .slice(1)
            .map((r, idx) => {
                const qty = parseFloat(r[getIdx("qty")]?.trim() || "1") || 1;
                const price =
                    parseFloat(
                        (r[getIdx("price")]?.trim() || "0").replace(
                            /[^0-9.]/g,
                            "",
                        ),
                    ) || 0;
                const totalRaw = r[getIdx("total")]?.trim();
                const total = totalRaw
                    ? parseFloat(totalRaw.replace(/[^0-9.]/g, "")) || qty * price
                    : qty * price;
                return {
                    id:
                        r[getIdx("appointment service id")]?.trim() ||
                        `as-${idx}`,
                    appointmentId: r[getIdx("appointment id")]?.trim() || "",
                    serviceId: r[getIdx("service id")]?.trim() || "",
                    serviceName: r[getIdx("service name")]?.trim() || "",
                    description: r[getIdx("description")]?.trim() || "",
                    category: r[getIdx("category")]?.trim() || "Other",
                    qty,
                    price,
                    total,
                };
            })
            .filter((item) => item.appointmentId && item.serviceName);

        if (appointmentId) {
            return items.filter(
                (i) =>
                    i.appointmentId.toLowerCase() ===
                    appointmentId.trim().toLowerCase(),
            );
        }
        return items;
    } catch {
        return [];
    }
}

export function getAvailableTechniciansForSlot(
    dateStr: string,
    timeSlot: string,
    technicians: Technician[],
    blockTimes: TechnicianBlockTime[],
    daysOff: TechnicianDaysOff[],
    appointments: RepairAppointment[],
): Technician[] {
    if (!dateStr || !timeSlot) return [];
    const slotMins = parseTimeToMinutes(timeSlot);
    if (slotMins === null) return [];

    // Weekday name from YYYY-MM-DD
    const [y, m, d] = dateStr.split("-").map(Number);
    const dateObj = new Date(y, (m || 1) - 1, d || 1);
    const weekdayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];
    const weekday = weekdayNames[dateObj.getDay()].toLowerCase();

    return technicians.filter((tech) => {
        // 1. Must be Active
        if ((tech.status || "").toLowerCase() !== "active") return false;

        const techIdLower = tech.id.trim().toLowerCase();

        // 2. Must include weekday in Working Days
        if (tech.workingDays) {
            const days = tech.workingDays
                .split(",")
                .map((s) => s.trim().toLowerCase());
            if (!days.includes(weekday)) return false;
        }

        // 3. Check Set Days Off / Holiday
        for (const off of daysOff) {
            if (off.technicianId.trim().toLowerCase() !== techIdLower) continue;
            if (!off.startDate) continue;
            if (off.type === "Date Range" && off.endDate) {
                if (dateStr >= off.startDate && dateStr <= off.endDate) {
                    return false;
                }
            } else if (dateStr === off.startDate) {
                return false;
            }
        }

        // 4. Check Schedule Hours (From <= slot < To)
        if (tech.scheduleHours && tech.scheduleHours.includes("-")) {
            const [fromStr, toStr] = tech.scheduleHours.split("-");
            const fromMins = parseTimeToMinutes(fromStr);
            const toMins = parseTimeToMinutes(toStr);
            if (
                fromMins !== null &&
                toMins !== null &&
                (slotMins < fromMins || slotMins >= toMins)
            ) {
                return false;
            }
        }

        // 5. Check Break Time (not within breakFrom <= slot < breakTo)
        if (tech.breakTime && tech.breakTime.includes("-")) {
            const [bFromStr, bToStr] = tech.breakTime.split("-");
            const bFromMins = parseTimeToMinutes(bFromStr);
            const bToMins = parseTimeToMinutes(bToStr);
            if (
                bFromMins !== null &&
                bToMins !== null &&
                slotMins >= bFromMins &&
                slotMins < bToMins
            ) {
                return false;
            }
        }

        // 6. Check Technician Block Time
        for (const blk of blockTimes) {
            if (blk.technicianId.trim().toLowerCase() !== techIdLower) continue;
            if (blk.blockDate !== dateStr) continue;
            const blkFrom = parseTimeToMinutes(blk.fromTime);
            const blkTo = parseTimeToMinutes(blk.toTime);
            if (
                blkFrom !== null &&
                blkTo !== null &&
                slotMins >= blkFrom &&
                slotMins < blkTo
            ) {
                return false;
            }
        }

        // 7. Check existing non-cancelled appointments for this technician at same date & time
        for (const apt of appointments) {
            const aptStatus = (apt.status || "").toLowerCase();
            if (aptStatus === "cancelled" || aptStatus === "canceled") continue;
            if (
                (apt.technicianId || "").trim().toLowerCase() === techIdLower &&
                apt.appointmentDate === dateStr &&
                apt.appointmentTime.trim().toLowerCase() ===
                    timeSlot.trim().toLowerCase()
            ) {
                return false;
            }
        }

        return true;
    });
}
