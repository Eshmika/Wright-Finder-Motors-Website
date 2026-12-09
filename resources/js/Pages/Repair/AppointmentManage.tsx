import React, { useState, useEffect, useMemo } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import axios from "axios";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import { PageProps } from "@/types";
import {
    RepairAppointment,
    RepairService,
    ServiceCategory,
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    fetchAllAppointments,
    fetchAllServices,
    fetchAllCategories,
    fetchAllTechnicians,
    fetchTechnicianBlockTimes,
    fetchTechnicianDaysOff,
    fetchAppointmentServices,
    getAvailableTechniciansForSlot,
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

const TIME_SLOTS = [
    "8:00 AM",
    "9:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "1:00 PM",
    "2:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM",
];

const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

export default function AppointmentManage({
    appointmentId,
}: {
    appointmentId: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState<RepairAppointment | null>(
        null,
    );
    const [allAppointments, setAllAppointments] = useState<RepairAppointment[]>(
        [],
    );
    const [services, setServices] = useState<RepairService[]>([]);
    const [categories, setCategories] = useState<ServiceCategory[]>([]);
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [blockTimes, setBlockTimes] = useState<TechnicianBlockTime[]>([]);
    const [daysOff, setDaysOff] = useState<TechnicianDaysOff[]>([]);
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

    // Editable fields
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("10:00 AM");
    const [calMonth, setCalMonth] = useState(today.getMonth());
    const [calYear, setCalYear] = useState(today.getFullYear());
    const [serviceLocation, setServiceLocation] = useState("At Our Shop");
    const [lineItems, setLineItems] = useState<EditableLineItem[]>([]);

    // Add Services Modal (NO "Other" category)
    const [showAddModal, setShowAddModal] = useState(false);
    const [modalCategoryFilter, setModalCategoryFilter] = useState("All");
    const [modalSearch, setModalSearch] = useState("");

    // Save state
    const [saving, setSaving] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [apts, srvs, cats, techs, blks, offs, cpns, joinItems] =
                    await Promise.all([
                        fetchAllAppointments(),
                        fetchAllServices(),
                        fetchAllCategories(),
                        fetchAllTechnicians(),
                        fetchTechnicianBlockTimes(),
                        fetchTechnicianDaysOff(),
                        fetchAllCoupons(),
                        fetchAppointmentServices(appointmentId),
                    ]);

                setAllAppointments(apts);
                setServices(srvs);
                setCategories(cats);
                setTechnicians(techs);
                setBlockTimes(blks);
                setDaysOff(offs);

                const found = apts.find(
                    (a) =>
                        a.id.trim().toLowerCase() ===
                        appointmentId.trim().toLowerCase(),
                );
                if (found) {
                    setAppointment(found);
                    setServiceLocation(found.serviceLocation || "At Our Shop");

                    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                    const parsed = found.appointmentDate
                        ? new Date(`${found.appointmentDate}T00:00:00`)
                        : null;
                    if (parsed && !isNaN(parsed.getTime()) && parsed >= today) {
                        setSelectedDate(found.appointmentDate);
                        setCalMonth(parsed.getMonth());
                        setCalYear(parsed.getFullYear());
                    } else {
                        setSelectedDate(todayIso);
                        setCalMonth(today.getMonth());
                        setCalYear(today.getFullYear());
                    }
                    setSelectedTime(found.appointmentTime || "10:00 AM");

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
                                serviceId: ji.serviceId,
                                serviceName: ji.serviceName,
                                description: ji.description,
                                category: ji.category || "General",
                                qty: ji.qty || 1,
                                price: ji.price || 0,
                            })),
                        );
                    } else if (found.services) {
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
                                    category: "General",
                                    qty: 1,
                                    price: 0,
                                };
                            },
                        );
                        setLineItems(mapped);
                    }
                }
            } catch (err) {
                console.error("Failed to load appointment:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [appointmentId, today]);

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

    const slotAvailability = useMemo(() => {
        const map: Record<string, Technician[]> = {};
        if (!selectedDate) return map;
        const otherApts = allAppointments.filter(
            (a) =>
                a.id.trim().toLowerCase() !==
                appointmentId.trim().toLowerCase(),
        );
        TIME_SLOTS.forEach((slot) => {
            map[slot] = getAvailableTechniciansForSlot(
                selectedDate,
                slot,
                technicians,
                blockTimes,
                daysOff,
                otherApts,
            );
        });
        return map;
    }, [
        selectedDate,
        technicians,
        blockTimes,
        daysOff,
        allAppointments,
        appointmentId,
    ]);

    useEffect(() => {
        if (technicians.length === 0 || !selectedDate) return;
        const curAvail = slotAvailability[selectedTime] || [];
        if (curAvail.length === 0) {
            const firstAvail = TIME_SLOTS.find(
                (s) => (slotAvailability[s] || []).length > 0,
            );
            setSelectedTime(firstAvail || "");
        }
    }, [selectedDate, slotAvailability, technicians.length]);

    const assignedTech = useMemo(() => {
        if (!selectedTime) return null;
        const list = slotAvailability[selectedTime] || [];
        return list.length > 0 ? list[0] : null;
    }, [selectedTime, slotAvailability]);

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

    const handleUpdateQty = (rowId: string, qty: number) => {
        setLineItems((prev) =>
            prev.map((item) =>
                item.id === rowId ? { ...item, qty: Math.max(1, qty) } : item,
            ),
        );
    };

    const handleDeleteLineItem = (rowId: string) => {
        setLineItems((prev) => prev.filter((item) => item.id !== rowId));
    };

    const handleSaveChanges = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!appointment) return;
        setBanner(null);
        if (lineItems.length === 0) {
            setBanner({
                type: "error",
                text: "Please keep at least one service in your appointment.",
            });
            return;
        }
        if (!selectedDate || !selectedTime) {
            setBanner({
                type: "error",
                text: "Please select an available date and time.",
            });
            return;
        }
        if (technicians.length > 0 && !assignedTech) {
            setBanner({
                type: "error",
                text: "No technician is available for the selected slot.",
            });
            return;
        }

        setSaving(true);
        try {
            const res = await axios.post(
                route("repair.appointment.update", appointmentId),
                {
                    appointmentDate: selectedDate,
                    appointmentTime: selectedTime,
                    serviceLocation,
                    technicianId: assignedTech ? assignedTech.id : "",
                    services: lineItems
                        .map((i) => i.serviceId || i.serviceName)
                        .join(", "),
                    subtotal: Number(subtotal.toFixed(2)),
                    discount: Number(discount.toFixed(2)),
                    tax: Number(tax.toFixed(2)),
                    estimatedTotal: Number(estimatedTotal.toFixed(2)),
                    lineItems: lineItems.map((i) => ({
                        id: i.id,
                        serviceId: i.serviceId,
                        serviceName: i.serviceName,
                        description: i.description,
                        category: i.category,
                        qty: Number(i.qty) || 1,
                        price: Number(i.price) || 0,
                        total: Number(
                            (
                                (Number(i.qty) || 1) * (Number(i.price) || 0)
                            ).toFixed(2),
                        ),
                    })),
                },
            );
            if (res.data?.success) {
                setBanner({
                    type: "success",
                    text: "Your appointment changes have been saved successfully!",
                });
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to update appointment.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error updating appointment.",
            });
        } finally {
            setSaving(false);
        }
    };

    const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const status = appointment?.status || "Pending";
    const isPending = status.trim().toLowerCase() === "pending";
    const paymentStatus = appointment?.paymentStatus || "Unpaid";

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-poppins selection:bg-vivid-red selection:text-white">
            <Head
                title={`Manage Appointment ${appointmentId} – Wright Finder Motors`}
            />

            <Header user={auth?.user} />

            <main className="flex-1">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 lg:py-20 py-5">
                    {loading ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center">
                            <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs font-semibold text-slate-600">
                                Loading appointment details...
                            </p>
                        </div>
                    ) : !appointment ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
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
                    ) : !isPending ? (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 max-w-xl mx-auto text-center space-y-4">
                            <div className="w-14 h-14 rounded-2xl bg-purple/10 text-dark-purple flex items-center justify-center mx-auto">
                                <svg
                                    className="w-7 h-7"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                    />
                                </svg>
                            </div>
                            <div className="space-y-1.5">
                                <span className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold bg-purple/10 text-dark-purple border border-purple/20">
                                    Booking ID: {appointment.id} &bull; Status:{" "}
                                    {status}
                                </span>
                                <h1 className="text-xl font-extrabold text-slate-900 pt-1">
                                    Appointment Cannot Be Modified
                                </h1>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Online changes are only available while an
                                    appointment is in{" "}
                                    <strong className="text-slate-700">
                                        Pending
                                    </strong>{" "}
                                    status. Because this appointment is
                                    currently{" "}
                                    <strong className="text-slate-700">
                                        {status}
                                    </strong>
                                    , please contact Wright Finder Motors at{" "}
                                    <strong className="text-dark-purple">
                                        +1 937-475-4737
                                    </strong>{" "}
                                    for any assistance.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <Link
                                    href={route(
                                        "repair.appointment.show",
                                        appointment.id,
                                    )}
                                    className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-sm transition"
                                >
                                    View Appointment Details
                                </Link>
                                <Link
                                    href={route("repair")}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                                >
                                    &larr; Back to Repair
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSaveChanges}
                            className="space-y-5"
                        >
                            {/* Title Bar */}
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
                                            Manage Appointment
                                        </h1>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Reschedule your date &amp; time or
                                            update your selected services.
                                        </p>
                                    </div>
                                </div>
                                <div className="inline-flex items-center px-4 py-2 rounded-xl bg-dark-purple text-white text-xs font-bold shadow-sm">
                                    Booking ID: {appointment.id}
                                </div>
                            </div>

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

                            {/* TOP 3 INFO CARDS */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">
                                            Status
                                        </div>
                                        <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold bg-purple/10 text-dark-purple border border-purple/20">
                                            {status}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[11px] font-bold text-slate-500 uppercase mb-1">
                                            Payment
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

                            {/* MAIN BODY: 8 cols left + 4 cols right */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                {/* LEFT 8 COLS */}
                                <div className="lg:col-span-8 space-y-5">
                                    {/* Appointment Information (Reschedule Appointment) */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="bg-dark-purple px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-white">
                                            <span className="font-bold text-sm">
                                                Appointment Information
                                                (Reschedule)
                                            </span>
                                            <span className="text-[11px] font-bold bg-white/15 px-3 py-1 rounded-full">
                                                Assigned Tech:{" "}
                                                {assignedTech
                                                    ? assignedTech.name
                                                    : "No technician available"}
                                            </span>
                                        </div>
                                        <div className="p-5 space-y-4">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {/* Calendar */}
                                                <div className="border border-slate-200 rounded-xl p-3">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                calMonth === 0
                                                                    ? (setCalMonth(
                                                                          11,
                                                                      ),
                                                                      setCalYear(
                                                                          (y) =>
                                                                              y -
                                                                              1,
                                                                      ))
                                                                    : setCalMonth(
                                                                          (m) =>
                                                                              m -
                                                                              1,
                                                                      )
                                                            }
                                                            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                                                        >
                                                            &lt;
                                                        </button>
                                                        <span className="text-xs font-extrabold text-slate-900">
                                                            {
                                                                MONTH_NAMES[
                                                                    calMonth
                                                                ]
                                                            }{" "}
                                                            {calYear}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                calMonth === 11
                                                                    ? (setCalMonth(
                                                                          0,
                                                                      ),
                                                                      setCalYear(
                                                                          (y) =>
                                                                              y +
                                                                              1,
                                                                      ))
                                                                    : setCalMonth(
                                                                          (m) =>
                                                                              m +
                                                                              1,
                                                                      )
                                                            }
                                                            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                                                        >
                                                            &gt;
                                                        </button>
                                                    </div>
                                                    <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-1">
                                                        {[
                                                            "Sun",
                                                            "Mon",
                                                            "Tue",
                                                            "Wed",
                                                            "Thu",
                                                            "Fri",
                                                            "Sat",
                                                        ].map((d) => (
                                                            <div key={d}>
                                                                {d}
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                                                        {Array.from({
                                                            length: firstDayOfMonth,
                                                        }).map((_, i) => (
                                                            <div
                                                                key={`me-${i}`}
                                                            />
                                                        ))}
                                                        {Array.from({
                                                            length: daysInMonth,
                                                        }).map((_, idx) => {
                                                            const dayNum =
                                                                idx + 1;
                                                            const cellDate =
                                                                new Date(
                                                                    calYear,
                                                                    calMonth,
                                                                    dayNum,
                                                                );
                                                            const isPast =
                                                                cellDate <
                                                                today;
                                                            const iso = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                                                            return (
                                                                <button
                                                                    key={dayNum}
                                                                    type="button"
                                                                    disabled={
                                                                        isPast
                                                                    }
                                                                    onClick={() =>
                                                                        setSelectedDate(
                                                                            iso,
                                                                        )
                                                                    }
                                                                    className={`py-1 rounded-lg font-semibold transition ${
                                                                        isPast
                                                                            ? "text-slate-300 cursor-not-allowed"
                                                                            : selectedDate ===
                                                                                iso
                                                                              ? "bg-vivid-red text-white shadow-sm cursor-pointer"
                                                                              : "text-slate-700 hover:bg-purple/10 cursor-pointer"
                                                                    }`}
                                                                >
                                                                    {dayNum}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Time Slots */}
                                                <div className="grid grid-cols-2 gap-2 content-start">
                                                    {TIME_SLOTS.map((slot) => {
                                                        const availCount =
                                                            technicians.length ===
                                                            0
                                                                ? 1
                                                                : (
                                                                      slotAvailability[
                                                                          slot
                                                                      ] || []
                                                                  ).length;
                                                        const isUnavailable =
                                                            availCount === 0;
                                                        return (
                                                            <button
                                                                key={slot}
                                                                type="button"
                                                                disabled={
                                                                    isUnavailable
                                                                }
                                                                onClick={() =>
                                                                    setSelectedTime(
                                                                        slot,
                                                                    )
                                                                }
                                                                className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                                                                    isUnavailable
                                                                        ? "bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed line-through"
                                                                        : selectedTime ===
                                                                            slot
                                                                          ? "bg-vivid-red text-white border-vivid-red shadow-sm cursor-pointer"
                                                                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 cursor-pointer"
                                                                }`}
                                                            >
                                                                {slot}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Service Location */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                                {[
                                                    "At Our Shop",
                                                    "Mobile Service",
                                                ].map((loc) => (
                                                    <button
                                                        key={loc}
                                                        type="button"
                                                        onClick={() =>
                                                            setServiceLocation(
                                                                loc,
                                                            )
                                                        }
                                                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                                                            serviceLocation ===
                                                            loc
                                                                ? "border-vivid-red bg-red-50/40"
                                                                : "border-slate-200 bg-white"
                                                        }`}
                                                    >
                                                        <div className="text-xs font-extrabold text-slate-900">
                                                            {loc}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Services & Pricing (Editable) */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="bg-dark-purple px-5 py-3 flex items-center justify-between gap-3">
                                            <span className="text-white font-bold text-sm">
                                                Services &amp; Pricing
                                                (Editable)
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
                                                            Service /
                                                            Description
                                                        </th>
                                                        <th className="py-2.5 px-3">
                                                            Category
                                                        </th>
                                                        <th className="py-2.5 px-3 w-20 text-center">
                                                            Qty
                                                        </th>
                                                        <th className="py-2.5 px-3 text-right w-24">
                                                            Price
                                                        </th>
                                                        <th className="py-2.5 px-3 text-right w-24">
                                                            Total
                                                        </th>
                                                        <th className="py-2.5 px-3 text-center w-16">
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
                                                                No services
                                                                selected. Click
                                                                &ldquo;+ Add
                                                                Services&rdquo;
                                                                to add services.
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
                                                                                "General"}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-2.5 px-3 text-center">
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
                                                                                handleUpdateQty(
                                                                                    item.id,
                                                                                    parseInt(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                        10,
                                                                                    ) ||
                                                                                        1,
                                                                                )
                                                                            }
                                                                            className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-center bg-white text-slate-800"
                                                                        />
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
                                                                    <td className="py-2.5 px-3 text-center">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleDeleteLineItem(
                                                                                    item.id,
                                                                                )
                                                                            }
                                                                            className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-vivid-red cursor-pointer"
                                                                            title="Remove service"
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
                                                                    </td>
                                                                </tr>
                                                            ),
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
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
                                                        {appointment.couponCode}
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

                                            <div className="pt-2 space-y-2.5">
                                                <button
                                                    type="submit"
                                                    disabled={saving}
                                                    className="w-full py-3 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {saving
                                                        ? "Saving Changes..."
                                                        : "✓ Save Changes"}
                                                </button>
                                                <Link
                                                    href={route(
                                                        "repair.appointment.show",
                                                        appointmentId,
                                                    )}
                                                    className="block w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-center text-xs font-bold transition"
                                                >
                                                    View Appointment Summary
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </main>

            {/* SELECT SERVICE TO ADD MODAL (Catalog Only — No "Other" section) */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
                                    ...activeCategories.map((c) => c.name),
                                ].map((catName) => (
                                    <button
                                        key={catName}
                                        type="button"
                                        onClick={() =>
                                            setModalCategoryFilter(catName)
                                        }
                                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                            modalCategoryFilter === catName
                                                ? "bg-dark-purple text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {catName}
                                    </button>
                                ))}
                            </div>
                            <input
                                type="text"
                                placeholder="Search services..."
                                value={modalSearch}
                                onChange={(e) => setModalSearch(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            />
                        </div>

                        <div className="p-4 overflow-y-auto flex-1 space-y-2">
                            {filteredModalServices.map((srv) => {
                                const p =
                                    typeof srv.price === "number"
                                        ? srv.price
                                        : parseFloat(
                                              String(srv.price).replace(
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
                                                {srv.category}
                                                {srv.description
                                                    ? ` • ${srv.description}`
                                                    : ""}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-xs font-extrabold text-slate-900">
                                                ${p.toFixed(2)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAddCatalogService(srv)
                                                }
                                                className="px-3 py-1.5 rounded-lg bg-dark-purple hover:bg-purple text-white text-[11px] font-bold cursor-pointer"
                                            >
                                                + Add
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
