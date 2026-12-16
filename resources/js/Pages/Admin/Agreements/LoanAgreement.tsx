import React, { useEffect, useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import axios from "axios";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

interface VehicleRecord {
    [key: string]: any;
}

export default function LoanAgreement() {
    const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [sendingId, setSendingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Installment Terms Modal State
    const [termsModalCar, setTermsModalCar] = useState<VehicleRecord | null>(
        null,
    );
    const [termsFrequency, setTermsFrequency] = useState<string>(
        "Monthly (1st of month)",
    );
    const [termsEndDate, setTermsEndDate] = useState<string>("");
    const [savingTerms, setSavingTerms] = useState(false);

    const openTermsModal = (car: VehicleRecord) => {
        let freq = String(
            car["Installment Frequency"] || "Monthly (1st of month)",
        ).trim();
        const lower = freq.toLowerCase();
        if (lower === "weekly") freq = "Weekly";
        else if (lower === "biweekly" || lower === "bi-weekly")
            freq = "Biweekly";
        else if (lower === "monthly") freq = "Monthly (1st of month)";

        let endDateVal = "";
        const rawEnd = car["Installment End Date"];
        if (rawEnd) {
            const d = new Date(rawEnd);
            if (!isNaN(d.getTime())) {
                endDateVal = d.toISOString().split("T")[0];
            } else {
                endDateVal = String(rawEnd).trim();
            }
        }

        setTermsFrequency(freq);
        setTermsEndDate(endDateVal);
        setTermsModalCar(car);
    };

    const handleSaveTerms = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!termsModalCar) return;
        const carId = String(termsModalCar["Car ID"] || "").trim();
        setSavingTerms(true);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "save_installment_terms",
                carId,
                frequency: termsFrequency,
                endDate: termsEndDate,
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text:
                        res.data?.message ||
                        `Installment terms updated for Stock # ${carId}.`,
                });
                setTermsModalCar(null);
                await loadVehicles();
            } else {
                setBanner({
                    type: "error",
                    text:
                        res.data?.message ||
                        "Failed to save installment terms.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error saving installment terms.",
            });
        } finally {
            setSavingTerms(false);
        }
    };

    const loadVehicles = async () => {
        setLoading(true);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "get_vehicles",
            });
            const raw = Array.isArray(res.data?.data) ? res.data.data : [];
            setVehicles(raw);
        } catch {
            setBanner({
                type: "error",
                text: "Failed to load vehicle agreement data.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVehicles();
    }, []);

    const handleSendAgreementEmail = async (car: VehicleRecord) => {
        const carId = String(car["Car ID"] || "").trim();
        const clientEmail = String(car["Client Email"] || "").trim();
        const clientName = String(car["CLIENT NAME"] || "").trim();

        if (!clientEmail) {
            setBanner({
                type: "error",
                text: `Client email is missing for Stock # ${carId}.`,
            });
            return;
        }

        setSendingId(carId);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.agreements.sendEmail"), {
                carId,
                clientEmail,
                clientName: clientName || "Client",
                year: car["Year"] || "",
                carName: car["Car Name"] || "",
                model: car["Model"] || "",
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text:
                        res.data?.message ||
                        `Purchase agreement email sent to ${clientEmail}.`,
                });
                await loadVehicles();
            } else {
                setBanner({
                    type: "error",
                    text:
                        res.data?.message || "Failed to send agreement email.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error sending agreement email.",
            });
        } finally {
            setSendingId(null);
        }
    };

    const filteredVehicles = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        return vehicles.filter((v) => {
            if (!q) return true;
            return [
                v["Car ID"],
                v["Year"],
                v["Car Name"],
                v["Model"],
                v["CLIENT NAME"],
                v["Client Email"],
                v["Agreement Status"],
            ].some((val) =>
                String(val || "")
                    .toLowerCase()
                    .includes(q),
            );
        });
    }, [vehicles, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredVehicles.length / rowsPerPage),
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedVehicles = filteredVehicles.slice(
        (safePage - 1) * rowsPerPage,
        safePage * rowsPerPage,
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Loan Agreement Dispatcher
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manage purchasing agreements and email notifications
                            to loan clients.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={loadVehicles}
                        className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm cursor-pointer"
                    >
                        Refresh Data
                    </button>
                </div>
            }
        >
            <Head title="Loan Agreement - Wright Finder Motors Admin" />

            <div className="space-y-5">
                {banner && (
                    <div
                        className={`px-4 py-3 rounded-xl text-xs font-bold border ${
                            banner.type === "success"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            Agreement Dispatcher ({filteredVehicles.length})
                        </h3>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Search all columns..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 w-56"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setCurrentPage(1);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-dark-purple text-white text-[11px] uppercase">
                                    <th className="py-3 px-4">Stock #</th>
                                    <th className="py-3 px-4">
                                        Vehicle Details
                                    </th>
                                    <th className="py-3 px-4">Client Name</th>
                                    <th className="py-3 px-4">Client Email</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Agreement PDF</th>
                                    <th className="py-3 px-4 text-center">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            Loading client agreement details...
                                        </td>
                                    </tr>
                                ) : paginatedVehicles.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No agreement records found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedVehicles.map((car, idx) => {
                                        const carId = String(
                                            car["Car ID"] || "",
                                        ).trim();
                                        const status = String(
                                            car["Agreement Status"] ||
                                                "Pending",
                                        ).trim();
                                        const pdfUrl = String(
                                            car["Agreement PDF Link"] ||
                                                car["Agreement PDF"] ||
                                                "",
                                        ).trim();
                                        const isSigned =
                                            status.toLowerCase() === "signed";
                                        const isSent =
                                            status.toLowerCase() === "sent";

                                        return (
                                            <tr
                                                key={carId || `car-${idx}`}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="py-3 px-4 font-bold text-dark-purple whitespace-nowrap">
                                                    {carId || "—"}
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-slate-800">
                                                    {[
                                                        car["Year"],
                                                        car["Car Name"],
                                                        car["Model"],
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" ") || "—"}
                                                </td>
                                                <td className="py-3 px-4 text-slate-700 font-medium">
                                                    {car["CLIENT NAME"] || "—"}
                                                </td>
                                                <td className="py-3 px-4 text-slate-700 break-all">
                                                    {car["Client Email"] || "—"}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                            isSigned
                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                : isSent
                                                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                                                  : "bg-amber-50 text-amber-700 border-amber-200"
                                                        }`}
                                                    >
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    {pdfUrl ? (
                                                        <a
                                                            href={pdfUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex px-2.5 py-1 rounded-lg bg-purple/10 text-dark-purple font-bold text-[11px] hover:bg-purple/20"
                                                        >
                                                            View PDF
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openTermsModal(
                                                                    car,
                                                                )
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-purple/10 text-dark-purple hover:bg-purple/20 font-bold text-[11px] cursor-pointer"
                                                        >
                                                            Edit Terms
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                sendingId ===
                                                                    carId ||
                                                                !car[
                                                                    "Client Email"
                                                                ]
                                                            }
                                                            onClick={() =>
                                                                handleSendAgreementEmail(
                                                                    car,
                                                                )
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-vivid-red hover:bg-vivid-red/90 text-white font-bold text-[11px] shadow-sm disabled:opacity-40 cursor-pointer"
                                                        >
                                                            {sendingId === carId
                                                                ? "Sending..."
                                                                : isSent
                                                                  ? "Resend Email"
                                                                  : "Send Email"}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {filteredVehicles.length > 0 && (
                        <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                            <div>
                                Showing{" "}
                                <span className="font-bold text-slate-900">
                                    {(safePage - 1) * rowsPerPage + 1}
                                </span>{" "}
                                to{" "}
                                <span className="font-bold text-slate-900">
                                    {Math.min(
                                        safePage * rowsPerPage,
                                        filteredVehicles.length,
                                    )}
                                </span>{" "}
                                of{" "}
                                <span className="font-bold text-slate-900">
                                    {filteredVehicles.length}
                                </span>{" "}
                                entries
                            </div>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage === 1}
                                    onClick={() => setCurrentPage(safePage - 1)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold cursor-pointer"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1.5 rounded-lg bg-dark-purple text-white font-bold">
                                    {safePage} / {totalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={safePage === totalPages}
                                    onClick={() => setCurrentPage(safePage + 1)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Installment Terms Modal */}
            {termsModalCar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-lg font-extrabold text-dark-purple">
                                Installment Terms
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Stock # {termsModalCar["Car ID"]} —{" "}
                                {termsModalCar["CLIENT NAME"] || "Client"}
                            </p>
                        </div>

                        <form onSubmit={handleSaveTerms} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Installment Frequency *
                                </label>
                                <select
                                    value={termsFrequency}
                                    onChange={(e) =>
                                        setTermsFrequency(e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                >
                                    <option value="Weekly">
                                        Weekly (Every 7 days)
                                    </option>
                                    <option value="Biweekly">
                                        Biweekly (Every 14 days)
                                    </option>
                                    <option value="Monthly (1st of month)">
                                        Monthly (1st of month)
                                    </option>
                                    <option value="Monthly (15th of month)">
                                        Monthly (15th of month)
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Installment End Date
                                </label>
                                <input
                                    type="date"
                                    value={termsEndDate}
                                    onChange={(e) =>
                                        setTermsEndDate(e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setTermsModalCar(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingTerms}
                                    className="px-5 py-2 rounded-xl bg-vivid-red hover:bg-vivid-red/90 text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                                >
                                    {savingTerms ? "Saving..." : "Save Terms"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
