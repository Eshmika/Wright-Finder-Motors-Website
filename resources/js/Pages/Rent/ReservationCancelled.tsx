import React, { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import { PageProps } from "@/types";

interface ReservationSummary {
    confirmationNumber?: string;
    reservationStatus?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    carTitle?: string;
    pickupDate?: string;
}

interface ReservationCancelledProps extends PageProps {
    confirmationNumber: string;
    syncSuccess: boolean;
    alreadyCancelled?: boolean;
    requiresConfirmation?: boolean;
    reservation?: ReservationSummary | null;
}

export default function ReservationCancelled({
    auth,
    confirmationNumber,
    alreadyCancelled: initialAlreadyCancelled = false,
    requiresConfirmation: initialRequiresConfirmation = false,
    reservation,
}: ReservationCancelledProps) {
    const [requiresConfirmation, setRequiresConfirmation] = useState(
        initialRequiresConfirmation,
    );
    const [alreadyCancelled, setAlreadyCancelled] = useState(
        initialAlreadyCancelled,
    );
    const [cancelling, setCancelling] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleConfirmCancel = async () => {
        setCancelling(true);
        setErrorMsg(null);
        try {
            const res = await axios.post(
                route("rent.reserve.confirmCancel", confirmationNumber),
            );
            if (res.data?.alreadyCancelled) {
                setAlreadyCancelled(true);
            }
            setRequiresConfirmation(false);
        } catch (err: any) {
            setErrorMsg(
                err?.response?.data?.message ||
                    "Unable to cancel reservation right now. Please try again.",
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-gray-800 font-poppins selection:bg-vivid-red selection:text-white">
            <Head
                title={
                    requiresConfirmation
                        ? `Confirm Cancellation #${confirmationNumber} - Wright Finder Motors`
                        : `Reservation #${confirmationNumber} Cancelled - Wright Finder Motors`
                }
            />

            <Header user={auth?.user} />

            <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
                {alreadyCancelled ? (
                    <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-amber-200 overflow-hidden text-center p-8 sm:p-12">
                        <div className="w-20 h-20 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <svg
                                className="w-10 h-10"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.3"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 text-xs font-bold uppercase tracking-wider mb-4">
                            Already Cancelled
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#170a3d] mb-3">
                            Reservation Already Cancelled
                        </h1>

                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8">
                            Reservation{" "}
                            <strong className="text-gray-900 font-mono bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200">
                                #{confirmationNumber}
                            </strong>{" "}
                            has already been cancelled. No further action is
                            needed.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link
                                href="/rent"
                                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-vivid-red hover:bg-red-700 text-white font-bold text-sm shadow-md transition"
                            >
                                Browse Rental Cars
                            </Link>
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#170a3d] font-bold text-sm transition"
                            >
                                Back to Home
                            </Link>
                        </div>
                    </div>
                ) : requiresConfirmation ? (
                    <div className="max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="bg-gradient-to-r from-vivid-red to-rose-700 px-6 py-6 text-white text-center">
                            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-3">
                                <svg
                                    className="w-8 h-8 text-white"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2.3}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                                    />
                                </svg>
                            </div>
                            <h1 className="text-xl font-extrabold tracking-tight">
                                Confirm Reservation Cancellation
                            </h1>
                            <p className="text-xs text-white/85 mt-1">
                                Are you sure you want to cancel this vehicle
                                reservation?
                            </p>
                        </div>

                        <div className="p-6 sm:p-8 space-y-5">
                            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs sm:text-sm">
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500 font-semibold">
                                        Reservation ID
                                    </span>
                                    <span className="font-extrabold text-[#170a3d] font-mono">
                                        #{confirmationNumber}
                                    </span>
                                </div>
                                {reservation?.carTitle && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-slate-500 font-semibold">
                                            Vehicle
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            {reservation.carTitle}
                                        </span>
                                    </div>
                                )}
                                {reservation?.pickupDate && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-slate-500 font-semibold">
                                            Pickup Date
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            {reservation.pickupDate}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {errorMsg && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-vivid-red">
                                    {errorMsg}
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    type="button"
                                    disabled={cancelling}
                                    onClick={handleConfirmCancel}
                                    className="flex-1 py-3 px-5 rounded-xl bg-vivid-red hover:bg-rose-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
                                >
                                    {cancelling
                                        ? "Cancelling..."
                                        : "Yes, Cancel My Reservation"}
                                </button>
                                <Link
                                    href="/rent"
                                    className="flex-1 py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#170a3d] font-bold text-sm text-center transition"
                                >
                                    Keep Reservation
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden text-center p-8 sm:p-12 relative">
                        <div className="w-20 h-20 bg-rose-50 border border-rose-200 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <svg
                                className="w-10 h-10"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.5"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </div>

                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-700 text-xs font-bold uppercase tracking-wider mb-4">
                            Status: Cancelled
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#170a3d] mb-3">
                            Reservation Request Cancelled
                        </h1>

                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6">
                            Reservation{" "}
                            <strong className="text-gray-900 font-mono bg-gray-100 px-2.5 py-1 rounded-md text-sm sm:text-base border border-gray-200">
                                #{confirmationNumber}
                            </strong>{" "}
                            has been marked as <strong>Cancelled</strong>, and
                            cancellation confirmation emails have been sent.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link
                                href="/rent"
                                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-vivid-red hover:bg-red-700 text-white font-bold text-sm shadow-md transition"
                            >
                                Browse Other Rental Cars
                            </Link>
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#170a3d] font-bold text-sm transition"
                            >
                                Back to Home
                            </Link>
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
