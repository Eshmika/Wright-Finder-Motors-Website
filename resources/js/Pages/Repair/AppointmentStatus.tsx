import React, { useState, useEffect } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    RepairAppointment,
    fetchAllAppointments,
} from "@/Services/repairService";

export default function AppointmentStatus({
    appointmentId,
}: {
    appointmentId: string;
}) {
    const [appointment, setAppointment] = useState<RepairAppointment | null>(
        null,
    );
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const list = await fetchAllAppointments();
                const found = list.find(
                    (a) => a.id.toLowerCase() === appointmentId.toLowerCase(),
                );
                if (found) setAppointment(found);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [appointmentId]);

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <Head
                title={`Appointment ${appointmentId} – Wright Finder Motors`}
            />
            <div className="max-w-3xl mx-auto space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-900">
                            Appointment Summary
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Wright Finder Motors &bull; {appointmentId}
                        </p>
                    </div>
                    <Link
                        href={route("repair")}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                    >
                        &larr; Back to Repair
                    </Link>
                </div>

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
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3.5 text-white flex items-center justify-between">
                            <span className="font-bold text-sm">
                                Booking # {appointment.id}
                            </span>
                            <span className="px-3 py-1 rounded-full bg-white text-dark-purple text-xs font-bold">
                                {appointment.status}
                            </span>
                        </div>
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                                <span className="text-slate-400 font-semibold block">
                                    Customer
                                </span>
                                <span className="font-bold text-slate-900">
                                    {appointment.fullName} ({appointment.phone})
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold block">
                                    Vehicle
                                </span>
                                <span className="font-bold text-slate-900">
                                    {appointment.year} {appointment.make}{" "}
                                    {appointment.model}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold block">
                                    Date &amp; Time
                                </span>
                                <span className="font-bold text-slate-900">
                                    {appointment.appointmentDate} at{" "}
                                    {appointment.appointmentTime}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold block">
                                    Location
                                </span>
                                <span className="font-bold text-slate-900">
                                    {appointment.serviceLocation}
                                </span>
                            </div>
                            <div className="sm:col-span-2">
                                <span className="text-slate-400 font-semibold block">
                                    Services
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {appointment.services}
                                </span>
                            </div>
                            <div className="sm:col-span-2 pt-3 border-t border-slate-100 flex justify-between items-center">
                                <span className="font-bold text-slate-700">
                                    Estimated Total
                                </span>
                                <span className="text-lg font-extrabold text-vivid-red">
                                    $
                                    {Number(
                                        appointment.estimatedTotal || 0,
                                    ).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
