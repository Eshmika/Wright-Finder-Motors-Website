import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { fetchAllVehicles } from "@/Services/vehicleService";
import DeleteConfirmModal from "@/Components/Admin/DeleteConfirmModal";

type VehicleItem = Awaited<ReturnType<typeof fetchAllVehicles>>[number];

interface ExpenseRow {
    rowNumber: number;
    [key: string]: any;
}

const getVal = (row: ExpenseRow, ...keys: string[]): string => {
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

export default function AllExpenses() {
    const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
    const [rows, setRows] = useState<ExpenseRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Form state
    const [editingRow, setEditingRow] = useState<number | null>(null);
    const [carId, setCarId] = useState("");
    const [carName, setCarName] = useState("");
    const [carModel, setCarModel] = useState("");
    const [carYear, setCarYear] = useState("");
    const [clientName, setClientName] = useState("");
    const [expenseDate, setExpenseDate] = useState(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [description, setDescription] = useState("");
    const [paidBy, setPaidBy] = useState("Company");
    const [associateName, setAssociateName] = useState("");
    const [amount, setAmount] = useState("");

    // Search & Pagination
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Delete modal
    const [deleteTarget, setDeleteTarget] = useState<ExpenseRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [vehList, expRes] = await Promise.all([
                fetchAllVehicles().catch(() => []),
                axios.post(route("admin.finance.proxy"), {
                    action: "get_expenses",
                }),
            ]);
            setVehicles(vehList);
            if (
                expRes.data?.status === "success" &&
                Array.isArray(expRes.data.data)
            ) {
                setRows([...expRes.data.data].reverse());
            } else {
                setRows([]);
            }
        } catch (err) {
            console.error("Failed to load expenses:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCarSelect = (selectedId: string) => {
        setCarId(selectedId);
        const found = vehicles.find(
            (v) =>
                v.id.trim().toLowerCase() === selectedId.trim().toLowerCase(),
        );
        if (found) {
            setCarName(found.make || "");
            setCarModel(found.model || "");
            setCarYear(found.year ? String(found.year) : "");
        } else {
            setCarName("");
            setCarModel("");
            setCarYear("");
        }
    };

    const resetForm = () => {
        setEditingRow(null);
        setCarId("");
        setCarName("");
        setCarModel("");
        setCarYear("");
        setClientName("");
        setExpenseDate(new Date().toISOString().slice(0, 10));
        setDescription("");
        setPaidBy("Company");
        setAssociateName("");
        setAmount("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setBanner(null);
        try {
            const finalPaidBy =
                paidBy === "Associate" && associateName.trim()
                    ? `Associate - ${associateName.trim()}`
                    : paidBy;
            const payload = {
                action: editingRow ? "update_expense" : "save_expense",
                rowNumber: editingRow,
                carId,
                carName,
                carModel,
                carYear,
                clientName,
                expenseDate,
                description,
                paidBy: finalPaidBy,
                expenseAssociateName: associateName,
                amount,
            };
            const res = await axios.post(route("admin.finance.proxy"), payload);
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: editingRow
                        ? "Expense updated successfully."
                        : "New expense logged successfully.",
                });
                resetForm();
                await loadData();
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to save expense.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text: err?.response?.data?.message || "Error saving expense.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (row: ExpenseRow) => {
        setEditingRow(row.rowNumber);
        const cid = getVal(row, "Car ID", "Stock #", "carId");
        setCarId(cid);
        setCarName(getVal(row, "Car Name", "carName"));
        setCarModel(getVal(row, "Car Model", "Model", "carModel"));
        setCarYear(getVal(row, "Car Year", "Year", "carYear"));
        setClientName(getVal(row, "Client Name", "clientName"));
        setExpenseDate(getVal(row, "Expense Date", "Date", "expenseDate"));
        setDescription(getVal(row, "Description", "description"));
        const pb = getVal(row, "Paid By", "paidBy");
        if (pb.toLowerCase().startsWith("associate")) {
            setPaidBy("Associate");
            setAssociateName(pb.replace(/^associate\s*[-:]?\s*/i, "").trim());
        } else {
            setPaidBy(pb || "Company");
            setAssociateName("");
        }
        setAmount(
            getVal(row, "Amount", "Amount ($)", "amount").replace(
                /[^0-9.]/g,
                "",
            ),
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await axios.post(route("admin.finance.proxy"), {
                action: "delete_expense",
                rowNumber: deleteTarget.rowNumber,
            });
            setBanner({ type: "success", text: "Expense deleted." });
            setDeleteTarget(null);
            await loadData();
        } catch {
            setBanner({ type: "error", text: "Failed to delete expense." });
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
                            All Expenses
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Log, track, and monitor vehicle expenditures synced
                            with Google Sheets.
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
            <Head title="All Expenses - Wright Finder Motors Admin" />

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

                {/* Log / Edit Expense Form */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm flex items-center justify-between">
                        <span>
                            {editingRow
                                ? `Edit Expense (Row #${editingRow})`
                                : "Log New Expense"}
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
                                    value={carId}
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
                                    value={carName}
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
                                    value={carModel}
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
                                    value={carYear}
                                    placeholder="Auto-filled"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Client Name
                                </label>
                                <input
                                    type="text"
                                    value={clientName}
                                    onChange={(e) =>
                                        setClientName(e.target.value)
                                    }
                                    placeholder="Enter Client Name..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Expense Date{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={expenseDate}
                                    onChange={(e) =>
                                        setExpenseDate(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Description{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="E.g., Engine repair, new tires, detailing, transport fees..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Paid By{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={paidBy}
                                    onChange={(e) => setPaidBy(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="Company">Company</option>
                                    <option value="Associate">Associate</option>
                                </select>
                            </div>
                            {paidBy === "Associate" && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-800 mb-1">
                                        Associate Name{" "}
                                        <span className="text-vivid-red">
                                            *
                                        </span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={associateName}
                                        onChange={(e) =>
                                            setAssociateName(e.target.value)
                                        }
                                        placeholder="Enter associate's name..."
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                    />
                                </div>
                            )}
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
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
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
                                      ? "Update Expense"
                                      : "Save Expense"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Expenses History Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            All Expenses History ({filteredRows.length})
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
                                    <th className="py-3 px-4">Vehicle</th>
                                    <th className="py-3 px-4">Client</th>
                                    <th className="py-3 px-4">Description</th>
                                    <th className="py-3 px-4">Paid By</th>
                                    <th className="py-3 px-4 text-right">
                                        Amount
                                    </th>
                                    <th className="py-3 px-4">Date</th>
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
                                            Loading expenses...
                                        </td>
                                    </tr>
                                ) : paginatedRows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No expense records found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedRows.map((row) => (
                                        <tr
                                            key={row.rowNumber}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="py-3 px-4 font-bold text-dark-purple">
                                                {getVal(
                                                    row,
                                                    "Car ID",
                                                    "Stock #",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4 font-semibold text-slate-800">
                                                {[
                                                    getVal(
                                                        row,
                                                        "Car Year",
                                                        "Year",
                                                    ),
                                                    getVal(row, "Car Name"),
                                                    getVal(
                                                        row,
                                                        "Car Model",
                                                        "Model",
                                                    ),
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ") || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                                {getVal(row, "Client Name") ||
                                                    "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700 max-w-xs">
                                                {getVal(row, "Description") ||
                                                    "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                                {getVal(row, "Paid By") || "—"}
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
                                                    "Expense Date",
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
                            expenses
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
                title="Delete Expense Record?"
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
                                  label: "Description",
                                  value: getVal(deleteTarget, "Description"),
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
                                      "Expense Date",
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
