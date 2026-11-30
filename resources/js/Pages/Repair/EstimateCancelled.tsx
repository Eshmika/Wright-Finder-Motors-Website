import React from "react";
import { Head, Link } from "@inertiajs/react";

export default function EstimateCancelled({
    estimateRequestId,
}: {
    estimateRequestId: string;
}) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
            <Head title="Estimate Request Canceled – Wright Finder Motors" />
            <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-50 text-vivid-red flex items-center justify-center mx-auto">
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
                </div>
                <h1 className="text-lg font-extrabold text-slate-900">
                    Estimate Request Canceled
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                    Your repair estimate request{" "}
                    <strong className="text-slate-900">
                        {estimateRequestId}
                    </strong>{" "}
                    has been canceled. If you need another estimate in the
                    future, feel free to submit a new request anytime.
                </p>
                <div className="pt-2">
                    <Link
                        href={route("repair")}
                        className="inline-block px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold transition"
                    >
                        Return to Repair Page
                    </Link>
                </div>
            </div>
        </div>
    );
}
