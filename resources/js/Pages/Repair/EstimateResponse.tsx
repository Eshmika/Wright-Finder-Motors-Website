import React from "react";
import { Head, Link } from "@inertiajs/react";

export default function EstimateResponse({
    estimateRequestId,
    status,
}: {
    estimateRequestId: string;
    status: string;
}) {
    const isAccepted = status === "Accepted";

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
            <Head title={`Estimate ${status} – Wright Finder Motors`} />
            <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
                <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                        isAccepted
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-vivid-red"
                    }`}
                >
                    {isAccepted ? (
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    ) : (
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    )}
                </div>
                <h1 className="text-lg font-extrabold text-slate-900">
                    Estimate {status}
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                    Thank you! Your response for estimate request{" "}
                    <strong className="text-slate-900">
                        {estimateRequestId}
                    </strong>{" "}
                    has been recorded as{" "}
                    <strong
                        className={
                            isAccepted ? "text-emerald-600" : "text-vivid-red"
                        }
                    >
                        {status}
                    </strong>
                    . Our team has been notified.
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                    <Link
                        href={route("repair.estimate.show", estimateRequestId)}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                    >
                        View Estimate
                    </Link>
                    <Link
                        href={route("repair")}
                        className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold transition"
                    >
                        Return to Repair Page
                    </Link>
                </div>
            </div>
        </div>
    );
}
