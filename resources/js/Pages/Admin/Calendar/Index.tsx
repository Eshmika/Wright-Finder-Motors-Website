import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    RepairAppointment,
    RepairService,
    fetchAllTechnicians,
    fetchTechnicianBlockTimes,
    fetchTechnicianDaysOff,
    fetchAllAppointments,
    fetchAllServices,
    isTechnicianCurrentlyUnavailable,
} from "@/Services/repairService";
import { formatDriveImageUrl } from "@/Services/vehicleService";
import TechnicianScheduleBoard from "./TechnicianScheduleBoard";

const HOUR_OPTIONS = [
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

const DURATION_OPTIONS = [
    "15 min",
    "30 min",
    "45 min",
    "1 hr",
    "1 hr 30 min",
    "2 hrs",
];

function formatPhoneNumber(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    if (!digits) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

export default function Index() {
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [blockTimes, setBlockTimes] = useState<TechnicianBlockTime[]>([]);
    const [daysOffList, setDaysOffList] = useState<TechnicianDaysOff[]>([]);
    const [appointments, setAppointments] = useState<RepairAppointment[]>([]);
    const [services, setServices] = useState<RepairService[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [openMenu, setOpenMenu] = useState<{
        tech: Technician;
        top: number;
        left: number;
    } | null>(null);
    const [feedback, setFeedback] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    // Edit Technician Details Modal
    const [editTech, setEditTech] = useState<Technician | null>(null);
    const [editName, setEditName] = useState("");
    const [editPhone, setEditPhone] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editActive, setEditActive] = useState(true);
    const [editImagePreview, setEditImagePreview] = useState<string | null>(
        null,
    );
    const [editImageBase64, setEditImageBase64] = useState("");
    const [editImageName, setEditImageName] = useState("");
    const [editImageMime, setEditImageMime] = useState("image/webp");
    const [savingDetails, setSavingDetails] = useState(false);

    // Edit Technician Schedule Modal
    const [scheduleTech, setScheduleTech] = useState<Technician | null>(null);
    const [schedFrom, setSchedFrom] = useState("8:00 AM");
    const [schedTo, setSchedTo] = useState("5:00 PM");
    const [apptDuration, setApptDuration] = useState("30 min");
    const [breakFrom, setBreakFrom] = useState("12:00 PM");
    const [breakTo, setBreakTo] = useState("1:00 PM");
    const [savingSchedule, setSavingSchedule] = useState(false);

    // Block Time Modal
    const [blockTech, setBlockTech] = useState<Technician | null>(null);
    const [blockDate, setBlockDate] = useState("");
    const [blockFrom, setBlockFrom] = useState("8:00 AM");
    const [blockTo, setBlockTo] = useState("9:00 AM");
    const [blockReason, setBlockReason] = useState("");
    const [savingBlock, setSavingBlock] = useState(false);

    // Set Days Off / Holiday Modal
    const [daysOffTech, setDaysOffTech] = useState<Technician | null>(null);
    const [daysOffType, setDaysOffType] = useState<
        "Day Off" | "Date Range" | "Holiday"
    >("Day Off");
    const [daysOffStart, setDaysOffStart] = useState("");
    const [daysOffEnd, setDaysOffEnd] = useState("");
    const [holidayName, setHolidayName] = useState("");
    const [savingDaysOff, setSavingDaysOff] = useState(false);

    // Deactivate / Reactivate / Delete Permanently Modals
    const [deactivateTech, setDeactivateTech] = useState<Technician | null>(
        null,
    );
    const [deactChecks, setDeactChecks] = useState([false, false, false]);
    const [deactivating, setDeactivating] = useState(false);

    const [reactivateTech, setReactivateTech] = useState<Technician | null>(
        null,
    );
    const [reactivating, setReactivating] = useState(false);

    const [deleteTech, setDeleteTech] = useState<Technician | null>(null);
    const [deletingTech, setDeletingTech] = useState(false);

    const loadTechnicians = async () => {
        setLoading(true);
        try {
            const [list, btList, doList, aptList, srvList] = await Promise.all([
                fetchAllTechnicians(),
                fetchTechnicianBlockTimes(),
                fetchTechnicianDaysOff(),
                fetchAllAppointments(),
                fetchAllServices(),
            ]);
            setTechnicians(list);
            setBlockTimes(btList);
            setDaysOffList(doList);
            setAppointments(aptList);
            setServices(srvList);
        } catch (err) {
            console.error("Failed to load technicians:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTechnicians();
    }, []);

    const totalPages = Math.ceil(technicians.length / itemsPerPage);
    const paginatedTechnicians = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return technicians.slice(start, start + itemsPerPage);
    }, [technicians, currentPage]);

    const openEditDetails = (tech: Technician) => {
        setOpenMenu(null);
        setEditTech(tech);
        setEditName(tech.name);
        setEditPhone(tech.phone);
        setEditEmail(tech.email);
        setEditActive(tech.status === "Active");
        setEditImagePreview(
            tech.photo ? formatDriveImageUrl(tech.photo) : null,
        );
        setEditImageBase64("");
        setEditImageName("");
    };

    const openEditSchedule = (tech: Technician) => {
        setOpenMenu(null);
        setScheduleTech(tech);
        const parts = (tech.scheduleHours || "8:00 AM - 5:00 PM").split(" - ");
        setSchedFrom(parts[0]?.trim() || "8:00 AM");
        setSchedTo(parts[1]?.trim() || "5:00 PM");
    };

    const openBlockTime = (tech: Technician) => {
        setOpenMenu(null);
        setBlockTech(tech);
        setBlockDate("");
        setBlockFrom("8:00 AM");
        setBlockTo("9:00 AM");
        setBlockReason("");
    };

    const openDaysOff = (tech: Technician) => {
        setOpenMenu(null);
        setDaysOffTech(tech);
        setDaysOffType("Day Off");
        setDaysOffStart("");
        setDaysOffEnd("");
        setHolidayName("");
    };

    const handleDeactivateTech = async () => {
        if (!deactivateTech) return;
        setDeactivating(true);
        try {
            const res = await axios.post(
                route("admin.technicians.status", deactivateTech.id),
                { status: "Deactivated" },
            );
            if (res.data?.success) {
                setTechnicians((prev) =>
                    prev.map((t) =>
                        t.id === deactivateTech.id
                            ? { ...t, status: "Deactivated" }
                            : t,
                    ),
                );
                setFeedback({
                    type: "success",
                    message: `${deactivateTech.name} has been deactivated.`,
                });
                setDeactivateTech(null);
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to deactivate technician.",
            });
        } finally {
            setDeactivating(false);
        }
    };

    const handleReactivateTech = async () => {
        if (!reactivateTech) return;
        setReactivating(true);
        try {
            const res = await axios.post(
                route("admin.technicians.status", reactivateTech.id),
                { status: "Active" },
            );
            if (res.data?.success) {
                setTechnicians((prev) =>
                    prev.map((t) =>
                        t.id === reactivateTech.id
                            ? { ...t, status: "Active" }
                            : t,
                    ),
                );
                setFeedback({
                    type: "success",
                    message: `${reactivateTech.name} has been reactivated.`,
                });
                setReactivateTech(null);
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to reactivate technician.",
            });
        } finally {
            setReactivating(false);
        }
    };

    const handleDeleteTechPermanently = async () => {
        if (!deleteTech) return;
        setDeletingTech(true);
        try {
            const res = await axios.delete(
                route("admin.technicians.destroy", deleteTech.id),
            );
            if (res.data?.success) {
                setTechnicians((prev) =>
                    prev.filter((t) => t.id !== deleteTech.id),
                );
                setFeedback({
                    type: "success",
                    message: `${deleteTech.name} has been permanently removed.`,
                });
                setDeleteTech(null);
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to delete technician.",
            });
        } finally {
            setDeletingTech(false);
        }
    };

    const handleEditImageChange = async (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const maxSizeBytes = 100 * 1024;
        try {
            const imgBitmap = await createImageBitmap(file);
            let width = imgBitmap.width;
            let height = imgBitmap.height;
            const maxDim = 1200;
            if (width > maxDim || height > maxDim) {
                if (width > height) {
                    height = Math.round((height * maxDim) / width);
                    width = maxDim;
                } else {
                    width = Math.round((width * maxDim) / height);
                    height = maxDim;
                }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(imgBitmap, 0, 0, width, height);

            let quality = 0.85;
            const getBlob = (q: number) =>
                new Promise<Blob | null>((res) =>
                    canvas.toBlob((b) => res(b), "image/webp", q),
                );
            let blob = await getBlob(quality);
            let attempts = 0;
            while (blob && blob.size > maxSizeBytes && attempts < 10) {
                attempts++;
                if (quality > 0.4) {
                    quality -= 0.12;
                    blob = await getBlob(quality);
                } else {
                    width = Math.round(width * 0.85);
                    height = Math.round(height * 0.85);
                    canvas.width = Math.max(240, width);
                    canvas.height = Math.max(240, height);
                    ctx.drawImage(imgBitmap, 0, 0, canvas.width, canvas.height);
                    blob = await getBlob(quality);
                }
            }
            if (!blob) return;
            const baseName =
                file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
            setEditImageName(`${baseName}.webp`);
            setEditImageMime("image/webp");
            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result as string;
                setEditImagePreview(result);
                setEditImageBase64(result.split(",")[1] || "");
            };
            reader.readAsDataURL(blob);
        } catch (err) {
            console.error("Image compression failed:", err);
        }
    };

    const handleSaveDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTech) return;
        setSavingDetails(true);
        try {
            const res = await axios.post(
                route("admin.technicians.update", editTech.id),
                {
                    name: editName,
                    phone: editPhone,
                    email: editEmail,
                    status: editActive ? "Active" : "Inactive",
                    imageBase64: editImageBase64,
                    imageName: editImageName,
                    imageMimeType: editImageMime,
                },
            );
            if (res.data?.success) {
                setFeedback({
                    type: "success",
                    message: "Technician details updated.",
                });
                setEditTech(null);
                await loadTechnicians();
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to update technician details.",
            });
        } finally {
            setSavingDetails(false);
        }
    };

    const handleSaveSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!scheduleTech) return;
        setSavingSchedule(true);
        try {
            const res = await axios.post(
                route("admin.technicians.schedule", scheduleTech.id),
                {
                    scheduleFrom: schedFrom,
                    scheduleTo: schedTo,
                    appointmentDuration: apptDuration,
                    breakFrom,
                    breakTo,
                },
            );
            if (res.data?.success) {
                setFeedback({
                    type: "success",
                    message: "Technician schedule updated.",
                });
                setScheduleTech(null);
                await loadTechnicians();
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to update technician schedule.",
            });
        } finally {
            setSavingSchedule(false);
        }
    };

    const handleSaveBlockTime = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!blockTech) return;
        setSavingBlock(true);
        try {
            const res = await axios.post(
                route("admin.technicians.blockTime", blockTech.id),
                {
                    technicianName: blockTech.name,
                    blockDate,
                    fromTime: blockFrom,
                    toTime: blockTo,
                    reason: blockReason,
                },
            );
            if (res.data?.success) {
                setFeedback({
                    type: "success",
                    message: "Blocked time slot saved to Google Sheet.",
                });
                setBlockTech(null);
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to save blocked time slot.",
            });
        } finally {
            setSavingBlock(false);
        }
    };

    const handleSaveDaysOff = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!daysOffTech) return;
        setSavingDaysOff(true);
        try {
            const res = await axios.post(
                route("admin.technicians.daysOff", daysOffTech.id),
                {
                    technicianName: daysOffTech.name,
                    type: daysOffType,
                    startDate: daysOffStart,
                    endDate: daysOffType === "Date Range" ? daysOffEnd : "",
                    holidayName: daysOffType === "Holiday" ? holidayName : "",
                },
            );
            if (res.data?.success) {
                setFeedback({
                    type: "success",
                    message: "Days off / holiday saved to Google Sheet.",
                });
                setDaysOffTech(null);
            }
        } catch {
            setFeedback({
                type: "error",
                message: "Failed to save days off / holiday.",
            });
        } finally {
            setSavingDaysOff(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Technician Management &amp; Scheduling
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manage technicians, working days, and schedule
                            hours.
                        </p>
                    </div>
                    <Link
                        href={route("admin.technicians.create")}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md shadow-dark-purple/20 transition active:scale-95"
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
                        <span>Add Technician</span>
                    </Link>
                </div>
            }
        >
            <Head title="Technician Management & Scheduling" />

            <div className="space-y-5">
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

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider select-none border-b border-dark-purple">
                                    <th className="py-3.5 px-4 w-24 text-center">
                                        Photo
                                    </th>
                                    <th className="py-3.5 px-4">Technician</th>
                                    <th className="py-3.5 px-4 text-center w-36">
                                        Status
                                    </th>
                                    <th className="py-3.5 px-4 text-center w-44">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-16 text-center text-slate-400"
                                        >
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="w-9 h-9 border-3 border-dark-purple/30 border-t-dark-purple rounded-full animate-spin" />
                                                <span className="text-xs font-semibold text-slate-600">
                                                    Loading technicians...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginatedTechnicians.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-16 text-center text-slate-400"
                                        >
                                            <p className="text-sm font-semibold text-slate-700">
                                                No technicians found
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Click &ldquo;Add
                                                Technician&rdquo; to add your
                                                first technician.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedTechnicians.map((tech, idx) => {
                                        const autoInactive =
                                            tech.status !== "Deactivated" &&
                                            isTechnicianCurrentlyUnavailable(
                                                tech.id,
                                                blockTimes,
                                                daysOffList,
                                            );
                                        const effectiveStatus = autoInactive
                                            ? "Inactive"
                                            : tech.status || "Active";
                                        const isMenuOpen =
                                            openMenu?.tech.id === tech.id;
                                        return (
                                            <tr
                                                key={tech.id || idx}
                                                className="hover:bg-purple/5 transition-colors"
                                            >
                                                <td className="py-3 px-4 text-center">
                                                    <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center">
                                                        {tech.photo ? (
                                                            <img
                                                                src={formatDriveImageUrl(
                                                                    tech.photo,
                                                                )}
                                                                alt={tech.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <svg
                                                                className="w-5 h-5 text-slate-400"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={
                                                                        1.5
                                                                    }
                                                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                                />
                                                            </svg>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4">
                                                    <div className="font-bold text-slate-900 text-sm">
                                                        {tech.name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                                                        {tech.scheduleHours}
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4 text-center">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                                                            effectiveStatus ===
                                                            "Active"
                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                : effectiveStatus ===
                                                                    "Deactivated"
                                                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                  : "bg-slate-100 text-slate-600 border-slate-200"
                                                        }`}
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                        <span>
                                                            {effectiveStatus}
                                                        </span>
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4 relative">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditDetails(
                                                                    tech,
                                                                )
                                                            }
                                                            className="p-2 rounded-lg bg-slate-100 hover:bg-purple hover:text-white text-slate-600 transition cursor-pointer"
                                                            title="Edit Technician Details"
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
                                                                openEditSchedule(
                                                                    tech,
                                                                )
                                                            }
                                                            className="p-2 rounded-lg bg-slate-100 hover:bg-dark-purple hover:text-white text-slate-600 transition cursor-pointer"
                                                            title="Edit Schedule"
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
                                                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                                />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                if (
                                                                    isMenuOpen
                                                                ) {
                                                                    setOpenMenu(
                                                                        null,
                                                                    );
                                                                } else {
                                                                    const rect =
                                                                        e.currentTarget.getBoundingClientRect();
                                                                    setOpenMenu(
                                                                        {
                                                                            tech,
                                                                            top:
                                                                                rect.bottom +
                                                                                6,
                                                                            left:
                                                                                rect.right -
                                                                                208,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                                                            title="More"
                                                        >
                                                            <svg
                                                                className="w-4 h-4"
                                                                fill="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />
                                                            </svg>
                                                        </button>
                                                    </div>

                                                    {/* 3-dot Dropdown Menu */}
                                                    {false && (
                                                        <div className="absolute right-6 top-12 z-30 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 text-left">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEditDetails(
                                                                        tech,
                                                                    )
                                                                }
                                                                className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 text-purple"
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
                                                                <span>
                                                                    Edit
                                                                    Technician
                                                                    Details
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEditSchedule(
                                                                        tech,
                                                                    )
                                                                }
                                                                className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 text-purple"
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
                                                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                                    />
                                                                </svg>
                                                                <span>
                                                                    Edit
                                                                    Schedule
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openDaysOff(
                                                                        tech,
                                                                    )
                                                                }
                                                                className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 text-purple"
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
                                                                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                                    />
                                                                </svg>
                                                                <span>
                                                                    Set Days
                                                                    Off/ Holiday
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openBlockTime(
                                                                        tech,
                                                                    )
                                                                }
                                                                className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-vivid-red flex items-center gap-2.5 cursor-pointer"
                                                            >
                                                                <svg
                                                                    className="w-4 h-4 text-vivid-red"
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
                                                                        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                                                                    />
                                                                </svg>
                                                                <span>
                                                                    Block Time
                                                                </span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer (5 rows) */}
                    <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                        <div>
                            Showing{" "}
                            <span className="font-semibold text-slate-900">
                                {technicians.length === 0
                                    ? 0
                                    : (currentPage - 1) * itemsPerPage + 1}
                            </span>{" "}
                            to{" "}
                            <span className="font-semibold text-slate-900">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    technicians.length,
                                )}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-slate-900">
                                {technicians.length}
                            </span>{" "}
                            technicians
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
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-700 font-semibold transition cursor-pointer"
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
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-700 font-semibold transition cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Technician Schedule Board (Week / Month / Day) */}
                <TechnicianScheduleBoard
                    technicians={technicians}
                    blockTimes={blockTimes}
                    daysOff={daysOffList}
                    appointments={appointments}
                    services={services}
                />
            </div>

            {/* Fixed 3-dot Dropdown Menu (rendered outside table so it never clips) */}
            {openMenu && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setOpenMenu(null)}
                    />
                    <div
                        style={{ top: openMenu.top, left: openMenu.left }}
                        className="fixed z-50 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 text-left"
                    >
                        <button
                            type="button"
                            onClick={() => openEditDetails(openMenu.tech)}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                        >
                            <svg
                                className="w-4 h-4 text-purple"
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
                            <span>Edit Technician Details</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openEditSchedule(openMenu.tech)}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                        >
                            <svg
                                className="w-4 h-4 text-purple"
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
                            <span>Edit Schedule</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openDaysOff(openMenu.tech)}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple/10 hover:text-dark-purple flex items-center gap-2.5 cursor-pointer"
                        >
                            <svg
                                className="w-4 h-4 text-purple"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            <span>Set Days Off/ Holiday</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openBlockTime(openMenu.tech)}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-vivid-red flex items-center gap-2.5 cursor-pointer"
                        >
                            <svg
                                className="w-4 h-4 text-vivid-red"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                                />
                            </svg>
                            <span>Block Time</span>
                        </button>
                        <div className="my-1 border-t border-slate-100" />
                        {openMenu.tech.status === "Deactivated" ? (
                            <button
                                type="button"
                                onClick={() => {
                                    const t = openMenu.tech;
                                    setOpenMenu(null);
                                    setReactivateTech(t);
                                }}
                                className="w-full px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5 cursor-pointer"
                            >
                                <svg
                                    className="w-4 h-4 text-emerald-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <span>Reactivate</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    const t = openMenu.tech;
                                    setOpenMenu(null);
                                    setDeactChecks([false, false, false]);
                                    setDeactivateTech(t);
                                }}
                                className="w-full px-3.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 flex items-center gap-2.5 cursor-pointer"
                            >
                                <svg
                                    className="w-4 h-4 text-amber-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                                    />
                                </svg>
                                <span>Deactivate/ Terminate</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                const t = openMenu.tech;
                                setOpenMenu(null);
                                setDeleteTech(t);
                            }}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-vivid-red hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                        >
                            <svg
                                className="w-4 h-4 text-vivid-red"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                            </svg>
                            <span>Delete permanently</span>
                        </button>
                    </div>
                </>
            )}

            {/* 1. Edit Technician Details Modal */}
            {editTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <h3 className="text-sm font-bold">
                                Edit Technician Details
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <form
                            onSubmit={handleSaveDetails}
                            className="p-5 space-y-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                    {editImagePreview && (
                                        <img
                                            src={editImagePreview}
                                            alt={editName}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleEditImageChange}
                                    className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-dark-purple file:text-white hover:file:bg-purple cursor-pointer"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editName}
                                        onChange={(e) =>
                                            setEditName(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Phone
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={editPhone}
                                        onChange={(e) =>
                                            setEditPhone(
                                                formatPhoneNumber(
                                                    e.target.value,
                                                ),
                                            )
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={editEmail}
                                    onChange={(e) =>
                                        setEditEmail(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>
                            <div className="flex items-center justify-between pt-2">
                                <span className="text-xs font-bold text-slate-700">
                                    Active Status
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setEditActive(!editActive)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition cursor-pointer ${
                                        editActive
                                            ? "bg-emerald-500"
                                            : "bg-slate-300"
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                                            editActive
                                                ? "translate-x-6"
                                                : "translate-x-1"
                                        }`}
                                    />
                                </button>
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setEditTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingDetails}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white cursor-pointer"
                                >
                                    {savingDetails
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 2. Edit Technician Schedule Modal */}
            {scheduleTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Edit Technician Schedule
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Update working hours, breaks and durations.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setScheduleTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <form
                            onSubmit={handleSaveSchedule}
                            className="p-5 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Schedule Hours
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <select
                                        value={schedFrom}
                                        onChange={(e) =>
                                            setSchedFrom(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        value={schedTo}
                                        onChange={(e) =>
                                            setSchedTo(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Appointment Duration
                                </label>
                                <select
                                    value={apptDuration}
                                    onChange={(e) =>
                                        setApptDuration(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                >
                                    {DURATION_OPTIONS.map((d) => (
                                        <option key={d} value={d}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Break Time
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <select
                                        value={breakFrom}
                                        onChange={(e) =>
                                            setBreakFrom(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        value={breakTo}
                                        onChange={(e) =>
                                            setBreakTo(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 space-y-2.5">
                                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-xs font-bold text-slate-800">
                                        Days Off/ Holiday
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const t = scheduleTech;
                                            setScheduleTech(null);
                                            openDaysOff(t);
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-purple hover:text-white text-xs font-bold text-slate-700 transition cursor-pointer"
                                    >
                                        Manage
                                    </button>
                                </div>
                                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-xs font-bold text-slate-800">
                                        Block Time (Unavailable)
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const t = scheduleTech;
                                            setScheduleTech(null);
                                            openBlockTime(t);
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-vivid-red hover:text-white text-xs font-bold text-slate-700 transition cursor-pointer"
                                    >
                                        Block Time
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setScheduleTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingSchedule}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white cursor-pointer"
                                >
                                    {savingSchedule
                                        ? "Saving..."
                                        : "Save Schedule"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 3. Block a Time Slot Modal */}
            {blockTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Block a Time Slot
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Make a specific time unavailable.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setBlockTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <form
                            onSubmit={handleSaveBlockTime}
                            className="p-5 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Block Date
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={blockDate}
                                    onChange={(e) =>
                                        setBlockDate(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Block Time Range
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <select
                                        value={blockFrom}
                                        onChange={(e) =>
                                            setBlockFrom(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        value={blockTo}
                                        onChange={(e) =>
                                            setBlockTo(e.target.value)
                                        }
                                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((h) => (
                                            <option key={h} value={h}>
                                                {h}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Reason (Optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Training, Personal..."
                                    value={blockReason}
                                    onChange={(e) =>
                                        setBlockReason(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setBlockTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingBlock}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white cursor-pointer"
                                >
                                    {savingBlock
                                        ? "Saving..."
                                        : "Save Block Time"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 4. Set Days Off / Holiday Modal */}
            {daysOffTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Set Days Off/ Holiday
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Mark single days, date ranges, or Holiday.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDaysOffTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <form
                            onSubmit={handleSaveDaysOff}
                            className="p-5 space-y-4"
                        >
                            <div className="space-y-2">
                                {(
                                    [
                                        {
                                            val: "Day Off",
                                            label: "Day Off (Single Date)",
                                        },
                                        {
                                            val: "Date Range",
                                            label: "Date Range (Multiple Days)",
                                        },
                                        {
                                            val: "Holiday",
                                            label: "Holiday (Closures)",
                                        },
                                    ] as const
                                ).map((opt) => (
                                    <label
                                        key={opt.val}
                                        className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 cursor-pointer hover:bg-slate-50"
                                    >
                                        <input
                                            type="radio"
                                            name="daysOffType"
                                            checked={daysOffType === opt.val}
                                            onChange={() =>
                                                setDaysOffType(opt.val)
                                            }
                                            className="text-dark-purple focus:ring-dark-purple"
                                        />
                                        <span>{opt.label}</span>
                                    </label>
                                ))}
                            </div>

                            {daysOffType === "Day Off" && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Select Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={daysOffStart}
                                        onChange={(e) =>
                                            setDaysOffStart(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>
                            )}

                            {daysOffType === "Date Range" && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            From Date
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={daysOffStart}
                                            onChange={(e) =>
                                                setDaysOffStart(e.target.value)
                                            }
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            To Date
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={daysOffEnd}
                                            onChange={(e) =>
                                                setDaysOffEnd(e.target.value)
                                            }
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                        />
                                    </div>
                                </div>
                            )}

                            {daysOffType === "Holiday" && (
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Holiday Date
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={daysOffStart}
                                            onChange={(e) =>
                                                setDaysOffStart(e.target.value)
                                            }
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            What is the Holiday?
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g. Thanksgiving Day"
                                            value={holidayName}
                                            onChange={(e) =>
                                                setHolidayName(e.target.value)
                                            }
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setDaysOffTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingDaysOff}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white cursor-pointer"
                                >
                                    {savingDaysOff ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 5. Deactivate/ Terminate a Technician Modal */}
            {deactivateTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Deactivate/ Terminate a Technician
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Use when a technician is fired, quite, or no
                                    longer works.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeactivateTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-xs font-bold text-slate-900">
                                Are you sure you want to deactivate{" "}
                                {deactivateTech.name}?
                            </p>
                            <div className="space-y-2">
                                {[
                                    "Stop new appointments for this technician",
                                    "Reassign future appointment to available tech",
                                    "Notify affected customers about any changes",
                                ].map((label, idx) => (
                                    <label
                                        key={label}
                                        className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-50"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={deactChecks[idx]}
                                            onChange={(e) => {
                                                const next = [...deactChecks];
                                                next[idx] = e.target.checked;
                                                setDeactChecks(next);
                                            }}
                                            className="rounded border-slate-300 text-dark-purple focus:ring-dark-purple"
                                        />
                                        <span>{label}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                                This will keep the technician&apos;s history,
                                but remove them from online booking
                                availability.
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setDeactivateTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        deactivating ||
                                        !deactChecks.every(Boolean)
                                    }
                                    onClick={handleDeactivateTech}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-40 cursor-pointer"
                                >
                                    {deactivating
                                        ? "Deactivating..."
                                        : "Deactivate Technician"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 6. Reactive a Technician Modal */}
            {reactivateTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Reactive a Technician
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Restore a previously deactivated technician.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setReactivateTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-xs font-bold text-slate-900">
                                Reactive {reactivateTech.name}?
                            </p>
                            <div className="space-y-2">
                                {[
                                    "Allow new appointment again",
                                    "Restore to online booking availability",
                                ].map((text) => (
                                    <div
                                        key={text}
                                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-emerald-800"
                                    >
                                        <svg
                                            className="w-4 h-4 text-emerald-600 shrink-0"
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
                                        <span>{text}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setReactivateTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={reactivating}
                                    onClick={handleReactivateTech}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 cursor-pointer"
                                >
                                    {reactivating
                                        ? "Reactivating..."
                                        : "Reactive Technician"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 7. Remove a Technician (Permanent) Modal */}
            {deleteTech && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Remove a Technician(Permanent)
                                </h3>
                                <p className="text-[11px] text-white/80">
                                    Permanently delete a technician (only if no
                                    records are needed).
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeleteTech(null)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-xs font-bold text-slate-900">
                                Permanently remove {deleteTech.name}?
                            </p>
                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[11px] font-semibold text-vivid-red">
                                This action cannot be undone. This
                                technician&apos;s profile and history will be
                                permanently deleted
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setDeleteTech(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={deletingTech}
                                    onClick={handleDeleteTechPermanently}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-vivid-red hover:bg-rose-700 text-white disabled:opacity-50 cursor-pointer"
                                >
                                    {deletingTech ? "Removing..." : "Remove"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
