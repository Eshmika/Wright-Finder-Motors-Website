import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    RepairAppointment,
    RepairService,
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    AppointmentServiceItem,
    fetchAllAppointments,
    fetchAllServices,
    fetchAllTechnicians,
    fetchTechnicianBlockTimes,
    fetchTechnicianDaysOff,
    fetchAppointmentServices,
    getAvailableTechniciansForSlot,
} from "@/Services/repairService";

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

const STATUS_OPTIONS = [
    "Pending",
    "Confirmed",
    "Rescheduled",
    "Completed",
    "Cancelled",
];

export default function Index() {
    const [appointments, setAppointments] = useState<RepairAppointment[]>([]);
    const [services, setServices] = useState<RepairService[]>([]);
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [blockTimes, setBlockTimes] = useState<TechnicianBlockTime[]>([]);
    const [daysOff, setDaysOff] = useState<TechnicianDaysOff[]>([]);
    const [appointmentServices, setAppointmentServices] = useState<
        AppointmentServiceItem[]
    >([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [techFilter, setTechFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("");

    // Pagination (10 rows)
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Creative confirmation modal state for Complete / Cancel
    const [confirmAction, setConfirmAction] = useState<{
        apt: RepairAppointment;
        targetStatus: "Completed" | "Cancelled";
    } | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusError, setStatusError] = useState<string | null>(null);

    const handleConfirmStatusUpdate = async () => {
        if (!confirmAction) return;
        setUpdatingStatus(true);
        setStatusError(null);
        try {
            const res = await axios.post(
                route("admin.appointments.updateStatus", confirmAction.apt.id),
                {
                    status: confirmAction.targetStatus,
                    email: confirmAction.apt.email,
                    fullName: confirmAction.apt.fullName,
                    year: confirmAction.apt.year,
                    make: confirmAction.apt.make,
                    model: confirmAction.apt.model,
                    servicesDisplay: resolveServices(confirmAction.apt),
                    appointmentDate: confirmAction.apt.appointmentDate,
                    appointmentTime: confirmAction.apt.appointmentTime,
                    serviceLocation: confirmAction.apt.serviceLocation,
                },
            );
            if (res.data?.success) {
                setAppointments((prev) =>
                    prev.map((a) =>
                        a.id === confirmAction.apt.id
                            ? { ...a, status: confirmAction.targetStatus }
                            : a,
                    ),
                );
                setConfirmAction(null);
            } else {
                setStatusError(
                    res.data?.message || "Failed to update appointment status.",
                );
            }
        } catch (err: any) {
            setStatusError(
                err?.response?.data?.message ||
                    "Error updating appointment status.",
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Reschedule modal state
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const [schedApt, setSchedApt] = useState<RepairAppointment | null>(null);
    const [schedDate, setSchedDate] = useState("");
    const [schedTime, setSchedTime] = useState("");
    const [calMonth, setCalMonth] = useState(today.getMonth());
    const [calYear, setCalYear] = useState(today.getFullYear());
    const [savingSched, setSavingSched] = useState(false);
    const [schedError, setSchedError] = useState<string | null>(null);

    const openScheduleModal = (apt: RepairAppointment) => {
        setSchedError(null);
        setSchedApt(apt);
        const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
        const parsed = apt.appointmentDate
            ? new Date(`${apt.appointmentDate}T00:00:00`)
            : null;
        if (parsed && !isNaN(parsed.getTime()) && parsed >= today) {
            setSchedDate(apt.appointmentDate);
            setCalMonth(parsed.getMonth());
            setCalYear(parsed.getFullYear());
        } else {
            setSchedDate(todayIso);
            setCalMonth(today.getMonth());
            setCalYear(today.getFullYear());
        }
        setSchedTime(apt.appointmentTime || "10:00 AM");
    };

    const schedSlotAvailability = useMemo(() => {
        const map: Record<string, Technician[]> = {};
        if (!schedApt || !schedDate) return map;
        const otherApts = appointments.filter((a) => a.id !== schedApt.id);
        TIME_SLOTS.forEach((slot) => {
            map[slot] = getAvailableTechniciansForSlot(
                schedDate,
                slot,
                technicians,
                blockTimes,
                daysOff,
                otherApts,
            );
        });
        return map;
    }, [schedApt, schedDate, technicians, blockTimes, daysOff, appointments]);

    useEffect(() => {
        if (!schedApt || technicians.length === 0) return;
        const curAvail = schedSlotAvailability[schedTime] || [];
        if (curAvail.length === 0) {
            const firstAvail = TIME_SLOTS.find(
                (s) => (schedSlotAvailability[s] || []).length > 0,
            );
            setSchedTime(firstAvail || "");
        }
    }, [schedApt, schedDate, schedSlotAvailability, technicians.length]);

    const assignedSchedTech = useMemo(() => {
        if (!schedTime) return null;
        const list = schedSlotAvailability[schedTime] || [];
        return list.length > 0 ? list[0] : null;
    }, [schedTime, schedSlotAvailability]);

    const handleSaveSchedule = async () => {
        if (!schedApt) return;
        if (!schedDate || !schedTime) {
            setSchedError("Please select an available date and time.");
            return;
        }
        if (technicians.length > 0 && !assignedSchedTech) {
            setSchedError("No technician is available for the selected slot.");
            return;
        }
        setSavingSched(true);
        setSchedError(null);
        try {
            const newTechId = assignedSchedTech ? assignedSchedTech.id : "";
            const res = await axios.post(
                route("admin.appointments.reschedule", schedApt.id),
                {
                    appointmentDate: schedDate,
                    appointmentTime: schedTime,
                    technicianId: newTechId,
                    email: schedApt.email,
                    fullName: schedApt.fullName,
                    year: schedApt.year,
                    make: schedApt.make,
                    model: schedApt.model,
                    servicesDisplay: resolveServices(schedApt),
                    previousDate: schedApt.appointmentDate,
                    previousTime: schedApt.appointmentTime,
                    serviceLocation: schedApt.serviceLocation,
                },
            );
            if (res.data?.success) {
                setAppointments((prev) =>
                    prev.map((a) =>
                        a.id === schedApt.id
                            ? {
                                  ...a,
                                  appointmentDate: schedDate,
                                  appointmentTime: schedTime,
                                  technicianId: newTechId,
                                  status: "Rescheduled",
                              }
                            : a,
                    ),
                );
                setSchedApt(null);
            } else {
                setSchedError(
                    res.data?.message || "Failed to reschedule appointment.",
                );
            }
        } catch (err: any) {
            setSchedError(
                err?.response?.data?.message ||
                    "Error rescheduling appointment.",
            );
        } finally {
            setSavingSched(false);
        }
    };

    const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [aptList, srvList, techList, blkList, offList, joinList] =
                    await Promise.all([
                        fetchAllAppointments(),
                        fetchAllServices(),
                        fetchAllTechnicians(),
                        fetchTechnicianBlockTimes(),
                        fetchTechnicianDaysOff(),
                        fetchAppointmentServices(),
                    ]);
                setAppointments(aptList.reverse());
                setServices(srvList);
                setTechnicians(techList);
                setBlockTimes(blkList);
                setDaysOff(offList);
                setAppointmentServices(joinList);
            } catch (err) {
                console.error("Failed to load appointments:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const serviceNameMap = useMemo(() => {
        const map: Record<string, string> = {};
        services.forEach((s) => {
            map[s.id.trim().toLowerCase()] = s.name;
        });
        return map;
    }, [services]);

    const techNameMap = useMemo(() => {
        const map: Record<string, string> = {};
        technicians.forEach((t) => {
            map[t.id.trim().toLowerCase()] = t.name;
        });
        return map;
    }, [technicians]);

    const appointmentServicesMap = useMemo(() => {
        const map: Record<string, string[]> = {};
        appointmentServices.forEach((item) => {
            const key = item.appointmentId.trim().toLowerCase();
            if (!key || !item.serviceName) return;
            if (!map[key]) map[key] = [];
            map[key].push(item.serviceName);
        });
        return map;
    }, [appointmentServices]);

    const resolveServices = (apt: RepairAppointment) => {
        const joinNames = appointmentServicesMap[apt.id.trim().toLowerCase()];
        if (joinNames && joinNames.length > 0) {
            return joinNames.join(", ");
        }
        if (!apt.services) return "N/A";
        return apt.services
            .split(",")
            .map((part) => {
                const cleaned = part.trim();
                const key = cleaned.toLowerCase();
                if (serviceNameMap[key]) return serviceNameMap[key];
                // Strip optional " – $XX.XX" suffix if present
                const withoutPrice = cleaned.split(/\s+[–-]\s+\$/)[0].trim();
                return (
                    serviceNameMap[withoutPrice.toLowerCase()] || withoutPrice
                );
            })
            .filter(Boolean)
            .join(", ");
    };

    const resolveTechName = (techId?: string) => {
        if (!techId) return "Unassigned";
        return techNameMap[techId.trim().toLowerCase()] || techId;
    };

    // 5 Summary Counts
    const stats = useMemo(() => {
        let confirmed = 0;
        let rescheduled = 0;
        let cancelled = 0;
        let completed = 0;
        appointments.forEach((a) => {
            const st = (a.status || "").toLowerCase();
            if (st === "confirmed") confirmed++;
            else if (st === "rescheduled") rescheduled++;
            else if (st === "cancelled" || st === "canceled") cancelled++;
            else if (st === "completed") completed++;
        });
        return {
            total: appointments.length,
            confirmed,
            rescheduled,
            cancelled,
            completed,
        };
    }, [appointments]);

    const filteredAppointments = useMemo(() => {
        return appointments.filter((a) => {
            if (
                statusFilter !== "all" &&
                (a.status || "").toLowerCase() !== statusFilter.toLowerCase()
            ) {
                return false;
            }
            if (
                techFilter !== "all" &&
                (a.technicianId || "").toLowerCase() !==
                    techFilter.toLowerCase()
            ) {
                return false;
            }
            if (dateFilter && a.appointmentDate !== dateFilter) {
                return false;
            }
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchId = (a.id || "").toLowerCase().includes(q);
                const matchName = (a.fullName || "").toLowerCase().includes(q);
                const matchPhone = (a.phone || "").toLowerCase().includes(q);
                const matchVehicle = `${a.year} ${a.make} ${a.model}`
                    .toLowerCase()
                    .includes(q);
                const matchSrv = resolveServices(a).toLowerCase().includes(q);
                if (
                    !matchId &&
                    !matchName &&
                    !matchPhone &&
                    !matchVehicle &&
                    !matchSrv
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [
        appointments,
        statusFilter,
        techFilter,
        dateFilter,
        searchQuery,
        serviceNameMap,
    ]);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, techFilter, dateFilter, searchQuery]);

    const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);
    const paginatedAppointments = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredAppointments.slice(start, start + itemsPerPage);
    }, [filteredAppointments, currentPage]);

    const handleReset = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setTechFilter("all");
        setDateFilter("");
        setCurrentPage(1);
    };

    const getStatusBadge = (status: string) => {
        const s = (status || "Pending").toLowerCase();
        if (s === "confirmed")
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        if (s === "rescheduled")
            return "bg-blue-50 text-blue-700 border-blue-200";
        if (s === "completed")
            return "bg-purple/10 text-purple border-purple/20";
        if (s === "cancelled" || s === "canceled")
            return "bg-red-50 text-vivid-red border-red-200";
        return "bg-amber-50 text-amber-700 border-amber-200";
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Repair &ndash; View All Appointments
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manage all repair appointments, services, pricing,
                            and final checkout.
                        </p>
                    </div>
                    <Link
                        href={route("admin.appointments.create")}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-vivid-red/20 transition active:scale-95 cursor-pointer"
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
                                strokeWidth={2.5}
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        <span>New Appointment</span>
                    </Link>
                </div>
            }
        >
            <Head title="Repair – View All Appointments" />

            <div className="space-y-5">
                {/* 5 Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple/10 text-dark-purple flex items-center justify-center shrink-0">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="text-[11px] font-bold text-slate-500">
                                Total Appointments
                            </div>
                            <div className="text-xl font-extrabold text-dark-purple">
                                {stats.total}
                            </div>
                        </div>
                    </div>

                    <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 shadow-sm p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2.5}
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="text-[11px] font-bold text-emerald-800">
                                Confirmed
                            </div>
                            <div className="text-xl font-extrabold text-emerald-700">
                                {stats.confirmed}
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50/70 rounded-2xl border border-blue-200 shadow-sm p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="text-[11px] font-bold text-blue-800">
                                Rescheduled
                            </div>
                            <div className="text-xl font-extrabold text-blue-700">
                                {stats.rescheduled}
                            </div>
                        </div>
                    </div>

                    <div className="bg-red-50/70 rounded-2xl border border-red-200 shadow-sm p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-100 text-vivid-red flex items-center justify-center shrink-0">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="text-[11px] font-bold text-red-800">
                                Cancelled
                            </div>
                            <div className="text-xl font-extrabold text-vivid-red">
                                {stats.cancelled}
                            </div>
                        </div>
                    </div>

                    <div className="bg-purple/5 rounded-2xl border border-purple/20 shadow-sm p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple/15 text-dark-purple flex items-center justify-center shrink-0">
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="text-[11px] font-bold text-purple">
                                Completed
                            </div>
                            <div className="text-xl font-extrabold text-dark-purple">
                                {stats.completed}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Bar */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                    <div className="flex-1 relative">
                        <svg
                            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by Booking ID, Customer, Vehicle..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white"
                    >
                        <option value="all">Status: All Statuses</option>
                        {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                                {st}
                            </option>
                        ))}
                    </select>

                    <select
                        value={techFilter}
                        onChange={(e) => setTechFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white"
                    >
                        <option value="all">Tech: All Technicians</option>
                        {technicians.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white"
                    />

                    <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300/80 transition cursor-pointer"
                    >
                        <span>Reset</span>
                    </button>
                </div>

                {/* Appointments Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[1050px]">
                            <thead>
                                <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider">
                                    <th className="py-3.5 px-4">
                                        Booking ID (Date &amp; Time)
                                    </th>
                                    <th className="py-3.5 px-4">Customer</th>
                                    <th className="py-3.5 px-4">Vehicle</th>
                                    <th className="py-3.5 px-4">Services</th>
                                    <th className="py-3.5 px-3">
                                        Assigned Tech
                                    </th>
                                    <th className="py-3.5 px-3 text-center">
                                        Payment
                                    </th>
                                    <th className="py-3.5 px-3 text-center">
                                        Status
                                    </th>
                                    <th className="py-3.5 px-4 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-16 text-center text-slate-400"
                                        >
                                            <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin mx-auto mb-3" />
                                            <span className="text-xs font-semibold text-slate-600">
                                                Loading appointments...
                                            </span>
                                        </td>
                                    </tr>
                                ) : paginatedAppointments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-16 text-center text-slate-400"
                                        >
                                            No appointments found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedAppointments.map((apt, idx) => (
                                        <tr
                                            key={apt.id || idx}
                                            className="hover:bg-purple/5 transition-colors"
                                        >
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <div className="font-extrabold text-purple">
                                                    {apt.id}
                                                </div>
                                                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                                                    {apt.appointmentDate} &bull;{" "}
                                                    {apt.appointmentTime}
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="font-bold text-slate-900">
                                                    {apt.fullName}
                                                </div>
                                                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                                                    {apt.phone}
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 font-semibold text-slate-800">
                                                {apt.year} {apt.make}{" "}
                                                {apt.model}
                                            </td>
                                            <td className="py-3.5 px-4 text-slate-700 font-medium max-w-[200px]">
                                                {resolveServices(apt)}
                                            </td>
                                            <td className="py-3.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                                                {resolveTechName(
                                                    apt.technicianId,
                                                )}
                                            </td>
                                            <td className="py-3.5 px-3 text-center">
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                        (
                                                            apt.paymentStatus ||
                                                            "Unpaid"
                                                        ).toLowerCase() ===
                                                        "paid"
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                            : "bg-amber-50 text-amber-700 border-amber-200"
                                                    }`}
                                                >
                                                    {apt.paymentStatus ||
                                                        "Unpaid"}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-3 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(apt.status)}`}
                                                >
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                    <span>
                                                        {apt.status ||
                                                            "Pending"}
                                                    </span>
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <Link
                                                        href={route(
                                                            "admin.appointments.show",
                                                            apt.id,
                                                        )}
                                                        title="View"
                                                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-dark-purple hover:text-white text-slate-600 transition cursor-pointer inline-flex items-center justify-center"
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
                                                                strokeWidth={2}
                                                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                            />
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                            />
                                                        </svg>
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            "admin.appointments.edit",
                                                            apt.id,
                                                        )}
                                                        title="Edit"
                                                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple hover:text-white text-slate-600 transition cursor-pointer inline-flex items-center justify-center"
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
                                                                strokeWidth={2}
                                                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                            />
                                                        </svg>
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        title="Schedule"
                                                        onClick={() =>
                                                            openScheduleModal(
                                                                apt,
                                                            )
                                                        }
                                                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 transition cursor-pointer"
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
                                                                strokeWidth={2}
                                                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                            />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Complete"
                                                        onClick={() => {
                                                            setStatusError(
                                                                null,
                                                            );
                                                            setConfirmAction({
                                                                apt,
                                                                targetStatus:
                                                                    "Completed",
                                                            });
                                                        }}
                                                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 transition cursor-pointer"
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
                                                                    2.5
                                                                }
                                                                d="M5 13l4 4L19 7"
                                                            />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Cancel"
                                                        onClick={() => {
                                                            setStatusError(
                                                                null,
                                                            );
                                                            setConfirmAction({
                                                                apt,
                                                                targetStatus:
                                                                    "Cancelled",
                                                            });
                                                        }}
                                                        className="p-1.5 rounded-lg bg-red-50 hover:bg-vivid-red hover:text-white text-vivid-red transition cursor-pointer"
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
                                                                    2.5
                                                                }
                                                                d="M6 18L18 6M6 6l12 12"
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

                    {/* Pagination Bar (10 rows, matching View All Cars) */}
                    <div className="px-5 py-4 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                        <div>
                            Showing{" "}
                            <span className="font-semibold text-slate-900">
                                {filteredAppointments.length === 0
                                    ? 0
                                    : (currentPage - 1) * itemsPerPage + 1}
                            </span>{" "}
                            to{" "}
                            <span className="font-semibold text-slate-900">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    filteredAppointments.length,
                                )}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-slate-900">
                                {filteredAppointments.length}
                            </span>{" "}
                            appointments
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.max(p - 1, 1),
                                        )
                                    }
                                    disabled={currentPage === 1}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer"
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
                                        className={`w-8 h-8 rounded-lg font-semibold transition cursor-pointer ${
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
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.min(p + 1, totalPages),
                                        )
                                    }
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Reschedule Appointment Modal */}
            {schedApt && (
                <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in">
                        <div className="bg-gradient-to-r from-dark-purple to-purple px-6 py-4 text-white flex items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-extrabold tracking-tight">
                                    Reschedule Appointment
                                </h3>
                                <p className="text-xs text-white/80 mt-0.5">
                                    {schedApt.id} &bull; {schedApt.fullName} (
                                    {schedApt.year} {schedApt.make}{" "}
                                    {schedApt.model})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSchedApt(null)}
                                className="text-white/80 hover:text-white text-xl font-bold cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                                <div>
                                    <span className="text-slate-500 font-semibold">
                                        Current Schedule:{" "}
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {schedApt.appointmentDate} at{" "}
                                        {schedApt.appointmentTime}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-500 font-semibold">
                                        Auto-Assigned Tech:{" "}
                                    </span>
                                    <span
                                        className={`font-extrabold ${assignedSchedTech ? "text-emerald-700" : "text-vivid-red"}`}
                                    >
                                        {assignedSchedTech
                                            ? assignedSchedTech.name
                                            : "No technician available"}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Interactive Calendar */}
                                <div className="border border-slate-200 rounded-xl p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                calMonth === 0
                                                    ? (setCalMonth(11),
                                                      setCalYear((y) => y - 1))
                                                    : setCalMonth((m) => m - 1)
                                            }
                                            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                                        >
                                            &lt;
                                        </button>
                                        <span className="text-xs font-extrabold text-slate-900">
                                            {MONTH_NAMES[calMonth]} {calYear}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                calMonth === 11
                                                    ? (setCalMonth(0),
                                                      setCalYear((y) => y + 1))
                                                    : setCalMonth((m) => m + 1)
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
                                            <div key={d}>{d}</div>
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                                        {Array.from({
                                            length: firstDayOfMonth,
                                        }).map((_, i) => (
                                            <div key={`se-${i}`} />
                                        ))}
                                        {Array.from({
                                            length: daysInMonth,
                                        }).map((_, idx) => {
                                            const dayNum = idx + 1;
                                            const cellDate = new Date(
                                                calYear,
                                                calMonth,
                                                dayNum,
                                            );
                                            const isPast = cellDate < today;
                                            const iso = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                                            return (
                                                <button
                                                    key={dayNum}
                                                    type="button"
                                                    disabled={isPast}
                                                    onClick={() =>
                                                        setSchedDate(iso)
                                                    }
                                                    className={`py-1 rounded-lg font-semibold transition ${
                                                        isPast
                                                            ? "text-slate-300 cursor-not-allowed"
                                                            : schedDate === iso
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
                                            technicians.length === 0
                                                ? 1
                                                : (
                                                      schedSlotAvailability[
                                                          slot
                                                      ] || []
                                                  ).length;
                                        const isUnavailable = availCount === 0;
                                        return (
                                            <button
                                                key={slot}
                                                type="button"
                                                disabled={isUnavailable}
                                                onClick={() =>
                                                    setSchedTime(slot)
                                                }
                                                className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                                                    isUnavailable
                                                        ? "bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed line-through"
                                                        : schedTime === slot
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

                            {schedError && (
                                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-vivid-red">
                                    {schedError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    disabled={savingSched}
                                    onClick={() => setSchedApt(null)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        savingSched ||
                                        !schedDate ||
                                        !schedTime ||
                                        (technicians.length > 0 &&
                                            !assignedSchedTech)
                                    }
                                    onClick={handleSaveSchedule}
                                    className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                                >
                                    {savingSched
                                        ? "Saving & Notifying..."
                                        : "Save New Schedule"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Creative Confirmation Modal for Complete / Cancel */}
            {confirmAction && (
                <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
                        <div
                            className={`px-6 py-5 text-white flex items-center gap-3.5 ${
                                confirmAction.targetStatus === "Completed"
                                    ? "bg-gradient-to-r from-emerald-600 to-teal-600"
                                    : "bg-gradient-to-r from-vivid-red to-rose-700"
                            }`}
                        >
                            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                                {confirmAction.targetStatus === "Completed" ? (
                                    <svg
                                        className="w-6 h-6 text-white"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2.5}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                ) : (
                                    <svg
                                        className="w-6 h-6 text-white"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2.5}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                                        />
                                    </svg>
                                )}
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold tracking-tight">
                                    {confirmAction.targetStatus === "Completed"
                                        ? "Mark Appointment Completed?"
                                        : "Cancel This Appointment?"}
                                </h3>
                                <p className="text-xs text-white/85 mt-0.5">
                                    {confirmAction.targetStatus === "Completed"
                                        ? "This will update the appointment status to Completed in Google Sheets."
                                        : "This will mark the appointment as Cancelled and free up the technician slot."}
                                </p>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 font-semibold">
                                        Booking ID
                                    </span>
                                    <span className="font-extrabold text-dark-purple">
                                        {confirmAction.apt.id}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 font-semibold">
                                        Customer
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {confirmAction.apt.fullName}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 font-semibold">
                                        Vehicle
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                        {confirmAction.apt.year}{" "}
                                        {confirmAction.apt.make}{" "}
                                        {confirmAction.apt.model}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 font-semibold">
                                        Schedule
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                        {confirmAction.apt.appointmentDate} •{" "}
                                        {confirmAction.apt.appointmentTime}
                                    </span>
                                </div>
                                <div className="pt-1 border-t border-slate-200">
                                    <span className="text-slate-500 font-semibold block mb-0.5">
                                        Services
                                    </span>
                                    <span className="font-semibold text-slate-800">
                                        {resolveServices(confirmAction.apt)}
                                    </span>
                                </div>
                            </div>

                            {statusError && (
                                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-vivid-red">
                                    {statusError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-1">
                                <button
                                    type="button"
                                    disabled={updatingStatus}
                                    onClick={() => setConfirmAction(null)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
                                >
                                    Keep Current Status
                                </button>
                                <button
                                    type="button"
                                    disabled={updatingStatus}
                                    onClick={handleConfirmStatusUpdate}
                                    className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer ${
                                        confirmAction.targetStatus ===
                                        "Completed"
                                            ? "bg-emerald-600 hover:bg-emerald-700"
                                            : "bg-vivid-red hover:bg-rose-700"
                                    }`}
                                >
                                    {updatingStatus
                                        ? "Updating..."
                                        : confirmAction.targetStatus ===
                                            "Completed"
                                          ? "✓ Yes, Mark Completed"
                                          : "✕ Yes, Cancel Appointment"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
