import React, { useState, useEffect, useMemo } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import { PageProps } from "@/types";
import {
    RepairAppointment,
    RepairService,
    Technician,
    fetchAllAppointments,
    fetchAllServices,
    fetchAllTechnicians,
    fetchAppointmentServices,
} from "@/Services/repairService";
import { fetchAllCoupons, Coupon } from "@/Services/couponService";

interface ReadOnlyLineItem {
    id: string;
    serviceName: string;
    description: string;
    category: string;
    qty: number;
    price: number;
}

export default function AppointmentStatus({
    appointmentId,
}: {
    appointmentId: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState<RepairAppointment | null>(
        null,
    );
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [lineItems, setLineItems] = useState<ReadOnlyLineItem[]>([]);
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [apts, srvs, techs, cpns, joinItems] = await Promise.all([
                    fetchAllAppointments(),
                    fetchAllServices(),
                    fetchAllTechnicians(),
                    fetchAllCoupons(),
                    fetchAppointmentServices(appointmentId),
                ]);

                setTechnicians(techs);

                const found = apts.find(
                    (a) =>
                        a.id.trim().toLowerCase() ===
                        appointmentId.trim().toLowerCase(),
                );
                if (found) {
                    setAppointment(found);

                    if (found.couponCode) {
                        const matchedCoupon = cpns.find(
                            (c) =>
                                c.code.trim().toUpperCase() ===
                                found.couponCode.trim().toUpperCase(),
                        );
                        if (matchedCoupon) setAppliedCoupon(matchedCoupon);
                    }

                    if (joinItems.length > 0) {
                        setLineItems(
                            joinItems.map((ji) => ({
                                id: ji.id,
                                serviceName: ji.serviceName,
                                description: ji.description,
                                category: ji.category || "Other",
                                qty: ji.qty || 1,
                                price: ji.price || 0,
                            })),
                        );
                    } else if (found.services) {
                        const parts = found.services
                            .split(",")
                            .map((p) => p.trim())
                            .filter(Boolean);
                        const mapped: ReadOnlyLineItem[] = parts.map(
                            (part, idx) => {
                                const matched = srvs.find(
                                    (s: RepairService) =>
                                        s.id.trim().toLowerCase() ===
                                            part.toLowerCase() ||
                                        s.name.trim().toLowerCase() ===
                                            part.toLowerCase(),
                                );
                                if (matched) {
                                    const p =
                                        typeof matched.price === "number"
                                            ? matched.price
                                            : parseFloat(
                                                  String(matched.price).replace(
                                                      /[^0-9.]/g,
                                                      "",
                                                  ),
                                              ) || 0;
                                    return {
                                        id: `init-${idx}-${matched.id}`,
                                        serviceName: matched.name,
                                        description: matched.description || "",
                                        category: matched.category || "General",
                                        qty: 1,
                                        price: p,
                                    };
                                }
                                return {
                                    id: `init-custom-${idx}`,
                                    serviceName: part,
                                    description: "",
                                    category: "Other",
                                    qty: 1,
                                    price: 0,
                                };
                            },
                        );
                        setLineItems(mapped);
                    }
                }
            } catch (err) {
                console.error("Failed to load appointment details:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [appointmentId]);

    const techName = useMemo(() => {
        if (!appointment?.technicianId) return "Unassigned";
        const found = technicians.find(
            (t) =>
                t.id.trim().toLowerCase() ===
                appointment.technicianId?.trim().toLowerCase(),
        );
        return found ? found.name : appointment.technicianId;
    }, [appointment, technicians]);

    const subtotal = useMemo(() => {
        if (lineItems.length > 0) {
            return lineItems.reduce(
                (sum, item) =>
                    sum + (Number(item.qty) || 1) * (Number(item.price) || 0),
                0,
            );
        }
        return (
            parseFloat(
                String(appointment?.subtotal || "0").replace(/[^0-9.]/g, ""),
            ) || 0
        );
    }, [lineItems, appointment]);

    const discount = useMemo(() => {
        if (appliedCoupon) {
            return (
                (subtotal * Number(appliedCoupon.discountPercent || 0)) / 100
            );
        }
        return (
            parseFloat(
                String(appointment?.discount || "0").replace(/[^0-9.]/g, ""),
            ) || 0
        );
    }, [subtotal, appliedCoupon, appointment]);

    const tax = useMemo(
        () => Math.max(0, subtotal - discount) * 0.0725,
        [subtotal, discount],
    );

    const estimatedTotal = useMemo(
        () => Math.max(0, subtotal - discount) + tax,
        [subtotal, discount, tax],
    );

    const amountPaid = useMemo(
        () =>
            parseFloat(
                String(appointment?.amountPaid || "0").replace(/[^0-9.]/g, ""),
            ) || 0,
        [appointment],
    );

    const balance = useMemo(
        () => Math.max(0, estimatedTotal - amountPaid),
        [estimatedTotal, amountPaid],
    );

    const status = appointment?.status || "Pending";
    const paymentStatus = appointment?.paymentStatus || "Unpaid";

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-poppins selection:bg-vivid-red selection:text-white">
            <Head
                title={`Appointment ${appointmentId} – Wright Finder Motors`}
            />

            <style>{`
                @media print {
                    @page { size: A4 portrait; margin: 12mm; }
                    body { background: #fff !important; }
                    .no-print { display: none !important; }
                    .print-only { display: block !important; }
                }
            `}</style>

            <div className="no-print">
                <Header user={auth?.user} />
            </div>

            <main className="flex-1">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 lg:py-20 py-5">
                    {loading ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center no-print">
                            <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs font-semibold text-slate-600">
                                Loading appointment details...
                            </p>
                        </div>
                    ) : !appointment ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3 no-print">
                            <p className="text-sm font-bold text-slate-800">
                                Appointment {appointmentId} not found.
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
                            {/* SCREEN VIEW */}
                            <div className="space-y-5 no-print">
                                {/* Page Title Bar */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-dark-purple text-white flex items-center justify-center shadow-sm shrink-0">
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={2}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                />
                                            </svg>
                                        </div>
                                        <div>
                                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                                Appointment Details &amp;
                                                Checkout
                                            </h1>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                View your appointment details,
                                                services, pricing, and payment
                                                summary.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="inline-flex items-center px-4 py-2 rounded-xl bg-dark-purple text-white text-xs font-bold shadow-sm">
                                        Booking ID: {appointment.id}
                                    </div>
                                </div>

                                {/* TOP 4 CARDS */}
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                                    {/* Customer Info */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100">
                                            <span className="text-xs font-extrabold text-dark-purple">
                                                Customer Information
                                            </span>
                                        </div>
                                        <div className="p-4 space-y-1.5 text-xs">
                                            <div className="font-bold text-slate-900">
                                                {appointment.fullName || "—"}
                                            </div>
                                            <div className="text-slate-600">
                                                {appointment.phone || "—"}
                                            </div>
                                            <div className="text-slate-600 break-all">
                                                {appointment.email || "—"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Vehicle Info */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100">
                                            <span className="text-xs font-extrabold text-dark-purple">
                                                Vehicle Information
                                            </span>
                                        </div>
                                        <div className="p-4 space-y-1.5 text-xs">
                                            <div className="font-bold text-slate-900">
                                                {[
                                                    appointment.year,
                                                    appointment.make,
                                                    appointment.model,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ") || "—"}
                                            </div>
                                            <div className="text-slate-600">
                                                Mileage:{" "}
                                                <span className="font-semibold text-slate-800">
                                                    {appointment.mileage
                                                        ? `${appointment.mileage} mi`
                                                        : "—"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Appointment Info */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100">
                                            <span className="text-xs font-extrabold text-dark-purple">
                                                Appointment Information
                                            </span>
                                        </div>
                                        <div className="p-4 space-y-1 text-xs text-slate-600">
                                            <div>
                                                Date:{" "}
                                                <span className="font-bold text-slate-900">
                                                    {appointment.appointmentDate ||
                                                        "—"}
                                                </span>
                                            </div>
                                            <div>
                                                Time:{" "}
                                                <span className="font-bold text-slate-900">
                                                    {appointment.appointmentTime ||
                                                        "—"}
                                                </span>
                                            </div>
                                            <div>
                                                Tech:{" "}
                                                <span className="font-bold text-slate-900">
                                                    {techName}
                                                </span>
                                            </div>
                                            <div>
                                                Location:{" "}
                                                <span className="font-bold text-slate-900">
                                                    {appointment.serviceLocation ||
                                                        "—"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status & Payment Status */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
                                        <div>
                                            <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">
                                                Current Status
                                            </div>
                                            <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold bg-purple/10 text-dark-purple border border-purple/20">
                                                {status}
                                            </span>
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">
                                                Payment Status
                                            </div>
                                            <span
                                                className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold border ${
                                                    paymentStatus.toLowerCase() ===
                                                    "paid"
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : paymentStatus.toLowerCase() ===
                                                            "partial"
                                                          ? "bg-blue-50 text-blue-700 border-blue-200"
                                                          : "bg-amber-50 text-amber-700 border-amber-200"
                                                }`}
                                            >
                                                {paymentStatus}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* MAIN BODY */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                    {/* LEFT 8 COLS */}
                                    <div className="lg:col-span-8 space-y-5">
                                        {/* Services & Pricing */}
                                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                            <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                                                Services &amp; Pricing
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                                                            <th className="py-2.5 px-3 w-10">
                                                                #
                                                            </th>
                                                            <th className="py-2.5 px-3">
                                                                Service /
                                                                Description
                                                            </th>
                                                            <th className="py-2.5 px-3">
                                                                Category
                                                            </th>
                                                            <th className="py-2.5 px-3 text-center w-16">
                                                                Qty
                                                            </th>
                                                            <th className="py-2.5 px-3 text-right w-24">
                                                                Price
                                                            </th>
                                                            <th className="py-2.5 px-3 text-right w-24">
                                                                Total
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100 text-xs">
                                                        {lineItems.length ===
                                                        0 ? (
                                                            <tr>
                                                                <td
                                                                    colSpan={6}
                                                                    className="py-8 text-center text-slate-400"
                                                                >
                                                                    No services
                                                                    recorded for
                                                                    this
                                                                    appointment.
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            lineItems.map(
                                                                (item, idx) => (
                                                                    <tr
                                                                        key={
                                                                            item.id
                                                                        }
                                                                    >
                                                                        <td className="py-2.5 px-3 font-semibold text-slate-500">
                                                                            {idx +
                                                                                1}
                                                                        </td>
                                                                        <td className="py-2.5 px-3">
                                                                            <div className="font-bold text-slate-900">
                                                                                {
                                                                                    item.serviceName
                                                                                }
                                                                            </div>
                                                                            {item.description && (
                                                                                <div className="text-[11px] text-slate-500">
                                                                                    {
                                                                                        item.description
                                                                                    }
                                                                                </div>
                                                                            )}
                                                                        </td>
                                                                        <td className="py-2.5 px-3">
                                                                            <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple/10 text-dark-purple">
                                                                                {item.category ||
                                                                                    "Other"}
                                                                            </span>
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-center font-semibold text-slate-800">
                                                                            {
                                                                                item.qty
                                                                            }
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-right font-semibold text-slate-800">
                                                                            $
                                                                            {item.price.toFixed(
                                                                                2,
                                                                            )}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                                                            $
                                                                            {(
                                                                                item.qty *
                                                                                item.price
                                                                            ).toFixed(
                                                                                2,
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ),
                                                            )
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                        {/* Payment Summary */}
                                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                            <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                                                Payment Summary
                                            </div>
                                            <div className="p-5 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase">
                                                        Total Amount
                                                    </div>
                                                    <div className="text-sm font-extrabold text-slate-900 mt-1">
                                                        $
                                                        {estimatedTotal.toFixed(
                                                            2,
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                                                    <div className="text-[10px] font-bold text-emerald-700 uppercase">
                                                        Amount Paid
                                                    </div>
                                                    <div className="text-sm font-extrabold text-emerald-800 mt-1">
                                                        ${amountPaid.toFixed(2)}
                                                    </div>
                                                </div>
                                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                                                    <div className="text-[10px] font-bold text-vivid-red uppercase">
                                                        Balance
                                                    </div>
                                                    <div className="text-sm font-extrabold text-vivid-red mt-1">
                                                        ${balance.toFixed(2)}
                                                    </div>
                                                </div>
                                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase">
                                                        Last Payment
                                                    </div>
                                                    <div className="text-xs font-bold text-slate-800 mt-1">
                                                        {appointment.lastPaymentDate ||
                                                        appointment.lastPaymentMethod
                                                            ? `${appointment.lastPaymentDate || ""}${appointment.lastPaymentMethod ? ` • ${appointment.lastPaymentMethod}` : ""}`
                                                            : "—"}
                                                    </div>
                                                </div>
                                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase">
                                                        Transaction ID
                                                    </div>
                                                    <div className="text-xs font-bold text-slate-800 mt-1 break-all">
                                                        {appointment.transactionId ||
                                                            "—"}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT 4 COLS: Checkout & Final Price */}
                                    <div className="lg:col-span-4">
                                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
                                            <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                                                Checkout &amp; Final Price
                                            </div>
                                            <div className="p-5 space-y-3 text-xs">
                                                <div className="flex justify-between font-bold text-slate-800">
                                                    <span>Subtotal</span>
                                                    <span>
                                                        ${subtotal.toFixed(2)}
                                                    </span>
                                                </div>
                                                {appointment.couponCode && (
                                                    <div className="flex justify-between text-slate-600 font-semibold">
                                                        <span>Coupon Code</span>
                                                        <span className="font-bold text-dark-purple">
                                                            {
                                                                appointment.couponCode
                                                            }
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between text-emerald-700 font-bold">
                                                    <span>
                                                        Discount
                                                        {appliedCoupon
                                                            ? ` (${appliedCoupon.discountPercent}%)`
                                                            : ""}
                                                    </span>
                                                    <span>
                                                        -${discount.toFixed(2)}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between text-slate-600 font-semibold">
                                                    <span>Tax (7.25%)</span>
                                                    <span>
                                                        ${tax.toFixed(2)}
                                                    </span>
                                                </div>
                                                <div className="p-3 rounded-xl bg-purple/10 border border-purple/20 flex items-center justify-between">
                                                    <span className="font-extrabold text-dark-purple">
                                                        Estimated Total
                                                    </span>
                                                    <span className="text-lg font-extrabold text-vivid-red">
                                                        $
                                                        {estimatedTotal.toFixed(
                                                            2,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* BOTTOM ACTION BAR */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
                                    <Link
                                        href={route("repair")}
                                        className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                                    >
                                        &larr; Back to Repair
                                    </Link>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition cursor-pointer"
                                        >
                                            View / Print Invoice
                                        </button>
                                        <Link
                                            href={`/repair/appointment/${appointment.id}/manage`}
                                            className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md transition"
                                        >
                                            Manage Appointment
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* A4 PRINT INVOICE VIEW */}
                            <div className="hidden print-only text-slate-900 p-4 space-y-6">
                                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                                    <div>
                                        <h1 className="text-2xl font-extrabold text-dark-purple">
                                            Wright Finder Motors
                                        </h1>
                                        <p className="text-xs text-slate-600">
                                            Avon Lake, OH &bull; Service &amp;
                                            Repair Invoice
                                        </p>
                                    </div>
                                    <div className="text-right text-xs">
                                        <div className="font-extrabold text-base">
                                            INVOICE
                                        </div>
                                        <div>Booking ID: {appointment.id}</div>
                                        <div>Status: {status}</div>
                                        <div>
                                            Payment Status: {paymentStatus}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 text-xs">
                                    <div>
                                        <div className="font-bold uppercase text-slate-500 mb-1">
                                            Customer
                                        </div>
                                        <div className="font-bold">
                                            {appointment.fullName}
                                        </div>
                                        <div>{appointment.phone}</div>
                                        <div>{appointment.email}</div>
                                    </div>
                                    <div>
                                        <div className="font-bold uppercase text-slate-500 mb-1">
                                            Vehicle
                                        </div>
                                        <div className="font-bold">
                                            {appointment.year}{" "}
                                            {appointment.make}{" "}
                                            {appointment.model}
                                        </div>
                                        <div>
                                            Mileage:{" "}
                                            {appointment.mileage || "—"} mi
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-bold uppercase text-slate-500 mb-1">
                                            Appointment
                                        </div>
                                        <div>
                                            Date: {appointment.appointmentDate}{" "}
                                            at {appointment.appointmentTime}
                                        </div>
                                        <div>Tech: {techName}</div>
                                        <div>
                                            Location:{" "}
                                            {appointment.serviceLocation}
                                        </div>
                                    </div>
                                </div>

                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b-2 border-slate-300">
                                            <th className="py-2">#</th>
                                            <th className="py-2">Service</th>
                                            <th className="py-2">Category</th>
                                            <th className="py-2 text-center">
                                                Qty
                                            </th>
                                            <th className="py-2 text-right">
                                                Price
                                            </th>
                                            <th className="py-2 text-right">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {lineItems.map((item, idx) => (
                                            <tr key={item.id}>
                                                <td className="py-2">
                                                    {idx + 1}
                                                </td>
                                                <td className="py-2">
                                                    <div className="font-bold">
                                                        {item.serviceName}
                                                    </div>
                                                    {item.description && (
                                                        <div className="text-[11px] text-slate-500">
                                                            {item.description}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-2">
                                                    {item.category}
                                                </td>
                                                <td className="py-2 text-center">
                                                    {item.qty}
                                                </td>
                                                <td className="py-2 text-right">
                                                    ${item.price.toFixed(2)}
                                                </td>
                                                <td className="py-2 text-right font-bold">
                                                    $
                                                    {(
                                                        item.qty * item.price
                                                    ).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="grid grid-cols-2 gap-6 text-xs pt-2 border-t border-slate-200">
                                    <div className="space-y-1">
                                        <div className="font-bold uppercase text-slate-500">
                                            Payment Summary
                                        </div>
                                        <div>
                                            Amount Paid: $
                                            {amountPaid.toFixed(2)}
                                        </div>
                                        <div>
                                            Balance Due: ${balance.toFixed(2)}
                                        </div>
                                        {appointment.lastPaymentDate && (
                                            <div>
                                                Last Payment:{" "}
                                                {appointment.lastPaymentDate} (
                                                {appointment.lastPaymentMethod})
                                            </div>
                                        )}
                                        {appointment.transactionId && (
                                            <div>
                                                Transaction ID:{" "}
                                                {appointment.transactionId}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <div>
                                            Subtotal: ${subtotal.toFixed(2)}
                                        </div>
                                        {discount > 0 && (
                                            <div>
                                                Discount (
                                                {appointment.couponCode}): -$
                                                {discount.toFixed(2)}
                                            </div>
                                        )}
                                        <div>
                                            Tax (7.25%): ${tax.toFixed(2)}
                                        </div>
                                        <div className="text-base font-extrabold pt-1 border-t border-slate-300">
                                            Total: ${estimatedTotal.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </main>

            <div className="no-print">
                <Footer />
            </div>
        </div>
    );
}
