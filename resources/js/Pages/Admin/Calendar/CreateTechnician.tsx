import React, { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";

function formatPhoneNumber(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    if (!digits) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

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

const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function CreateTechnician() {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [scheduleFrom, setScheduleFrom] = useState("8:00 AM");
    const [scheduleTo, setScheduleTo] = useState("5:00 PM");
    const [workingDays, setWorkingDays] = useState<string[]>([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
    ]);
    const [isActive, setIsActive] = useState(true);

    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageBase64, setImageBase64] = useState("");
    const [imageName, setImageName] = useState("");
    const [imageMimeType, setImageMimeType] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageChange = async (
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
            const getCanvasBlob = (q: number) =>
                new Promise<Blob | null>((res) =>
                    canvas.toBlob((b) => res(b), "image/webp", q),
                );

            let blob = await getCanvasBlob(quality);
            let attempts = 0;
            while (blob && blob.size > maxSizeBytes && attempts < 10) {
                attempts++;
                if (quality > 0.4) {
                    quality -= 0.12;
                    blob = await getCanvasBlob(quality);
                } else {
                    width = Math.round(width * 0.85);
                    height = Math.round(height * 0.85);
                    canvas.width = Math.max(240, width);
                    canvas.height = Math.max(240, height);
                    ctx.drawImage(imgBitmap, 0, 0, canvas.width, canvas.height);
                    blob = await getCanvasBlob(quality);
                }
            }

            if (!blob) {
                blob = await new Promise<Blob>((resolve) =>
                    canvas.toBlob((b) => resolve(b || file)),
                );
            }

            const baseName =
                file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
            setImageName(`${baseName}.webp`);
            setImageMimeType("image/webp");

            const reader = new FileReader();
            reader.onload = () => {
                const result = reader.result as string;
                setImagePreview(result);
                setImageBase64(result.split(",")[1] || "");
            };
            reader.readAsDataURL(blob);
        } catch (err) {
            console.error("Failed to compress image to WebP:", err);
        }
    };

    const toggleDay = (day: string) => {
        setWorkingDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!imageBase64) {
            setError("Please upload a technician image.");
            return;
        }
        if (!name.trim() || !phone.trim() || !email.trim()) {
            setError("Please fill in Name, Phone, and Email.");
            return;
        }
        if (!scheduleFrom || !scheduleTo) {
            setError("Please select Schedule Hours (From and To).");
            return;
        }
        if (workingDays.length === 0) {
            setError("Please select at least one working day.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await axios.post(route("admin.technicians.store"), {
                name,
                phone,
                email,
                scheduleFrom,
                scheduleTo,
                workingDays,
                status: isActive ? "Active" : "Inactive",
                imageBase64,
                imageName,
                imageMimeType,
            });

            if (res.data?.success) {
                router.visit(route("admin.calendar.index"));
            } else {
                setError(res.data?.message || "Failed to save technician.");
            }
        } catch (err: any) {
            setError(
                err?.response?.data?.message ||
                    "An error occurred while saving technician.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Add Technician
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Add a new technician and sync profile to Google
                            Drive &amp; Google Sheet.
                        </p>
                    </div>
                    <Link
                        href={route("admin.calendar.index")}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition shadow-sm bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
                    >
                        <span>&larr; Back to Calendar</span>
                    </Link>
                </div>
            }
        >
            <Head title="Add Technician" />

            <div className="mx-auto">
                <form
                    onSubmit={handleSubmit}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
                >
                    <div className="bg-dark-purple px-5 py-3.5 text-white font-bold text-sm">
                        Technician Information
                    </div>

                    <div className="p-6 space-y-5">
                        {/* Technician Image (Required) */}
                        <div>
                            <label className="block text-xs font-bold text-slate-800 mb-2">
                                Technician Image{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <svg
                                            className="w-7 h-7 text-slate-300"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={1.5}
                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                            />
                                        </svg>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-dark-purple file:text-white hover:file:bg-purple cursor-pointer"
                                />
                            </div>
                        </div>

                        {/* Name, Phone, Email */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Technician Name{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mike Johnson"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Technician Phone{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="tel"
                                    required
                                    placeholder="(___) ___-____"
                                    value={phone}
                                    onChange={(e) =>
                                        setPhone(
                                            formatPhoneNumber(e.target.value),
                                        )
                                    }
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Technician Email{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="mike@wrightfindermotors.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>
                        </div>

                        {/* Schedule Hours (From & To 8AM - 5PM) */}
                        <div>
                            <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                Schedule Hours{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <div className="grid grid-cols-2 gap-4 max-w-md">
                                <div>
                                    <span className="text-[11px] text-slate-500 font-semibold block mb-1">
                                        From
                                    </span>
                                    <select
                                        value={scheduleFrom}
                                        onChange={(e) =>
                                            setScheduleFrom(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((hr) => (
                                            <option key={hr} value={hr}>
                                                {hr}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-500 font-semibold block mb-1">
                                        To
                                    </span>
                                    <select
                                        value={scheduleTo}
                                        onChange={(e) =>
                                            setScheduleTo(e.target.value)
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    >
                                        {HOUR_OPTIONS.map((hr) => (
                                            <option key={hr} value={hr}>
                                                {hr}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Working Days (Mon - Fri checkboxes) */}
                        <div>
                            <label className="block text-xs font-bold text-slate-800 mb-2">
                                Working Days{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <div className="flex flex-wrap gap-2.5">
                                {WEEK_DAYS.map((day) => {
                                    const checked = workingDays.includes(day);
                                    return (
                                        <label
                                            key={day}
                                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                                                checked
                                                    ? "bg-dark-purple/5 border-dark-purple text-dark-purple"
                                                    : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleDay(day)}
                                                className="rounded border-slate-300 text-dark-purple focus:ring-dark-purple"
                                            />
                                            <span>{day}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Active Toggle */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <div>
                                <span className="text-xs font-bold text-slate-800 block">
                                    Active Status
                                </span>
                                <span className="text-[11px] text-slate-500">
                                    Toggle whether this technician is active.
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsActive(!isActive)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition cursor-pointer ${
                                    isActive ? "bg-emerald-500" : "bg-slate-300"
                                }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                                        isActive
                                            ? "translate-x-6"
                                            : "translate-x-1"
                                    }`}
                                />
                            </button>
                        </div>

                        {error && (
                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-vivid-red">
                                {error}
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                            <Link
                                href={route("admin.calendar.index")}
                                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white shadow-md shadow-dark-purple/20 transition disabled:opacity-50 cursor-pointer"
                            >
                                {isSubmitting ? "Saving..." : "Save Technician"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
