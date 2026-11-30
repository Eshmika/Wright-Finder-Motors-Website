import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { EstimateRequest, fetchAllEstimates } from "@/Services/repairService";

interface BuildEstimateItem {
    rowId: string;
    serviceId: string;
    name: string;
    category: string;
    price: number;
    qty: number;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 border-blue-200",
    "in review": "bg-amber-50 text-amber-700 border-amber-200",
    "estimate sent": "bg-purple/10 text-purple border-purple/20",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    declined: "bg-red-50 text-red-700 border-red-200",
    canceled: "bg-slate-100 text-slate-600 border-slate-200",
    cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function Show({ id }: { id: string }) {
    const [estimate, setEstimate] = useState<EstimateRequest | null>(null);
    const [items, setItems] = useState<BuildEstimateItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const estList = await fetchAllEstimates();
                const found = estList.find(
                    (e) => e.id.toLowerCase() === id.toLowerCase(),
                );
                if (found) {
                    setEstimate(found);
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
            } catch (err) {
                console.error("Failed to load estimate:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const estimatedTotal = useMemo(() => {
        if (items.length > 0) {
            return items.reduce((sum, item) => sum + item.price * item.qty, 0);
        }
        return parseFloat(estimate?.estimatedTotal || "0") || 0;
    }, [items, estimate]);

    const getStatusBadgeClass = (status: string) => {
        const key = (status || "New").trim().toLowerCase();
        return (
            STATUS_BADGE_STYLES[key] ||
            "bg-slate-100 text-slate-700 border-slate-200"
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                            <span>View Estimate Request</span>
                            <span className="text-xs bg-purple/10 text-purple font-bold px-2.5 py-0.5 rounded-full border border-purple/20">
                                {id}
                            </span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Read-only overview of customer request, built
                            estimate, and status.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Link
                            href={route("admin.estimates.edit", id)}
                            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white shadow-sm transition"
                        >
                            <span>Edit Estimate</span>
                        </Link>
                        <Link
                            href={route("admin.estimates.index")}
                            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition shadow-sm bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
                        >
                            <span>&larr; Back to Estimate Requests</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`View Estimate ${id}`} />

            <div className="mx-auto space-y-5">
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

                        {/* Build Estimate (Read-Only) */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                    Build Estimate
                                </h3>
                                <span className="text-xs font-semibold text-slate-500">
                                    {items.length} service
                                    {items.length === 1 ? "" : "s"}
                                </span>
                            </div>

                            <div className="p-5 space-y-4">
                                <div className="overflow-x-auto rounded-xl border border-slate-200">
                                    <table className="w-full text-left border-collapse min-w-[500px]">
                                        <thead>
                                            <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider">
                                                <th className="py-3 px-4">
                                                    Service
                                                </th>
                                                <th className="py-3 px-3 w-28">
                                                    Price
                                                </th>
                                                <th className="py-3 px-3 w-20 text-center">
                                                    Qty
                                                </th>
                                                <th className="py-3 px-4 w-28 text-right">
                                                    Total
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {items.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="py-8 text-center text-slate-400"
                                                    >
                                                        No build estimate items
                                                        saved yet.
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
                                                        <td className="py-3 px-3 font-semibold text-slate-700">
                                                            $
                                                            {Number(
                                                                row.price || 0,
                                                            ).toFixed(2)}
                                                        </td>
                                                        <td className="py-3 px-3 text-center font-semibold text-slate-700">
                                                            {row.qty}
                                                        </td>
                                                        <td className="py-3 px-4 text-right font-bold text-slate-900">
                                                            $
                                                            {(
                                                                row.price *
                                                                row.qty
                                                            ).toFixed(2)}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-1">
                                    <div className="flex-1">
                                        {estimate.estimateNote ? (
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-md">
                                                <span className="font-bold text-slate-900 block mb-0.5">
                                                    Estimate Note:
                                                </span>
                                                {estimate.estimateNote}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                No note added.
                                            </span>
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
                            </div>
                        </div>

                        {/* Request Status (Read-Only) */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                    Request Status
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Submitted on{" "}
                                    {estimate.timestamp
                                        ? estimate.timestamp.split(" ")[0]
                                        : "N/A"}
                                </p>
                            </div>
                            <span
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(estimate.status)}`}
                            >
                                <span className="w-2 h-2 rounded-full bg-current" />
                                <span>{estimate.status || "New"}</span>
                            </span>
                        </div>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
