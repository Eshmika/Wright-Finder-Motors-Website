import React, { useState, useEffect, useMemo } from "react";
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

export default function EstimateStatus({
    estimateRequestId,
}: {
    estimateRequestId: string;
}) {
    const [estimate, setEstimate] = useState<EstimateRequest | null>(null);
    const [items, setItems] = useState<BuildEstimateItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const estList = await fetchAllEstimates();
                const found = estList.find(
                    (e) =>
                        e.id.toLowerCase() === estimateRequestId.toLowerCase(),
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
    }, [estimateRequestId]);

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
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <Head
                title={`Estimate Request ${estimateRequestId} – Wright Finder Motors`}
            />

            <div className="max-w-3xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-900">
                            Your Estimate Request
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Wright Finder Motors &bull; Repair Estimate Status
                        </p>
                    </div>
                    <Link
                        href={route("repair")}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                    >
                        &larr; Back to Repair
                    </Link>
                </div>

                {loading ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center">
                        <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs font-semibold text-slate-600">
                            Loading your estimate request...
                        </p>
                    </div>
                ) : !estimate ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                        <p className="text-sm font-bold text-slate-800">
                            Estimate Request {estimateRequestId} not found.
                        </p>
                        <Link
                            href={route("repair")}
                            className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple text-white"
                        >
                            Return to Repair Page
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Request Status */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900">
                                    Request Status
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Request ID: <strong>{estimate.id}</strong>
                                </p>
                            </div>
                            <span
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(estimate.status)}`}
                            >
                                <span className="w-2 h-2 rounded-full bg-current" />
                                <span>{estimate.status || "New"}</span>
                            </span>
                        </div>

                        {/* Request Details */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="bg-dark-purple px-5 py-3.5 text-white font-bold text-sm">
                                Estimate Request Details
                            </div>
                            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Customer
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {estimate.fullName}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Vehicle
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {estimate.year} {estimate.make}{" "}
                                        {estimate.model}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Services Requested
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                        {estimate.servicesNeeded}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Service Location
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                        {estimate.serviceLocation || "N/A"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Build Estimate */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="text-sm font-extrabold text-slate-900">
                                    Build Estimate
                                </h3>
                                <span className="text-xs font-semibold text-slate-500">
                                    {items.length} service
                                    {items.length === 1 ? "" : "s"}
                                </span>
                            </div>
                            <div className="p-5 space-y-4">
                                <div className="overflow-x-auto rounded-xl border border-slate-200">
                                    <table className="w-full text-left border-collapse">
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
                                                        Our team is currently
                                                        reviewing your request.
                                                    </td>
                                                </tr>
                                            ) : (
                                                items.map((row) => (
                                                    <tr key={row.rowId}>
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

                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div>
                                        {estimate.estimateNote && (
                                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-md">
                                                <span className="font-bold text-slate-900 block mb-0.5">
                                                    Note:
                                                </span>
                                                {estimate.estimateNote}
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
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
