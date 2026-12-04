import React, { useState, useEffect } from "react";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    RepairAppointment,
    RepairService,
    fetchAllAppointments,
    fetchAllServices,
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

export default function AppointmentManage({
    appointmentId,
}: {
    appointmentId: string;
}) {
    const [appointment, setAppointment] = useState<RepairAppointment | null>(
        null,
    );
    const [allServices, setAllServices] = useState<RepairService[]>([]);
    const [loading, setLoading] = useState(true);

    const [date, setDate] = useState("");
    const [time, setTime] = useState("10:00 AM");
    const [location, setLocation] = useState("At Our Shop");
    const [selectedServices, setSelectedServices] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [apts, srvs] = await Promise.all([
                    fetchAllAppointments(),
                    fetchAllServices(),
                ]);
                setAllServices(srvs);
                const found = apts.find(
                    (a) => a.id.toLowerCase() === appointmentId.toLowerCase(),
                );
                if (found) {
                    setAppointment(found);
                    setDate(found.appointmentDate);
                    setTime(found.appointmentTime);
                    setLocation(found.serviceLocation || "At Our Shop");
                    setSelectedServices(
                        found.services
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                    );
                }
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [appointmentId]);

    const toggleService = (id: string) => {
        setSelectedServices((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSavedMsg(null);
        try {
            const res = await axios.post(
                route("repair.appointment.update", appointmentId),
                {
                    appointmentDate: date,
                    appointmentTime: time,
                    serviceLocation: location,
                    services: selectedServices.join(", "),
                },
            );
            if (res.data?.success) {
                setSavedMsg("Appointment updated successfully!");
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <Head title={`Manage Appointment ${appointmentId}`} />
            <div className="max-w-2xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-extrabold text-slate-900">
                        Manage Appointment ({appointmentId})
                    </h1>
                    <Link
                        href={route("repair.appointment.show", appointmentId)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700"
                    >
                        View Summary
                    </Link>
                </div>

                {loading ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs">
                        Loading...
                    </div>
                ) : !appointment ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs">
                        Appointment not found.
                    </div>
                ) : (
                    <form
                        onSubmit={handleSave}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs"
                    >
                        {savedMsg && (
                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                                {savedMsg}
                            </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Appointment Date
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                                />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Appointment Time
                                </label>
                                <select
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                                >
                                    {TIME_SLOTS.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">
                                Service Location
                            </label>
                            <select
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                            >
                                <option value="At Our Shop">At Our Shop</option>
                                <option value="Mobile Service">
                                    Mobile Service
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-2">
                                Services
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto border border-slate-200 rounded-xl p-3">
                                {allServices.map((srv) => (
                                    <label
                                        key={srv.id}
                                        className="flex items-center gap-2 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedServices.includes(
                                                srv.id,
                                            )}
                                            onChange={() =>
                                                toggleService(srv.id)
                                            }
                                            className="rounded border-slate-300 text-dark-purple"
                                        />
                                        <span>{srv.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white font-bold cursor-pointer"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
