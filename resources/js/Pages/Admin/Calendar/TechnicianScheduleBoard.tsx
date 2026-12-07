import React, { useState, useEffect, useMemo } from "react";
import {
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    RepairAppointment,
    RepairService,
    AppointmentServiceItem,
    fetchAppointmentServices,
} from "@/Services/repairService";
import { formatDriveImageUrl } from "@/Services/vehicleService";

interface Props {
    technicians: Technician[];
    blockTimes: TechnicianBlockTime[];
    daysOff: TechnicianDaysOff[];
    appointments: RepairAppointment[];
    services: RepairService[];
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

function parseTimeToMins(str: string): number | null {
    const m = str.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const p = m[3].toUpperCase();
    if (p === "PM" && h !== 12) h += 12;
    if (p === "AM" && h === 12) h = 0;
    return h * 60 + min;
}

function toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TechnicianScheduleBoard({
    technicians,
    blockTimes,
    daysOff,
    appointments,
    services,
}: Props) {
    const [viewMode, setViewMode] = useState<"week" | "month" | "day">("week");
    const [selectedTechId, setSelectedTechId] = useState<string>("all");
    const [anchorDate, setAnchorDate] = useState<Date>(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    });

    const [appointmentServices, setAppointmentServices] = useState<
        AppointmentServiceItem[]
    >([]);

    useEffect(() => {
        fetchAppointmentServices()
            .then(setAppointmentServices)
            .catch(() => {});
    }, []);

    const todayIso = toIsoDate(new Date());

    const serviceNameMap = useMemo(() => {
        const map: Record<string, string> = {};
        services.forEach((s) => {
            map[s.id.trim().toLowerCase()] = s.name;
        });
        return map;
    }, [services]);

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

    const resolveServiceNames = (apt: RepairAppointment) => {
        const joinNames = appointmentServicesMap[apt.id.trim().toLowerCase()];
        if (joinNames && joinNames.length > 0) {
            return joinNames.join(", ");
        }
        if (!apt.services) return "Appointment";
        return apt.services
            .split(",")
            .map((part) => {
                const cleaned = part.trim();
                const key = cleaned.toLowerCase();
                if (serviceNameMap[key]) return serviceNameMap[key];
                const withoutPrice = cleaned.split(/\s+[–-]\s+\$/)[0].trim();
                return (
                    serviceNameMap[withoutPrice.toLowerCase()] || withoutPrice
                );
            })
            .filter(Boolean)
            .join(", ");
    };

    // Compute visible dates based on viewMode
    const visibleDates = useMemo(() => {
        const list: Date[] = [];
        if (viewMode === "day") {
            list.push(new Date(anchorDate));
        } else if (viewMode === "week") {
            const d = new Date(anchorDate);
            const day = d.getDay();
            const diffToMon = day === 0 ? -6 : 1 - day;
            d.setDate(d.getDate() + diffToMon);
            for (let i = 0; i < 7; i++) {
                const item = new Date(d);
                item.setDate(d.getDate() + i);
                list.push(item);
            }
        } else {
            const year = anchorDate.getFullYear();
            const month = anchorDate.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            for (let i = 1; i <= daysInMonth; i++) {
                list.push(new Date(year, month, i));
            }
        }
        return list;
    }, [anchorDate, viewMode]);

