import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    EstimateRequest,
    RepairService,
    ServiceCategory,
    fetchAllEstimates,
    fetchAllServices,
    fetchAllCategories,
} from "@/Services/repairService";

interface BuildEstimateItem {
    rowId: string;
    serviceId: string;
    name: string;
    category: string;
    price: number;
    qty: number;
}

const STATUS_OPTIONS = [
    "New",
    "In Review",
    "Estimate Sent",
    "Accepted",
    "Declined",
    "Canceled",
];

export default function Edit({ id }: { id: string }) {
    const [estimate, setEstimate] = useState<EstimateRequest | null>(null);
    const [services, setServices] = useState<RepairService[]>([]);
    const [categories, setCategories] = useState<ServiceCategory[]>([]);
    const [loading, setLoading] = useState(true);

    // Build Estimate state
    const [items, setItems] = useState<BuildEstimateItem[]>([]);
    const [note, setNote] = useState("");
    const [savingBuild, setSavingBuild] = useState(false);

    // Request Status state
    const [status, setStatus] = useState("New");
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [sendingToCustomer, setSendingToCustomer] = useState(false);

    // Modals
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [editingRowId, setEditingRowId] = useState<string | null>(null);
    const [modalCategoryFilter, setModalCategoryFilter] = useState("all");
    const [modalSearch, setModalSearch] = useState("");
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [tempNote, setTempNote] = useState("");

    const [feedback, setFeedback] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [estList, srvList, catList] = await Promise.all([
                    fetchAllEstimates(),
                    fetchAllServices(),
                    fetchAllCategories(),
                ]);
                const found = estList.find(
                    (e) => e.id.toLowerCase() === id.toLowerCase(),
                );
                if (found) {
                    setEstimate(found);
                    setStatus(found.status || "New");
                    if (found.estimateNote) {
                        setNote(found.estimateNote);
                    }
                    if (found.buildEstimate) {
                        try {
                            const parsed = JSON.parse(found.buildEstimate);
                            if (Array.isArray(parsed)) {
                                setItems(parsed);
                            }
                        } catch {
                            // Ignore malformed JSON
                        }
                    }
                }
                setServices(srvList);
                setCategories(catList);
            } catch (err) {
                console.error("Failed to load estimate details:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const activeServices = useMemo(() => {
        return services.filter(
            (s) => (s.status || "Active").toLowerCase() === "active",
        );
    }, [services]);

    const filteredModalServices = useMemo(() => {
        return activeServices.filter((s) => {
            if (
                modalCategoryFilter !== "all" &&
                s.category.toLowerCase() !== modalCategoryFilter.toLowerCase()
            ) {
                return false;
            }
            if (modalSearch.trim()) {
                const q = modalSearch.toLowerCase();
                if (
                    !s.name.toLowerCase().includes(q) &&
                    !s.category.toLowerCase().includes(q)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [activeServices, modalCategoryFilter, modalSearch]);

    const estimatedTotal = useMemo(() => {
        return items.reduce((sum, item) => sum + item.price * item.qty, 0);
    }, [items]);

    const handleSelectService = (srv: RepairService) => {
        const parsedPrice =
            typeof srv.price === "number"
                ? srv.price
                : parseFloat(String(srv.price).replace(/[^0-9.]/g, "")) || 0;

        if (editingRowId) {
            setItems((prev) =>
                prev.map((row) =>
                    row.rowId === editingRowId
                        ? {
                              ...row,
                              serviceId: srv.id,
                              name: srv.name,
                              category: srv.category,
                              price: parsedPrice,
                          }
                        : row,
                ),
            );
            setEditingRowId(null);
        } else {
            setItems((prev) => [
                ...prev,
                {
                    rowId: `${srv.id}-${Date.now()}-${Math.random()}`,
                    serviceId: srv.id,
                    name: srv.name,
                    category: srv.category,
                    price: parsedPrice,
                    qty: 1,
                },
            ]);
        }
        setShowServiceModal(false);
    };

    const handleUpdatePrice = (rowId: string, val: string) => {
        const num = parseFloat(val);
        setItems((prev) =>
            prev.map((row) =>
                row.rowId === rowId
                    ? { ...row, price: isNaN(num) ? 0 : num }
                    : row,
            ),
        );
    };

    const handleUpdateQty = (rowId: string, qty: number) => {
        setItems((prev) =>
            prev.map((row) => (row.rowId === rowId ? { ...row, qty } : row)),
        );
    };

    const handleDeleteRow = (rowId: string) => {
        setItems((prev) => prev.filter((row) => row.rowId !== rowId));
    };

    const handleSaveBuildEstimate = async () => {
        if (!estimate) return;
        setSavingBuild(true);
        setFeedback(null);
        try {
            const res = await axios.post(
                route("admin.estimates.saveBuild", estimate.id),
                {
                    items,
                    estimatedTotal: Number(estimatedTotal.toFixed(2)),
                    note,
                },
            );
            if (res.data?.success) {
                setFeedback({
                    type: "success",
                    message: "Build estimate saved to Google Sheet.",
                });
            } else {
                setFeedback({
                    type: "error",
                    message:
                        res.data?.message || "Failed to save build estimate.",
                });
            }
        } catch (err: any) {
            setFeedback({
                type: "error",
                message:
                    err?.response?.data?.message ||
                    "Error saving build estimate.",
            });
        } finally {
            setSavingBuild(false);
        }
    };

    const handleUpdateStatus = async () => {
        if (!estimate) return;
        setUpdatingStatus(true);
        setFeedback(null);
        try {
            const res = await axios.post(
                route("admin.estimates.updateStatus", estimate.id),
                { status },
            );
            if (res.data?.success) {
                setEstimate({ ...estimate, status });
                setFeedback({
                    type: "success",
                    message: `Status updated to "${status}" in Google Sheet.`,
                });
            } else {
                setFeedback({
                    type: "error",
                    message: res.data?.message || "Failed to update status.",
                });
            }
        } catch (err: any) {
            setFeedback({
                type: "error",
                message:
                    err?.response?.data?.message || "Error updating status.",
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleSendToCustomer = async () => {
        if (!estimate) return;
        if (items.length === 0) {
            setFeedback({
                type: "error",
                message:
                    "Please add at least one service to the Build Estimate before sending.",
            });
            return;
        }
        setSendingToCustomer(true);
        setFeedback(null);
        try {
            const res = await axios.post(
                route("admin.estimates.sendToCustomer", estimate.id),
                {
                    email: estimate.email,
                    fullName: estimate.fullName,
                    year: estimate.year,
                    make: estimate.make,
                    model: estimate.model,
                    mileage: estimate.mileage,
                    serviceLocation: estimate.serviceLocation,
                    items,
                    estimatedTotal: Number(estimatedTotal.toFixed(2)),
                    note,
                },
            );
            if (res.data?.success) {
                setStatus("Estimate Sent");
                setEstimate({ ...estimate, status: "Estimate Sent" });
                setFeedback({
                    type: "success",
                    message:
                        res.data?.message ||
                        "Estimate sent to customer and status updated to Estimate Sent.",
                });
            } else {
                setFeedback({
                    type: "error",
                    message: res.data?.message || "Failed to send estimate.",
                });
            }
        } catch (err: any) {
            setFeedback({
                type: "error",
                message:
                    err?.response?.data?.message ||
                    "Error sending estimate to customer.",
            });
        } finally {
            setSendingToCustomer(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                            <span>Edit Estimate Request</span>
                            <span className="text-xs bg-purple/10 text-purple font-bold px-2.5 py-0.5 rounded-full border border-purple/20">
                                {id}
                            </span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Review customer request, build estimate, and update
                            status.
                        </p>
                    </div>
                    <Link
                        href={route("admin.estimates.index")}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition shadow-sm bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
                    >
                        <span>&larr; Back to Estimate Requests</span>
                    </Link>
                </div>
            }
        >
            <Head title={`Edit Estimate ${id}`} />

            <div className="mx-auto space-y-5">
                {feedback && (
                    <div
                        className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                            feedback.type === "success"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-red-50 border-red-200 text-red-800"
                        }`}
                    >
                        <span>{feedback.message}</span>
                        <button
                            type="button"
                            onClick={() => setFeedback(null)}
                            className="ml-4 opacity-70 hover:opacity-100 cursor-pointer"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
                        <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs font-semibold text-slate-600">
                            Loading estimate request details...
                        </p>
                    </div>
                ) : !estimate ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                        <p className="text-sm font-bold text-slate-800">
                            Estimate Request {id} not found.
                        </p>
                        <Link
                            href={route("admin.estimates.index")}
                            className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple text-white"
                        >
                            Back to Estimate Requests
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Estimate Request Details (Read-Only) */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                            <div className="bg-dark-purple px-5 py-3.5 flex items-center justify-between text-white">
                                <h3 className="text-sm sm:text-base font-bold">
                                    Estimate Request Details
                                </h3>
                                <span className="px-3 py-1 rounded-lg bg-white text-dark-purple text-xs font-extrabold tracking-wide">
                                    {estimate.id}
                                </span>
                            </div>

                            <div className="p-5 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Customer Information */}
                                    <div className="space-y-2 md:border-r md:border-slate-200 md:pr-6">
                                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple">
                                            Customer Information
                                        </h4>
                                        <div className="space-y-1.5 text-xs text-slate-700">
                                            <div>
                                                <span className="text-slate-400 font-semibold">
                                                    Full Name:{" "}
                                                </span>
                                                <span className="font-bold text-slate-900">
                                                    {estimate.fullName}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 font-semibold">
                                                    Phone:{" "}
                                                </span>
                                                <span className="font-semibold">
                                                    {estimate.phone}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 font-semibold">
                                                    Email:{" "}
                                                </span>
                                                <span className="font-semibold">
                                                    {estimate.email}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Vehicle Information */}
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple">
                                            Vehicle Information
                                        </h4>
                                        <div className="space-y-1.5 text-xs text-slate-700">
                                            <div>
                                                <span className="text-slate-400 font-semibold">
                                                    Year / Make / Model:{" "}
                                                </span>
                                                <span className="font-bold text-slate-900">
                                                    {estimate.year}{" "}
                                                    {estimate.make}{" "}
                                                    {estimate.model}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 font-semibold">
                                                    Mileage:{" "}
                                                </span>
                                                <span className="font-semibold">
                                                    {estimate.mileage || "N/A"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-4 space-y-3">
                                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple">
                                        Requested Service(s) &amp; Description
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        <div>
                                            <span className="text-slate-400 font-semibold block mb-1">
                                                Services Needed
                                            </span>
                                            <span className="inline-block px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-semibold">
                                                {estimate.servicesNeeded}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 font-semibold block mb-1">
                                                Service Location
                                            </span>
                                            <span className="inline-block px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-semibold">
                                                {estimate.serviceLocation ||
                                                    "N/A"}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-slate-400 font-semibold text-xs block mb-1">
                                            Additional Details
                                        </span>
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                                            {estimate.additionalDetails ||
                                                "No additional details provided."}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Build Estimate Section */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                    Build Estimate
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingRowId(null);
                                        setShowServiceModal(true);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-sm transition cursor-pointer"
                                >
                                    <span>+ Add Service</span>
                                </button>
                            </div>

                            <div className="p-5 space-y-4">
                                <div className="overflow-x-auto rounded-xl border border-slate-200">
                                    <table className="w-full text-left border-collapse min-w-[600px]">
                                        <thead>
                                            <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider">
                                                <th className="py-3 px-4">
                                                    Service
                                                </th>
                                                <th className="py-3 px-3 w-32">
                                                    Price
                                                </th>
                                                <th className="py-3 px-3 w-24">
                                                    Qty
                                                </th>
                                                <th className="py-3 px-3 w-28">
                                                    Total
                                                </th>
                                                <th className="py-3 px-4 text-center w-28">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {items.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="py-8 text-center text-slate-400"
                                                    >
                                                        No services added yet.
                                                        Click &ldquo;+ Add
                                                        Service&rdquo; to build
                                                        the estimate.
                                                    </td>
                                                </tr>
                                            ) : (
                                                items.map((row) => (
                                                    <tr
                                                        key={row.rowId}
                                                        className="hover:bg-slate-50/70"
                                                    >
                                                        <td className="py-3 px-4 font-semibold text-slate-900">
                                                            {row.name}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <div className="relative">
                                                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                                                                    $
                                                                </span>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={
                                                                        row.price
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        handleUpdatePrice(
                                                                            row.rowId,
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    className="w-full pl-6 pr-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <select
                                                                value={row.qty}
                                                                onChange={(e) =>
                                                                    handleUpdateQty(
                                                                        row.rowId,
                                                                        Number(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                    )
                                                                }
                                                                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                                            >
                                                                {[
                                                                    1, 2, 3, 4,
                                                                    5, 6, 7, 8,
                                                                    9, 10,
                                                                ].map((n) => (
                                                                    <option
                                                                        key={n}
                                                                        value={
                                                                            n
                                                                        }
                                                                    >
                                                                        {n}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="py-3 px-3 font-bold text-slate-900">
                                                            $
                                                            {(
                                                                row.price *
                                                                row.qty
                                                            ).toFixed(2)}
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditingRowId(
                                                                            row.rowId,
                                                                        );
                                                                        setShowServiceModal(
                                                                            true,
                                                                        );
                                                                    }}
                                                                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple hover:text-white text-slate-600 transition cursor-pointer"
                                                                    title="Change Service"
                                                                >
                                                                    <svg
                                                                        className="w-4 h-4"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth={
                                                                                2
                                                                            }
                                                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteRow(
                                                                            row.rowId,
                                                                        )
                                                                    }
                                                                    className="p-1.5 rounded-lg bg-red-50 hover:bg-vivid-red hover:text-white text-vivid-red transition cursor-pointer"
                                                                    title="Delete Service"
                                                                >
                                                                    <svg
                                                                        className="w-4 h-4"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            strokeWidth={
                                                                                2
                                                                            }
                                                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                        />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Add Note + Estimated Total */}
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-1">
                                    <div className="space-y-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTempNote(note);
                                                setShowNoteModal(true);
                                            }}
                                            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                                        >
                                            + Add Note (Optional)
                                        </button>
                                        {note && (
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-md">
                                                <span className="font-bold text-slate-900 block mb-0.5">
                                                    Note:
                                                </span>
                                                {note}
                                            </div>
                                        )}
                                    </div>

                                    <div className="px-5 py-3 rounded-xl bg-purple/10 border border-purple/20 flex items-center gap-4 self-end sm:self-auto">
                                        <span className="text-xs font-bold text-slate-700">
                                            Estimated Total:
                                        </span>
                                        <span className="text-lg font-extrabold text-dark-purple">
                                            ${estimatedTotal.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-100 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleSaveBuildEstimate}
                                        disabled={savingBuild}
                                        className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md shadow-dark-purple/20 transition disabled:opacity-50 cursor-pointer"
                                    >
                                        {savingBuild
                                            ? "Saving..."
                                            : "Save Build Estimate"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Request Status Section */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                Request Status
                            </h3>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                <label className="text-xs font-bold text-slate-700">
                                    Status:
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={handleUpdateStatus}
                                    disabled={updatingStatus}
                                    className="px-5 py-2 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                                >
                                    {updatingStatus
                                        ? "Updating..."
                                        : "Update Status"}
                                </button>
                            </div>
                        </div>

                        {/* Bottom 3 Action Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={handleSendToCustomer}
                                disabled={sendingToCustomer}
                                className="py-3 px-4 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md shadow-dark-purple/20 transition disabled:opacity-50 cursor-pointer"
                            >
                                {sendingToCustomer
                                    ? "Sending..."
                                    : "Send Estimate to Customer"}
                            </button>
                            <button
                                type="button"
                                className="py-3 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-sm transition cursor-pointer"
                            >
                                Print Estimate
                            </button>
                            <button
                                type="button"
                                className="py-3 px-4 rounded-xl bg-red-50 hover:bg-vivid-red hover:text-white text-vivid-red border border-red-200 text-xs font-bold transition cursor-pointer"
                            >
                                Cancel Estimate
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Creative Services Picker Modal */}
            {showServiceModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <h3 className="text-sm font-bold">
                                {editingRowId
                                    ? "Change Service"
                                    : "Select Service to Add"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowServiceModal(false);
                                    setEditingRowId(null);
                                }}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-4 border-b border-slate-100 space-y-3">
                            <input
                                type="text"
                                value={modalSearch}
                                onChange={(e) => setModalSearch(e.target.value)}
                                placeholder="Search services by name or category..."
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                            />
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setModalCategoryFilter("all")
                                    }
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        modalCategoryFilter === "all"
                                            ? "bg-dark-purple text-white"
                                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                    }`}
                                >
                                    All Categories
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setModalCategoryFilter(cat.name)
                                        }
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            modalCategoryFilter.toLowerCase() ===
                                            cat.name.toLowerCase()
                                                ? "bg-dark-purple text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {filteredModalServices.map((srv) => (
                                <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() => handleSelectService(srv)}
                                    className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-dark-purple hover:bg-purple/5 transition flex items-center justify-between gap-3 cursor-pointer"
                                >
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            {srv.name}
                                        </div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">
                                            {srv.category}
                                            {srv.laborTime
                                                ? ` • ${srv.laborTime}`
                                                : ""}
                                        </div>
                                    </div>
                                    <span className="text-xs font-extrabold text-dark-purple shrink-0">
                                        ${Number(srv.price || 0).toFixed(2)}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Add Note Modal */}
            {showNoteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <h3 className="text-sm font-bold">
                                Add Estimate Note
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowNoteModal(false)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <textarea
                                rows={4}
                                value={tempNote}
                                onChange={(e) => setTempNote(e.target.value)}
                                placeholder="Type any notes for this estimate..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowNoteModal(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setNote(tempNote);
                                        setShowNoteModal(false);
                                    }}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white cursor-pointer"
                                >
                                    Save Note
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
