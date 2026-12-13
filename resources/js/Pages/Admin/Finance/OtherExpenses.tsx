import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import DeleteConfirmModal from "@/Components/Admin/DeleteConfirmModal";

interface OtherRow {
    rowNumber: number;
    [key: string]: any;
}

const getVal = (row: OtherRow, ...keys: string[]): string => {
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

export default function OtherExpenses() {
    const [rows, setRows] = useState<OtherRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const [editingRow, setEditingRow] = useState<number | null>(null);
    const [details, setDetails] = useState("");
    const [valueBeforeTax, setValueBeforeTax] = useState("");
    const [valueAfterTax, setValueAfterTax] = useState("");
    const [date, setDate] = useState(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [paidBy, setPaidBy] = useState("Company");
    const [associateName, setAssociateName] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [deleteTarget, setDeleteTarget] = useState<OtherRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "get_other_expenses",
            });
            if (
                res.data?.status === "success" &&
                Array.isArray(res.data.data)
            ) {
                setRows([...res.data.data].reverse());
            } else {
                setRows([]);
            }
        } catch (err) {
            console.error("Failed to load other expenses:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleBeforeTaxChange = (val: string) => {
        setValueBeforeTax(val);
        const num = parseFloat(val);
        if (!isNaN(num) && num >= 0) {
            setValueAfterTax((num * 1.0725).toFixed(2));
        }
    };

    const resetForm = () => {
        setEditingRow(null);
        setDetails("");
        setValueBeforeTax("");
        setValueAfterTax("");
        setDate(new Date().toISOString().slice(0, 10));
        setPaidBy("Company");
        setAssociateName("");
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
            const res = await axios.post(route("admin.finance.proxy"), {
                action: editingRow
                    ? "update_other_expense"
                    : "save_other_expense",
                rowNumber: editingRow,
                details,
                valueBeforeTax,
                valueAfterTax,
                date,
                paidBy: finalPaidBy,
                associateName,
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: editingRow
                        ? "Other expense updated successfully."
                        : "Other expense logged successfully.",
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

    const handleEdit = (row: OtherRow) => {
        setEditingRow(row.rowNumber);
        setDetails(getVal(row, "Details", "otherDetails"));
        setValueBeforeTax(
            getVal(row, "Value Before Tax", "otherValueBeforeTax").replace(
                /[^0-9.]/g,
                "",
            ),
        );
        setValueAfterTax(
            getVal(row, "Value After Tax", "otherValueAfterTax").replace(
                /[^0-9.]/g,
                "",
            ),
        );
        setDate(getVal(row, "Date", "otherDate"));
        const pb = getVal(row, "Paid By", "otherPaidBy");
        if (pb.toLowerCase().startsWith("associate")) {
            setPaidBy("Associate");
            setAssociateName(pb.replace(/^associate\s*[-:]?\s*/i, "").trim());
        } else {
            setPaidBy(pb || "Company");
            setAssociateName("");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await axios.post(route("admin.finance.proxy"), {
                action: "delete_other_expense",
                rowNumber: deleteTarget.rowNumber,
            });
            setBanner({ type: "success", text: "Other expense deleted." });
            setDeleteTarget(null);
            await loadData();
        } catch {
            setBanner({
                type: "error",
                text: "Failed to delete other expense.",
            });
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
                            Other Expenses
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Log, track, and monitor other business and
                            miscellaneous expenditures.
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
            <Head title="Other Expenses - Wright Finder Motors Admin" />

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
                    <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                        {editingRow
                            ? `Edit Other Expense (Row #${editingRow})`
                            : "Log New Other Expense"}
                    </div>
                    <form onSubmit={handleSubmit} className="p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Details{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={details}
                                    onChange={(e) => setDetails(e.target.value)}
                                    placeholder="E.g., Office maintenance, software licenses, other events..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Value Before Tax ($)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={valueBeforeTax}
                                    onChange={(e) =>
                                        handleBeforeTaxChange(e.target.value)
                                    }
                                    placeholder="0.00"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Value After Tax ($){" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={valueAfterTax}
                                    onChange={(e) =>
                                        setValueAfterTax(e.target.value)
                                    }
                                    placeholder="0.00"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Date{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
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
                                      ? "Update Other Expense"
                                      : "Save Other Expense"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            Other Expense History ({filteredRows.length})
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
                                    <th className="py-3 px-4">Details</th>
                                    <th className="py-3 px-4 text-right">
                                        Value Before Tax
                                    </th>
                                    <th className="py-3 px-4 text-right">
                                        Value After Tax
                                    </th>
                                    <th className="py-3 px-4">Date</th>
                                    <th className="py-3 px-4">Paid By</th>
                                    <th className="py-3 px-4 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            Loading other expenses...
                                        </td>
                                    </tr>
                                ) : paginatedRows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No other expenses found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedRows.map((row) => (
                                        <tr
                                            key={row.rowNumber}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="py-3 px-4 font-semibold text-slate-800">
                                                {getVal(row, "Details") || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-right text-slate-700">
                                                {getVal(
                                                    row,
                                                    "Value Before Tax",
                                                ) || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                                                {getVal(
                                                    row,
                                                    "Value After Tax",
                                                ) || "$0.00"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                                {getVal(row, "Date") || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                                {getVal(row, "Paid By") || "—"}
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
                title="Delete Other Expense?"
                deleting={deleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                details={
                    deleteTarget
                        ? [
                              {
                                  label: "Details",
                                  value: getVal(deleteTarget, "Details"),
                              },
                              {
                                  label: "Value After Tax",
                                  value: getVal(
                                      deleteTarget,
                                      "Value After Tax",
                                  ),
                              },
                              {
                                  label: "Paid By",
                                  value: getVal(deleteTarget, "Paid By"),
                              },
                              {
                                  label: "Date",
                                  value: getVal(deleteTarget, "Date"),
                              },
                          ]
                        : []
                }
            />
        </AuthenticatedLayout>
    );
}