    const dateRangeLabel = useMemo(() => {
        const fmtShort = (d: Date) =>
            d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        if (viewMode === "day") {
            return anchorDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        }
        if (viewMode === "month") {
            return anchorDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
            });
        }
        const first = visibleDates[0];
        const last = visibleDates[visibleDates.length - 1];
        return `${fmtShort(first)} – ${fmtShort(last)}, ${last.getFullYear()}`;
    }, [visibleDates, viewMode, anchorDate]);

    const handlePrev = () => {
        const next = new Date(anchorDate);
        if (viewMode === "day") next.setDate(next.getDate() - 1);
        else if (viewMode === "week") next.setDate(next.getDate() - 7);
        else next.setMonth(next.getMonth() - 1);
        setAnchorDate(next);
    };

    const handleNext = () => {
        const next = new Date(anchorDate);
        if (viewMode === "day") next.setDate(next.getDate() + 1);
        else if (viewMode === "week") next.setDate(next.getDate() + 7);
        else next.setMonth(next.getMonth() + 1);
        setAnchorDate(next);
    };

    const filteredTechnicians = useMemo(() => {
        if (selectedTechId === "all") return technicians;
        return technicians.filter((t) => t.id === selectedTechId);
    }, [technicians, selectedTechId]);

    const getDayStatus = (tech: Technician, dateObj: Date) => {
        const iso = toIsoDate(dateObj);
        const techIdLower = tech.id.trim().toLowerCase();

        if ((tech.status || "").toLowerCase() !== "active") {
            return { wholeDay: "Inactive" as const };
        }

        // Check Set Days Off / Holiday
        for (const off of daysOff) {
            if (off.technicianId.trim().toLowerCase() !== techIdLower) continue;
            if (!off.startDate) continue;
            if (off.type === "Date Range" && off.endDate) {
                if (iso >= off.startDate && iso <= off.endDate) {
                    return { wholeDay: "Days Off/ Holiday" as const };
                }
            } else if (iso === off.startDate) {
                return { wholeDay: "Days Off/ Holiday" as const };
            }
        }

        // Check Working Days
        const weekdayNames = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
        ];
        const weekday = weekdayNames[dateObj.getDay()].toLowerCase();
        if (tech.workingDays) {
            const days = tech.workingDays
                .split(",")
                .map((s) => s.trim().toLowerCase());
            if (!days.includes(weekday)) {
                return { wholeDay: "Day Off" as const };
            }
        }

        // Hour-by-hour 8AM - 5PM slots
        const [schedFromStr, schedToStr] = (tech.scheduleHours || "").split(
            "-",
        );
        const schedFrom = schedFromStr ? parseTimeToMins(schedFromStr) : null;
        const schedTo = schedToStr ? parseTimeToMins(schedToStr) : null;

        const [bFromStr, bToStr] = (tech.breakTime || "").split("-");
        const bFrom = bFromStr ? parseTimeToMins(bFromStr) : null;
        const bTo = bToStr ? parseTimeToMins(bToStr) : null;

        const slots = TIME_SLOTS.map((slot) => {
            const mins = parseTimeToMins(slot) ?? 0;

            if (
                schedFrom !== null &&
                schedTo !== null &&
                (mins < schedFrom || mins >= schedTo)
            ) {
                return {
                    time: slot,
                    type: "day_off" as const,
                    label: "Day Off",
                };
            }

            if (bFrom !== null && bTo !== null && mins >= bFrom && mins < bTo) {
                return {
                    time: slot,
                    type: "break" as const,
                    label: "Break Time",
                };
            }

            for (const blk of blockTimes) {
                if (blk.technicianId.trim().toLowerCase() !== techIdLower)
                    continue;
                if (blk.blockDate !== iso) continue;
                const bf = parseTimeToMins(blk.fromTime);
                const bt = parseTimeToMins(blk.toTime);
                if (bf !== null && bt !== null && mins >= bf && mins < bt) {
                    return {
                        time: slot,
                        type: "block" as const,
                        label: "Block Time",
                    };
                }
            }

            const apt = appointments.find((a) => {
                const st = (a.status || "").toLowerCase();
                if (st === "cancelled" || st === "canceled") return false;
                return (
                    (a.technicianId || "").trim().toLowerCase() ===
                        techIdLower &&
                    a.appointmentDate === iso &&
                    a.appointmentTime.trim().toLowerCase() ===
                        slot.trim().toLowerCase()
                );
            });

            if (apt) {
                return {
                    time: slot,
                    type: "booked" as const,
                    label: resolveServiceNames(apt),
                    customer: apt.fullName,
                };
            }

            return {
                time: slot,
                type: "available" as const,
                label: "Available",
            };
        });

        return { wholeDay: null, slots };
    };

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Technician Filter */}
                <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-slate-700">
                        Technician:
                    </span>
                    <select
                        value={selectedTechId}
                        onChange={(e) => setSelectedTechId(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                    >
                        <option value="all">All Technicians</option>
                        {technicians.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Date Range Navigator */}
                <div className="flex items-center justify-center gap-2">
                    <button
                        type="button"
                        onClick={handlePrev}
                        className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                    >
                        &lt;
                    </button>
                    <div className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-extrabold text-dark-purple min-w-[190px] text-center">
                        {dateRangeLabel}
                    </div>
                    <button
                        type="button"
                        onClick={handleNext}
                        className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                    >
                        &gt;
                    </button>
                </div>

                {/* Week / Month / Day Switcher */}
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-end lg:self-auto">
                    {(["week", "month", "day"] as const).map((m) => (
                        <button
                            key={m}
                            type="button"
                            onClick={() => setViewMode(m)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                                viewMode === m
                                    ? "bg-dark-purple text-white shadow-sm"
                                    : "text-slate-600 hover:text-dark-purple"
                            }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {/* Schedule Grid Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider">
                                <th className="py-3.5 px-4 min-w-[180px] sticky left-0 bg-dark-purple z-10">
                                    Technician
                                </th>
                                {visibleDates.map((d) => {
                                    const iso = toIsoDate(d);
                                    const isToday = iso === todayIso;
                                    return (
                                        <th
                                            key={iso}
                                            className={`py-3 px-2.5 text-center min-w-[140px] ${
                                                isToday
                                                    ? "bg-purple text-white"
                                                    : ""
                                            }`}
                                        >
                                            <div className="text-[11px] font-extrabold">
                                                {d.toLocaleDateString("en-US", {
                                                    weekday: "short",
                                                })}
                                            </div>
                                            <div className="text-[10px] text-white/80 font-semibold">
                                                {d.toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredTechnicians.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={visibleDates.length + 1}
                                        className="py-12 text-center text-slate-400"
                                    >
                                        No technicians to display.
                                    </td>
                                </tr>
                            ) : (
                                filteredTechnicians.map((tech) => (
                                    <tr
                                        key={tech.id}
                                        className="align-top hover:bg-slate-50/50"
                                    >
                                        <td className="py-3.5 px-4 sticky left-0 bg-white border-r border-slate-100 z-10">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                                                    {tech.photo ? (
                                                        <img
                                                            src={formatDriveImageUrl(
                                                                tech.photo,
                                                            )}
                                                            alt={tech.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-xs font-bold text-purple">
                                                            {tech.name.charAt(
                                                                0,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900">
                                                        {tech.name}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500 font-medium">
                                                        {tech.scheduleHours}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {visibleDates.map((d) => {
                                            const iso = toIsoDate(d);
                                            const isToday = iso === todayIso;
                                            const info = getDayStatus(tech, d);

                                            return (
                                                <td
                                                    key={iso}
                                                    className={`p-2 border-r border-slate-100 last:border-r-0 ${
                                                        isToday
                                                            ? "bg-amber-50/30"
                                                            : ""
                                                    }`}
                                                >
                                                    {info.wholeDay ? (
                                                        <div
                                                            className={`py-4 px-2 rounded-xl text-center text-[11px] font-bold border ${
                                                                info.wholeDay ===
                                                                "Days Off/ Holiday"
                                                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                    : "bg-slate-100 text-slate-500 border-slate-200"
                                                            }`}
                                                        >
                                                            {info.wholeDay}
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-1">
                                                            {info.slots?.map(
                                                                (slot) => (
                                                                    <div
                                                                        key={
                                                                            slot.time
                                                                        }
                                                                        className={`px-2 py-1 rounded-lg border text-[10px] leading-tight ${
                                                                            slot.type ===
                                                                            "booked"
                                                                                ? "bg-blue-50 border-blue-200 text-blue-800 font-bold"
                                                                                : slot.type ===
                                                                                    "break"
                                                                                  ? "bg-amber-50 border-amber-200 text-amber-700 font-semibold"
                                                                                  : slot.type ===
                                                                                      "block"
                                                                                    ? "bg-red-50 border-red-200 text-vivid-red font-semibold"
                                                                                    : slot.type ===
                                                                                        "day_off"
                                                                                      ? "bg-slate-100 border-slate-200 text-slate-400 font-medium"
                                                                                      : "bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold"
                                                                        }`}
                                                                    >
                                                                        <span className="font-extrabold">
                                                                            {
                                                                                slot.time
                                                                            }
                                                                        </span>{" "}
                                                                        &bull;{" "}
                                                                        <span>
                                                                            {
                                                                                slot.label
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
