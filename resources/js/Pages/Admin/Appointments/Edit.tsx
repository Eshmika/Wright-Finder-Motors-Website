import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    RepairAppointment,
    RepairService,
    ServiceCategory,
    Technician,
    fetchAllAppointments,
    fetchAllServices,
    fetchAllCategories,
    fetchAllTechnicians,
    fetchAppointmentServices,
} from "@/Services/repairService";
import { fetchAllCoupons, Coupon } from "@/Services/couponService";

interface EditableLineItem {
    id: string;
    serviceId: string;
    serviceName: string;
    description: string;
    category: string;
    qty: number;
    price: number;
}

const STATUS_OPTIONS = [
    "Pending",
    "Confirmed",
    "Rescheduled",
    "Completed",
    "Cancelled",
];

const PAYMENT_STATUS_OPTIONS = ["Unpaid", "Partial", "Paid"];

const PAYMENT_METHODS = [
    "Credit Card",
    "Debit Card",
    "Cash",
    "Zelle",
    "Check",
    "Bank Transfer",
    "Other",
];

export default function Edit({ id }: { id: string }) {
    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState<RepairAppointment | null>(
        null,
    );
    const [services, setServices] = useState<RepairService[]>([]);
    const [categories, setCategories] = useState<ServiceCategory[]>([]);
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);

    // Editable appointment fields
    const [status, setStatus] = useState("Pending");
    const [paymentStatus, setPaymentStatus] = useState("Unpaid");
    const [lineItems, setLineItems] = useState<EditableLineItem[]>([]);
    const [editingRowId, setEditingRowId] = useState<string | null>(null);

    // Coupon
    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
    const [couponError, setCouponError] = useState<string | null>(null);

    // Service Note (Internal)
    const [serviceNote, setServiceNote] = useState("");

    // Payment tracking
    const [amountPaid, setAmountPaid] = useState<number>(0);
    const [lastPaymentDate, setLastPaymentDate] = useState("");
    const [lastPaymentMethod, setLastPaymentMethod] = useState("");
    const [transactionId, setTransactionId] = useState("");

    // Record Payment form inputs
    const [payAmountInput, setPayAmountInput] = useState("");
    const [payMethodInput, setPayMethodInput] = useState("Credit Card");
    const [payDateInput, setPayDateInput] = useState(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [payRefInput, setPayRefInput] = useState("");
    const [payFeedback, setPayFeedback] = useState<string | null>(null);

    // Add Services Modal
    const [showAddModal, setShowAddModal] = useState(false);
    const [modalCategoryFilter, setModalCategoryFilter] = useState("All");
    const [modalSearch, setModalSearch] = useState("");
    const [otherName, setOtherName] = useState("");
    const [otherDesc, setOtherDesc] = useState("");
    const [otherPrice, setOtherPrice] = useState("");
    const [otherError, setOtherError] = useState<string | null>(null);

    // Save & Email states
    const [saving, setSaving] = useState(false);
    const [sendingEmail, setSendingEmail] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [apts, srvs, cats, techs, cpns, joinItems] =
                    await Promise.all([
                        fetchAllAppointments(),
                        fetchAllServices(),
                        fetchAllCategories(),
                        fetchAllTechnicians(),
                        fetchAllCoupons(),
                        fetchAppointmentServices(id),
                    ]);

                setServices(srvs);
                setCategories(cats);
                setTechnicians(techs);
                setCoupons(cpns);

                const found = apts.find(
                    (a) =>
                        a.id.trim().toLowerCase() === id.trim().toLowerCase(),
                );
                if (found) {
                    setAppointment(found);
                    setStatus(found.status || "Pending");
                    setPaymentStatus(found.paymentStatus || "Unpaid");
                    setServiceNote(found.serviceNote || "");
                    setAmountPaid(
                        parseFloat(
                            String(found.amountPaid || "0").replace(
                                /[^0-9.]/g,
                                "",
                            ),
                        ) || 0,
                    );
                    setLastPaymentDate(found.lastPaymentDate || "");
                    setLastPaymentMethod(found.lastPaymentMethod || "");
                    setTransactionId(found.transactionId || "");

                    if (found.couponCode) {
                        setCouponCode(found.couponCode);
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
                                serviceId: ji.serviceId,
                                serviceName: ji.serviceName,
                                description: ji.description,
                                category: ji.category || "Other",
                                qty: ji.qty || 1,
                                price: ji.price || 0,
                            })),
                        );
                    } else if (found.services) {
                        // Fallback: parse comma-separated services from Appointment row
                        const parts = found.services
                            .split(",")
                            .map((p) => p.trim())
                            .filter(Boolean);
                        const mapped: EditableLineItem[] = parts.map(
                            (part, idx) => {
                                const matched = srvs.find(
                                    (s) =>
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
                                        serviceId: matched.id,
                                        serviceName: matched.name,
                                        description: matched.description || "",
                                        category: matched.category || "General",
                                        qty: 1,
                                        price: p,
                                    };
                                }
                                return {
                                    id: `init-custom-${idx}`,
                                    serviceId: "",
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
    }, [id]);

    const techName = useMemo(() => {
        if (!appointment?.technicianId) return "Unassigned";
        const found = technicians.find(
            (t) =>
                t.id.trim().toLowerCase() ===
                appointment.technicianId?.trim().toLowerCase(),
        );
        return found ? found.name : appointment.technicianId;
    }, [appointment, technicians]);

    const activeCategories = useMemo(
        () =>
            categories.filter(
                (c) => (c.status || "Active").toLowerCase() === "active",
            ),
        [categories],
    );

    const activeServices = useMemo(
        () =>
            services.filter(
                (s) => (s.status || "Active").toLowerCase() === "active",
            ),
        [services],
    );

    const filteredModalServices = useMemo(() => {
        return activeServices.filter((s) => {
            if (
                modalCategoryFilter !== "All" &&
                modalCategoryFilter !== "Other" &&
                s.category.trim().toLowerCase() !==
                    modalCategoryFilter.trim().toLowerCase()
            ) {
                return false;
            }
            if (modalSearch.trim()) {
                const q = modalSearch.trim().toLowerCase();
                return (
                    s.name.toLowerCase().includes(q) ||
                    s.category.toLowerCase().includes(q) ||
                    (s.description || "").toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [activeServices, modalCategoryFilter, modalSearch]);

    // Totals
    const subtotal = useMemo(
        () =>
            lineItems.reduce(
                (sum, item) =>
                    sum + (Number(item.qty) || 1) * (Number(item.price) || 0),
                0,
            ),
        [lineItems],
    );

    const discount = useMemo(() => {
        if (!appliedCoupon) return 0;
        const pct = Number(appliedCoupon.discountPercent || 0);
        return (subtotal * pct) / 100;
    }, [subtotal, appliedCoupon]);

    const tax = useMemo(
        () => Math.max(0, subtotal - discount) * 0.0725,
        [subtotal, discount],
    );

    const estimatedTotal = useMemo(
        () => Math.max(0, subtotal - discount) + tax,
        [subtotal, discount, tax],
    );

    const balance = useMemo(
        () => Math.max(0, estimatedTotal - amountPaid),
        [estimatedTotal, amountPaid],
    );

    // Handlers
    const handleApplyCoupon = () => {
        setCouponError(null);
        const code = couponCode.trim().toUpperCase();
        if (!code) {
            setAppliedCoupon(null);
            return;
        }
        const found = coupons.find(
            (c) =>
                c.code.trim().toUpperCase() === code &&
                (c.status || "Active").toLowerCase() === "active",
        );
        if (!found) {
            setCouponError("Invalid or inactive coupon code.");
            setAppliedCoupon(null);
            return;
        }
        setAppliedCoupon(found);
    };

    const handleClearCoupon = () => {
        setCouponCode("");
        setAppliedCoupon(null);
        setCouponError(null);
    };

    const handleAddCatalogService = (srv: RepairService) => {
        const p =
            typeof srv.price === "number"
                ? srv.price
                : parseFloat(String(srv.price).replace(/[^0-9.]/g, "")) || 0;
        setLineItems((prev) => [
            ...prev,
            {
                id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                serviceId: srv.id,
                serviceName: srv.name,
                description: srv.description || "",
                category: srv.category || "General",
                qty: 1,
                price: p,
            },
        ]);
    };

    const handleAddOtherService = () => {
        setOtherError(null);
        const name = otherName.trim();
        const priceNum = parseFloat(otherPrice);
        if (!name) {
            setOtherError("Please enter a custom service name.");
            return;
        }
        if (isNaN(priceNum) || priceNum < 0) {
            setOtherError("Please enter a valid price.");
            return;
        }
        setLineItems((prev) => [
            ...prev,
            {
                id: `other-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                serviceId: "",
                serviceName: name,
                description: otherDesc.trim(),
                category: "Other",
                qty: 1,
                price: priceNum,
            },
        ]);
        setOtherName("");
        setOtherDesc("");
        setOtherPrice("");
    };

    const handleUpdateLineItem = (
        rowId: string,
        patch: Partial<EditableLineItem>,
    ) => {
        setLineItems((prev) =>
            prev.map((item) =>
                item.id === rowId ? { ...item, ...patch } : item,
            ),
        );
    };

    const handleDeleteLineItem = (rowId: string) => {
        setLineItems((prev) => prev.filter((item) => item.id !== rowId));
        if (editingRowId === rowId) setEditingRowId(null);
    };

    const handleRecordPayment = () => {
        setPayFeedback(null);
        const amt = parseFloat(payAmountInput);
        if (isNaN(amt) || amt <= 0) {
            setPayFeedback(
                "Please enter a valid payment amount greater than 0.",
            );
            return;
        }
        const newTotalPaid = Number((amountPaid + amt).toFixed(2));
        const newBalance = Number(
            Math.max(0, estimatedTotal - newTotalPaid).toFixed(2),
        );

        setAmountPaid(newTotalPaid);
        setLastPaymentDate(
            payDateInput || new Date().toISOString().slice(0, 10),
        );
        setLastPaymentMethod(payMethodInput);
        if (payRefInput.trim()) {
            setTransactionId(payRefInput.trim());
        }

        if (newBalance <= 0) {
            setPaymentStatus("Paid");
        } else if (newTotalPaid > 0) {
            setPaymentStatus("Partial");
        }

        setPayAmountInput("");
        setPayRefInput("");
        setPayFeedback(
            `Added $${amt.toFixed(2)} via ${payMethodInput}. Click "Save Changes" to sync to Google Sheets.`,
        );
    };

    const handleSaveChanges = async () => {
        if (!appointment) return;
        setSaving(true);
        setBanner(null);
        try {
            const res = await axios.post(
                route("admin.appointments.saveDetails", appointment.id),
                {
                    status,
                    paymentStatus,
                    services: lineItems
                        .map((item) => item.serviceId || item.serviceName)
                        .join(", "),
                    subtotal: Number(subtotal.toFixed(2)),
                    couponCode: appliedCoupon ? appliedCoupon.code : "",
                    discount: Number(discount.toFixed(2)),
                    tax: Number(tax.toFixed(2)),
                    estimatedTotal: Number(estimatedTotal.toFixed(2)),
                    serviceNote,
                    amountPaid: Number(amountPaid.toFixed(2)),
                    lastPaymentDate,
                    lastPaymentMethod,
                    transactionId,
                    lineItems: lineItems.map((item) => ({
                        id: item.id,
                        serviceId: item.serviceId,
                        serviceName: item.serviceName,
                        description: item.description,
                        category: item.category,
                        qty: Number(item.qty) || 1,
                        price: Number(item.price) || 0,
                        total: Number(
                            (
                                (Number(item.qty) || 1) *
                                (Number(item.price) || 0)
                            ).toFixed(2),
                        ),
                    })),
                },
            );
            if (res.data?.success) {
                setBanner({
                    type: "success",
                    text: "Appointment details, services, and payment saved to Google Sheets.",
                });
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to save changes.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error saving appointment changes.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleSendUpdatedEmail = async () => {
        if (!appointment) return;
        setSendingEmail(true);
        setBanner(null);
        try {
            const servicesDisplay = lineItems
                .map(
                    (i) =>
                        `${i.serviceName}${i.qty > 1 ? ` (x${i.qty})` : ""} – $${(i.qty * i.price).toFixed(2)}`,
                )
                .join(", ");

            const res = await axios.post(
                route("admin.appointments.sendUpdatedEmail", appointment.id),
                {
                    email: appointment.email,
                    fullName: appointment.fullName,
                    phone: appointment.phone,
                    year: appointment.year,
                    make: appointment.make,
                    model: appointment.model,
                    mileage: appointment.mileage,
                    appointmentDate: appointment.appointmentDate,
                    appointmentTime: appointment.appointmentTime,
                    serviceLocation: appointment.serviceLocation,
                    servicesDisplay,
                    subtotal: Number(subtotal.toFixed(2)),
                    couponCode: appliedCoupon ? appliedCoupon.code : "",
                    discount: Number(discount.toFixed(2)),
                    tax: Number(tax.toFixed(2)),
                    estimatedTotal: Number(estimatedTotal.toFixed(2)),
                },
            );
            if (res.data?.success) {
                setBanner({
                    type: "success",
                    text:
                        res.data.message ||
                        `Updated appointment email sent to ${appointment.email}.`,
                });
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to send email.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Failed to send updated appointment email.",
            });
        } finally {
            setSendingEmail(false);
        }
    };

    const handlePrintInvoice = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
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
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">
                                Appointment Details &amp; Checkout
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                View and manage appointment, services, pricing,
                                payment, and final checkout.
                            </p>
                        </div>
                    </div>
                    <div className="inline-flex items-center px-4 py-2 rounded-xl bg-dark-purple text-white text-xs font-bold shadow-sm">
                        Booking ID: {id}
                    </div>
                </div>
            }
        >
            <Head title={`Appointment ${id} - Wright Finder Motors Admin`} />

            <style>{`
                @media print {
                    @page { size: A4 portrait; margin: 12mm; }
                    body { background: #fff !important; }
                    .no-print { display: none !important; }
                    .print-only { display: block !important; }
                }
            `}</style>

            {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                    Loading appointment details...
                </div>
            ) : !appointment ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                    <p className="text-sm font-bold text-slate-800">
                        Appointment {id} not found.
                    </p>
                    <Link
                        href={route("admin.appointments.index")}
                        className="inline-flex px-4 py-2 rounded-xl bg-dark-purple text-white text-xs font-bold"
                    >
                        &larr; Back to Appointments
                    </Link>
                </div>
            ) : (
                <>
                    {/* SCREEN VIEW */}
                    <div className="space-y-5 no-print">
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

                        {/* TOP 4 CARDS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            {/* Customer Info */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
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
                                <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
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
                                <div className="bg-purple/10 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
                                    <span className="text-xs font-extrabold text-dark-purple">
                                        Appointment Information
                                    </span>
                                </div>
                                <div className="p-4 space-y-1 text-xs text-slate-600">
                                    <div>
                                        Date:{" "}
                                        <span className="font-bold text-slate-900">
                                            {appointment.appointmentDate || "—"}
                                        </span>
                                    </div>
                                    <div>
                                        Time:{" "}
                                        <span className="font-bold text-slate-900">
                                            {appointment.appointmentTime || "—"}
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
                                            {appointment.serviceLocation || "—"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Status & Payment Status */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Current Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) =>
                                            setStatus(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800"
                                    >
                                        {STATUS_OPTIONS.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Payment Status
                                    </label>
                                    <select
                                        value={paymentStatus}
                                        onChange={(e) =>
                                            setPaymentStatus(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800"
                                    >
                                        {PAYMENT_STATUS_OPTIONS.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* MAIN BODY: 8 cols left + 4 cols right */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* LEFT 8 COLS */}
                            <div className="lg:col-span-8 space-y-5">
                                {/* Services & Pricing (Editable) */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="bg-dark-purple px-5 py-3 flex items-center justify-between gap-3">
                                        <span className="text-white font-bold text-sm">
                                            Services &amp; Pricing (Editable)
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowAddModal(true)
                                            }
                                            className="px-3.5 py-1.5 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                                        >
                                            + Add Services
                                        </button>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                                                    <th className="py-2.5 px-3 w-10">
                                                        #
                                                    </th>
                                                    <th className="py-2.5 px-3">
                                                        Service / Description
                                                    </th>
                                                    <th className="py-2.5 px-3">
                                                        Category
                                                    </th>
                                                    <th className="py-2.5 px-3 w-20">
                                                        Qty
                                                    </th>
                                                    <th className="py-2.5 px-3 w-28">
                                                        Price ($)
                                                    </th>
                                                    <th className="py-2.5 px-3 w-24 text-right">
                                                        Total
                                                    </th>
                                                    <th className="py-2.5 px-3 w-24 text-center">
                                                        Action
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 text-xs">
                                                {lineItems.length === 0 ? (
                                                    <tr>
                                                        <td
                                                            colSpan={7}
                                                            className="py-8 text-center text-slate-400"
                                                        >
                                                            No services added.
                                                            Click &ldquo;+ Add
                                                            Services&rdquo; to
                                                            add services.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    lineItems.map(
                                                        (item, idx) => {
                                                            const isEditing =
                                                                editingRowId ===
                                                                item.id;
                                                            const rowTotal =
                                                                (Number(
                                                                    item.qty,
                                                                ) || 1) *
                                                                (Number(
                                                                    item.price,
                                                                ) || 0);
                                                            return (
                                                                <tr
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    className="hover:bg-slate-50/70"
                                                                >
                                                                    <td className="py-2.5 px-3 font-semibold text-slate-500">
                                                                        {idx +
                                                                            1}
                                                                    </td>
                                                                    <td className="py-2.5 px-3">
                                                                        {isEditing ? (
                                                                            <div className="space-y-1.5">
                                                                                <input
                                                                                    type="text"
                                                                                    value={
                                                                                        item.serviceName
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) =>
                                                                                        handleUpdateLineItem(
                                                                                            item.id,
                                                                                            {
                                                                                                serviceName:
                                                                                                    e
                                                                                                        .target
                                                                                                        .value,
                                                                                            },
                                                                                        )
                                                                                    }
                                                                                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-800"
                                                                                />
                                                                                <input
                                                                                    type="text"
                                                                                    placeholder="Description (optional)"
                                                                                    value={
                                                                                        item.description
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) =>
                                                                                        handleUpdateLineItem(
                                                                                            item.id,
                                                                                            {
                                                                                                description:
                                                                                                    e
                                                                                                        .target
                                                                                                        .value,
                                                                                            },
                                                                                        )
                                                                                    }
                                                                                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] bg-white text-slate-600"
                                                                                />
                                                                            </div>
                                                                        ) : (
                                                                            <div>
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
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td className="py-2.5 px-3">
                                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple/10 text-dark-purple">
                                                                            {item.category ||
                                                                                "Other"}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-2.5 px-3">
                                                                        <input
                                                                            type="number"
                                                                            min={
                                                                                1
                                                                            }
                                                                            value={
                                                                                item.qty
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                handleUpdateLineItem(
                                                                                    item.id,
                                                                                    {
                                                                                        qty: Math.max(
                                                                                            1,
                                                                                            parseInt(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                                10,
                                                                                            ) ||
                                                                                                1,
                                                                                        ),
                                                                                    },
                                                                                )
                                                                            }
                                                                            className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-center bg-white text-slate-800"
                                                                        />
                                                                    </td>
                                                                    <td className="py-2.5 px-3">
                                                                        <input
                                                                            type="number"
                                                                            min={
                                                                                0
                                                                            }
                                                                            step="0.01"
                                                                            value={
                                                                                item.price
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                handleUpdateLineItem(
                                                                                    item.id,
                                                                                    {
                                                                                        price:
                                                                                            parseFloat(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                            ) ||
                                                                                            0,
                                                                                    },
                                                                                )
                                                                            }
                                                                            className="w-24 px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white text-slate-800"
                                                                        />
                                                                    </td>
                                                                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                                                        $
                                                                        {rowTotal.toFixed(
                                                                            2,
                                                                        )}
                                                                    </td>
                                                                    <td className="py-2.5 px-3">
                                                                        <div className="flex items-center justify-center gap-1.5">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setEditingRowId(
                                                                                        isEditing
                                                                                            ? null
                                                                                            : item.id,
                                                                                    )
                                                                                }
                                                                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-purple/10 text-dark-purple cursor-pointer"
                                                                                title={
                                                                                    isEditing
                                                                                        ? "Done editing"
                                                                                        : "Edit service"
                                                                                }
                                                                            >
                                                                                <svg
                                                                                    className="w-3.5 h-3.5"
                                                                                    fill="none"
                                                                                    viewBox="0 0 24 24"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth={
                                                                                        2
                                                                                    }
                                                                                >
                                                                                    <path
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                                                                    />
                                                                                </svg>
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleDeleteLineItem(
                                                                                        item.id,
                                                                                    )
                                                                                }
                                                                                className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-vivid-red cursor-pointer"
                                                                                title="Delete service"
                                                                            >
                                                                                <svg
                                                                                    className="w-3.5 h-3.5"
                                                                                    fill="none"
                                                                                    viewBox="0 0 24 24"
                                                                                    stroke="currentColor"
                                                                                    strokeWidth={
                                                                                        2
                                                                                    }
                                                                                >
                                                                                    <path
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                                    />
                                                                                </svg>
                                                                            </button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        },
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
                                        Price edits here apply only to this
                                        appointment and do not affect original
                                        catalog prices in the Services tab.
                                    </div>
                                </div>

                                {/* Service Note (Internal) */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="bg-purple/10 px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-extrabold text-dark-purple">
                                            Service Note (Internal)
                                        </span>
                                        <span className="text-[11px] text-slate-500">
                                            {serviceNote.length} / 500
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <textarea
                                            rows={3}
                                            maxLength={500}
                                            placeholder="Add internal technician or checkout notes..."
                                            value={serviceNote}
                                            onChange={(e) =>
                                                setServiceNote(e.target.value)
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                        />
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
                                                ${estimatedTotal.toFixed(2)}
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
                                                {lastPaymentDate ||
                                                lastPaymentMethod
                                                    ? `${lastPaymentDate}${lastPaymentMethod ? ` • ${lastPaymentMethod}` : ""}`
                                                    : "—"}
                                            </div>
                                        </div>
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                            <div className="text-[10px] font-bold text-slate-500 uppercase">
                                                Transaction ID
                                            </div>
                                            <div className="text-xs font-bold text-slate-800 mt-1 break-all">
                                                {transactionId || "—"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT 4 COLS */}
                            <div className="lg:col-span-4 space-y-5">
                                {/* Checkout & Final Price */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                                        Checkout &amp; Final Price
                                    </div>
                                    <div className="p-5 space-y-3 text-xs">
                                        <div className="flex justify-between font-bold text-slate-800">
                                            <span>Subtotal</span>
                                            <span>${subtotal.toFixed(2)}</span>
                                        </div>

                                        <div className="space-y-1.5 pt-1">
                                            <label className="block font-bold text-dark-purple">
                                                Coupon Code
                                            </label>
                                            <div className="flex gap-1.5">
                                                <input
                                                    type="text"
                                                    placeholder="Enter coupon"
                                                    value={couponCode}
                                                    onChange={(e) =>
                                                        setCouponCode(
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs uppercase bg-white text-slate-800"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleApplyCoupon}
                                                    className="px-3 py-1.5 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                                                >
                                                    Apply
                                                </button>
                                                {appliedCoupon && (
                                                    <button
                                                        type="button"
                                                        onClick={
                                                            handleClearCoupon
                                                        }
                                                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                                                        title="Remove coupon"
                                                    >
                                                        &times;
                                                    </button>
                                                )}
                                            </div>
                                            {couponError && (
                                                <p className="text-[11px] text-vivid-red font-semibold">
                                                    {couponError}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex justify-between text-emerald-700 font-bold">
                                            <span>
                                                Discount
                                                {appliedCoupon
                                                    ? ` (${appliedCoupon.discountPercent}%)`
                                                    : ""}
                                            </span>
                                            <span>-${discount.toFixed(2)}</span>
                                        </div>

                                        <div className="flex justify-between text-slate-600 font-semibold">
                                            <span>Tax (7.25%)</span>
                                            <span>${tax.toFixed(2)}</span>
                                        </div>

                                        <div className="p-3 rounded-xl bg-purple/10 border border-purple/20 flex items-center justify-between">
                                            <span className="font-extrabold text-dark-purple">
                                                Estimated Total
                                            </span>
                                            <span className="text-lg font-extrabold text-vivid-red">
                                                ${estimatedTotal.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Payment */}
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="bg-emerald-700 px-5 py-3 text-white font-bold text-sm">
                                        Record Payment
                                    </div>
                                    <div className="p-5 space-y-3 text-xs">
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                Amount ($)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder={balance.toFixed(2)}
                                                value={payAmountInput}
                                                onChange={(e) =>
                                                    setPayAmountInput(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                Method
                                            </label>
                                            <select
                                                value={payMethodInput}
                                                onChange={(e) =>
                                                    setPayMethodInput(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                            >
                                                {PAYMENT_METHODS.map((m) => (
                                                    <option key={m} value={m}>
                                                        {m}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                Date
                                            </label>
                                            <input
                                                type="date"
                                                value={payDateInput}
                                                onChange={(e) =>
                                                    setPayDateInput(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                Reference / Transaction ID
                                                (Optional)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g., Auth #784521"
                                                value={payRefInput}
                                                onChange={(e) =>
                                                    setPayRefInput(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                            />
                                        </div>
                                        {payFeedback && (
                                            <p className="text-[11px] font-semibold text-emerald-700">
                                                {payFeedback}
                                            </p>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleRecordPayment}
                                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                                        >
                                            ✓ Update Payment
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BOTTOM ACTION BAR */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
                            <Link
                                href={route("admin.appointments.index")}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                            >
                                &larr; Back to List
                            </Link>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={handlePrintInvoice}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition cursor-pointer"
                                >
                                    View / Print Invoice
                                </button>
                                <button
                                    type="button"
                                    disabled={sendingEmail}
                                    onClick={handleSendUpdatedEmail}
                                    className="px-4 py-2.5 rounded-xl border border-purple/30 bg-purple/10 hover:bg-purple/20 text-dark-purple text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                                >
                                    {sendingEmail
                                        ? "Sending..."
                                        : "Send Updated Estimate"}
                                </button>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={handleSaveChanges}
                                    className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                                >
                                    {saving ? "Saving..." : "✓ Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ADD SERVICES MODAL */}
                    {showAddModal && (
                        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
                                <div className="bg-dark-purple px-5 py-3.5 flex items-center justify-between text-white">
                                    <h3 className="text-sm font-bold">
                                        Select Service to Add
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="text-white/80 hover:text-white text-lg font-bold cursor-pointer"
                                    >
                                        &times;
                                    </button>
                                </div>

                                <div className="p-4 border-b border-slate-100 space-y-3">
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            "All",
                                            ...activeCategories.map(
                                                (c) => c.name,
                                            ),
                                            "Other",
                                        ].map((catName) => (
                                            <button
                                                key={catName}
                                                type="button"
                                                onClick={() =>
                                                    setModalCategoryFilter(
                                                        catName,
                                                    )
                                                }
                                                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                                    modalCategoryFilter ===
                                                    catName
                                                        ? "bg-dark-purple text-white"
                                                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                }`}
                                            >
                                                {catName}
                                            </button>
                                        ))}
                                    </div>
                                    {modalCategoryFilter !== "Other" && (
                                        <input
                                            type="text"
                                            placeholder="Search services..."
                                            value={modalSearch}
                                            onChange={(e) =>
                                                setModalSearch(e.target.value)
                                            }
                                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                        />
                                    )}
                                </div>

                                <div className="p-4 overflow-y-auto flex-1">
                                    {modalCategoryFilter === "Other" ? (
                                        <div className="space-y-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                                    Custom Service Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g., Replace Air Filter"
                                                    value={otherName}
                                                    onChange={(e) =>
                                                        setOtherName(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                                    Description (Optional)
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Brief service description"
                                                    value={otherDesc}
                                                    onChange={(e) =>
                                                        setOtherDesc(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                                    Price ($) *
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    value={otherPrice}
                                                    onChange={(e) =>
                                                        setOtherPrice(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                                />
                                            </div>
                                            {otherError && (
                                                <p className="text-xs text-vivid-red font-semibold">
                                                    {otherError}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleAddOtherService();
                                                }}
                                                className="px-4 py-2 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold cursor-pointer"
                                            >
                                                + Add Custom Service
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {filteredModalServices.map(
                                                (srv) => {
                                                    const p =
                                                        typeof srv.price ===
                                                        "number"
                                                            ? srv.price
                                                            : parseFloat(
                                                                  String(
                                                                      srv.price,
                                                                  ).replace(
                                                                      /[^0-9.]/g,
                                                                      "",
                                                                  ),
                                                              ) || 0;
                                                    return (
                                                        <div
                                                            key={srv.id}
                                                            className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50"
                                                        >
                                                            <div>
                                                                <div className="text-xs font-bold text-slate-900">
                                                                    {srv.name}
                                                                </div>
                                                                <div className="text-[11px] text-slate-500">
                                                                    {
                                                                        srv.category
                                                                    }
                                                                    {srv.description
                                                                        ? ` • ${srv.description}`
                                                                        : ""}
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-3 shrink-0">
                                                                <span className="text-xs font-extrabold text-slate-900">
                                                                    $
                                                                    {p.toFixed(
                                                                        2,
                                                                    )}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleAddCatalogService(
                                                                            srv,
                                                                        )
                                                                    }
                                                                    className="px-3 py-1.5 rounded-lg bg-dark-purple hover:bg-purple text-white text-[11px] font-bold cursor-pointer"
                                                                >
                                                                    + Add
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* A4 PRINT INVOICE VIEW */}
                    <div className="hidden print-only text-slate-900 p-4 space-y-6">
                        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                            <div>
                                <h1 className="text-2xl font-extrabold text-dark-purple">
                                    Wright Finder Motors
                                </h1>
                                <p className="text-xs text-slate-600">
                                    Avon Lake, OH &bull; Service &amp; Repair
                                    Invoice
                                </p>
                            </div>
                            <div className="text-right text-xs">
                                <div className="font-extrabold text-base">
                                    INVOICE
                                </div>
                                <div>Booking ID: {appointment.id}</div>
                                <div>Status: {status}</div>
                                <div>Payment Status: {paymentStatus}</div>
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
                                    {appointment.year} {appointment.make}{" "}
                                    {appointment.model}
                                </div>
                                <div>
                                    Mileage: {appointment.mileage || "—"} mi
                                </div>
                            </div>
                            <div>
                                <div className="font-bold uppercase text-slate-500 mb-1">
                                    Appointment
                                </div>
                                <div>
                                    Date: {appointment.appointmentDate} at{" "}
                                    {appointment.appointmentTime}
                                </div>
                                <div>Tech: {techName}</div>
                                <div>
                                    Location: {appointment.serviceLocation}
                                </div>
                            </div>
                        </div>

                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b-2 border-slate-300">
                                    <th className="py-2">#</th>
                                    <th className="py-2">Service</th>
                                    <th className="py-2">Category</th>
                                    <th className="py-2 text-center">Qty</th>
                                    <th className="py-2 text-right">Price</th>
                                    <th className="py-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {lineItems.map((item, idx) => (
                                    <tr key={item.id}>
                                        <td className="py-2">{idx + 1}</td>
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
                                            {(item.qty * item.price).toFixed(2)}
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
                                <div>Amount Paid: ${amountPaid.toFixed(2)}</div>
                                <div>Balance Due: ${balance.toFixed(2)}</div>
                                {lastPaymentDate && (
                                    <div>
                                        Last Payment: {lastPaymentDate} (
                                        {lastPaymentMethod})
                                    </div>
                                )}
                                {transactionId && (
                                    <div>Transaction ID: {transactionId}</div>
                                )}
                            </div>
                            <div className="space-y-1 text-right">
                                <div>Subtotal: ${subtotal.toFixed(2)}</div>
                                {discount > 0 && (
                                    <div>
                                        Discount ({appliedCoupon?.code}): -$
                                        {discount.toFixed(2)}
                                    </div>
                                )}
                                <div>Tax (7.25%): ${tax.toFixed(2)}</div>
                                <div className="text-base font-extrabold pt-1 border-t border-slate-300">
                                    Total: ${estimatedTotal.toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </AuthenticatedLayout>
    );
}
