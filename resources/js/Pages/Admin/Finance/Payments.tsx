import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { fetchAllVehicles } from "@/Services/vehicleService";
import DeleteConfirmModal from "@/Components/Admin/DeleteConfirmModal";

type VehicleItem = Awaited<ReturnType<typeof fetchAllVehicles>>[number];

interface PaymentRow {
    rowNumber: number;
    [key: string]: any;
}

const PAYMENT_OPTIONS = [
    "Bank deposit",
    "In person cash",
    "Zelle/Cashapp/Apple Pay etc",
    "Check",
    "Cashier check/Money order",
    "Credit card",
];

const getVal = (row: PaymentRow, ...keys: string[]): string => {
    for (const k of keys) {
        if (
            row[k] !== undefined &&
            row[k] !== null &&
            String(row[k]).trim() !== ""
        ) {
            return String(row[k]).trim();
        }
        const foundKey = Object.keys(row).find(
            (rk) => rk.trim().toLowerCase() === k.toLowerCase(),
        );
        if (foundKey && row[foundKey] !== undefined && row[foundKey] !== null) {
            return String(row[foundKey]).trim();
        }
    }
    return "";
};

export default function Payments() {
    const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
    const [rows, setRows] = useState<PaymentRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const [editingRow, setEditingRow] = useState<number | null>(null);
    const [payCarId, setPayCarId] = useState("");
    const [payCarName, setPayCarName] = useState("");
    const [payCarModel, setPayCarModel] = useState("");
    const [payCarYear, setPayCarYear] = useState("");
    const [payClientName, setPayClientName] = useState("");
    const [payDate, setPayDate] = useState(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [payOption, setPayOption] = useState("");
    const [payAmount, setPayAmount] = useState("");
    const [payNotes, setPayNotes] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [deleteTarget, setDeleteTarget] = useState<PaymentRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [vehList, payRes] = await Promise.all([
                fetchAllVehicles().catch(() => []),
                axios.post(route("admin.finance.proxy"), {
                    action: "get_payments",
                }),
            ]);
            setVehicles(vehList);
            if (
                payRes.data?.status === "success" &&
                Array.isArray(payRes.data.data)
            ) {
                setRows([...payRes.data.data].reverse());
            } else {
                setRows([]);
            }
        } catch (err) {
            console.error("Failed to load payments:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCarSelect = (selectedId: string) => {
        setPayCarId(selectedId);
        const found = vehicles.find(
            (v) =>
                v.id.trim().toLowerCase() === selectedId.trim().toLowerCase(),
        );
        if (found) {
            setPayCarName(found.make || "");
            setPayCarModel(found.model || "");
            setPayCarYear(found.year ? String(found.year) : "");
        } else {
            setPayCarName("");
            setPayCarModel("");
            setPayCarYear("");
        }
    };

    const resetForm = () => {
        setEditingRow(null);
        setPayCarId("");
        setPayCarName("");
        setPayCarModel("");
        setPayCarYear("");
        setPayClientName("");
        setPayDate(new Date().toISOString().slice(0, 10));
        setPayOption("");
        setPayAmount("");
        setPayNotes("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: editingRow ? "update_payment" : "save_payment",
                rowNumber: editingRow,
                carId: payCarId,
                carName: payCarName,
                carModel: payCarModel,
                carYear: payCarYear,
                clientName: payClientName,
                paymentDate: payDate,
                paymentOption: payOption,
                amount: payAmount,
                notes: payNotes,
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: editingRow
                        ? "Payment updated successfully."
                        : "New payment logged successfully.",
                });
                resetForm();
                await loadData();
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to save payment.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text: err?.response?.data?.message || "Error saving payment.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (row: PaymentRow) => {
        setEditingRow(row.rowNumber);
        setPayCarId(getVal(row, "Car ID", "Stock #", "payCarId"));
        setPayCarName(getVal(row, "Car Name", "payCarName"));
        setPayCarModel(getVal(row, "Car Model", "Model", "payCarModel"));
        setPayCarYear(getVal(row, "Car Year", "Year", "payCarYear"));
        setPayClientName(getVal(row, "Client Name", "payClientName"));
        setPayDate(getVal(row, "Payment Date", "Date", "payDate"));
        setPayOption(
            getVal(
                row,
                "PAYMENT OPTION / NOTES",
                "Payment Option",
                "PAYMENT OPTION",
                "payOption",
            ),
        );
        setPayAmount(
            getVal(row, "Amount", "Amount ($)", "payAmount").replace(
                /[^0-9.]/g,
                "",
            ),
        );
        setPayNotes(getVal(row, "Notes", "payNotes"));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await axios.post(route("admin.finance.proxy"), {
                action: "delete_payment",
                rowNumber: deleteTarget.rowNumber,
            });
            setBanner({ type: "success", text: "Payment deleted." });
            setDeleteTarget(null);
            await loadData();
        } catch {
            setBanner({ type: "error", text: "Failed to delete payment." });
        } finally {
            setDeleting(false);
        }
    };

    const filteredRows = useMemo(() => {
        if (!searchQuery.trim()) return rows;
        const q = searchQuery.trim().toLowerCase();
        return rows.filter((r) =>
            Object.values(r).some((v) =>
                String(v || "")
                    .toLowerCase()
                    .includes(q),
            ),
        );
    }, [rows, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRows.length / itemsPerPage),
    );
    const paginatedRows = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredRows.slice(start, start + itemsPerPage);
    }, [filteredRows, currentPage]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Payment Management
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Seamlessly log, track, and monitor incoming client
                            payments.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={loadData}
                        className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm cursor-pointer"
                    >
                        Refresh Data
                    </button>
                </div>
            }
        >
            <Head title="Payment Management - Wright Finder Motors Admin" />

            <div className="space-y-5">
                {banner && (
                    <div
                        className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                            banner.type === "success"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-red-50 border-red-200 text-vivid-red"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm flex items-center justify-between">
                        <span>
                            {editingRow
                                ? `Edit Payment (Row #${editingRow})`
                                : "Log New Payment"}
                        </span>
                        <span className="text-[11px] bg-white/15 px-2.5 py-0.5 rounded-full">
                            Auto-matching enabled
                        </span>
                    </div>
                    <form onSubmit={handleSubmit} className="p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Stock #{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    required
                                    value={payCarId}
                                    onChange={(e) =>
                                        handleCarSelect(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">Select Stock #...</option>
                                    {vehicles.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.id} - {v.year} {v.make} {v.model}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Car Name
                                </label>
                                <input
                                    type="text"
                                    readOnly
                                    value={payCarName}
                                    placeholder="Auto-filled"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Car Model
                                </label>
                                <input
                                    type="text"
                                    readOnly
                                    value={payCarModel}
                                    placeholder="Auto-filled"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Car Year
                                </label>
                                <input
                                    type="text"
                                    readOnly
                                    value={payCarYear}
                                    placeholder="Auto-filled"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Client Name{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={payClientName}
                                    onChange={(e) =>
                                        setPayClientName(e.target.value)
                                    }
                                    placeholder="Enter Client Name..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Payment Date{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={payDate}
                                    onChange={(e) => setPayDate(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Payment Option{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    required
                                    value={payOption}
                                    onChange={(e) =>
                                        setPayOption(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">Select Option...</option>
                                    {PAYMENT_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Amount ($){" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={payAmount}
                                    onChange={(e) =>
                                        setPayAmount(e.target.value)
                                    }
                                    placeholder="0.00"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-4">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Notes
                                </label>
                                <input
                                    type="text"
                                    value={payNotes}
                                    onChange={(e) =>
                                        setPayNotes(e.target.value)
                                    }
                                    placeholder="Additional notes..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                            {editingRow && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2 rounded-xl bg-red-50 text-vivid-red text-xs font-bold hover:bg-red-100 cursor-pointer mr-auto"
                                >
                                    Cancel Edit
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                            >
                                Clear
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                            >
                                {saving
                                    ? "Saving..."
                                    : editingRow
                                      ? "Update Payment"
                                      : "Save Payment"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Payments History Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            All Payments History ({filteredRows.length})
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
                                    <th className="py-3 px-4">Car Model</th>
                                    <th className="py-3 px-4">Stock #</th>
                                    <th className="py-3 px-4">Client Name</th>
                                    <th className="py-3 px-4">
                                        Payment Option
                                    </th>
                                    <th className="py-3 px-4">Notes</th>
                                    <th className="py-3 px-4 text-right">
                                        Amount
                                    </th>
                                    <th className="py-3 px-4">Payment Date</th>
                                    <th className="py-3 px-4 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            Loading payments...
                                        </td>
                                    </tr>
                                ) : paginatedRows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No payment records found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedRows.map((row) => (
                                        <tr
                                            key={row.rowNumber}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="py-3 px-4 font-semibold text-slate-800">
                                                {getVal(
                                                    row,
                                                    "Car Model",
                                                    "Model",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4 font-bold text-dark-purple">
                                                {getVal(
                                                    row,
                                                    "Car ID",
                                                    "Stock #",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700 font-semibold">
                                                {getVal(row, "Client Name") ||
                                                    "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                                {getVal(
                                                    row,
                                                    "PAYMENT OPTION / NOTES",
                                                    "Payment Option",
                                                    "PAYMENT OPTION",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-600 max-w-xs">
                                                {getVal(row, "Notes") || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                                                {getVal(
                                                    row,
                                                    "Amount",
                                                    "Amount ($)",
                                                ) || "$0.00"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                                {getVal(
                                                    row,
                                                    "Payment Date",
                                                    "Date",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleEdit(row)
                                                        }
                                                        className="px-2.5 py-1 rounded-lg bg-purple/10 hover:bg-dark-purple hover:text-white text-dark-purple font-bold transition cursor-pointer"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget(row)
                                                        }
                                                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-vivid-red hover:text-white text-vivid-red font-bold transition cursor-pointer"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                        <span className="text-slate-600 font-medium">
                            Showing{" "}
                            <strong className="text-slate-900">
                                {filteredRows.length === 0
                                    ? 0
                                    : (currentPage - 1) * itemsPerPage + 1}
                            </strong>{" "}
                            to{" "}
                            <strong className="text-slate-900">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    filteredRows.length,
                                )}
                            </strong>{" "}
                            of{" "}
                            <strong className="text-slate-900">
                                {filteredRows.length}
                            </strong>{" "}
                            payments
                        </span>
                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.max(1, p - 1),
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                {Array.from(
                                    { length: totalPages },
                                    (_, i) => i + 1,
                                ).map((pg) => (
                                    <button
                                        key={pg}
                                        type="button"
                                        onClick={() => setCurrentPage(pg)}
                                        className={`w-8 h-8 rounded-lg font-bold transition cursor-pointer ${
                                            currentPage === pg
                                                ? "bg-dark-purple text-white shadow-sm"
                                                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                                        }`}
                                    >
                                        {pg}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.min(totalPages, p + 1),
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <DeleteConfirmModal
                open={Boolean(deleteTarget)}
                title="Delete Payment Record?"
                deleting={deleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                details={
                    deleteTarget
                        ? [
                              {
                                  label: "Stock #",
                                  value: getVal(
                                      deleteTarget,
                                      "Car ID",
                                      "Stock #",
                                  ),
                              },
                              {
                                  label: "Client Name",
                                  value: getVal(deleteTarget, "Client Name"),
                              },
                              {
                                  label: "Amount",
                                  value: getVal(
                                      deleteTarget,
                                      "Amount",
                                      "Amount ($)",
                                  ),
                              },
                              {
                                  label: "Date",
                                  value: getVal(
                                      deleteTarget,
                                      "Payment Date",
                                      "Date",
                                  ),
                              },
                          ]
                        : []
                }
            />
        </AuthenticatedLayout>
    );
}
