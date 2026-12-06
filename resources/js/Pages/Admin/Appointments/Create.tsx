import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import { parseCsv } from "@/Services/vehicleService";
import {
    ServiceCategory,
    RepairService,
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    RepairAppointment,
    fetchAllCategories,
    fetchAllServices,
    fetchAllTechnicians,
    fetchTechnicianBlockTimes,
    fetchTechnicianDaysOff,
    fetchAllAppointments,
    getAvailableTechniciansForSlot,
    expandYearsSold,
    PRESET_CATEGORY_ICONS,
} from "@/Services/repairService";
import { fetchAllCoupons, Coupon } from "@/Services/couponService";

const CAR_LIST_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/export?format=csv&gid=1307580665";

interface CarListRow {
    carName: string;
    model: string;
    yearsSold: string;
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

function formatPhoneNumber(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    if (!digits) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

export default function Create() {
    const [categories, setCategories] = useState<ServiceCategory[]>([]);
    const [services, setServices] = useState<RepairService[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [carList, setCarList] = useState<CarListRow[]>([]);
    const [carListLoading, setCarListLoading] = useState(true);

    // Technician availability data
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [blockTimes, setBlockTimes] = useState<TechnicianBlockTime[]>([]);
    const [daysOff, setDaysOff] = useState<TechnicianDaysOff[]>([]);
    const [existingAppointments, setExistingAppointments] = useState<
        RepairAppointment[]
    >([]);

    // Form state
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    const [year, setYear] = useState("");
    const [make, setMake] = useState("");
    const [model, setModel] = useState("");
    const [mileage, setMileage] = useState("");

    const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
    const [openCategories, setOpenCategories] = useState<string[]>([]);

    // Custom ("Other") services — local to this appointment only (not saved to Service tab)
    const [customServices, setCustomServices] = useState<
        Array<{ id: string; name: string; price: number }>
    >([]);
    const [otherServiceName, setOtherServiceName] = useState("");
    const [otherServicePrice, setOtherServicePrice] = useState("");
    const [otherServiceError, setOtherServiceError] = useState<string | null>(
        null,
    );

    const [serviceLocation, setServiceLocation] = useState<
        "At Our Shop" | "Mobile Service"
    >("At Our Shop");

    // Calendar & Time
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const [calMonth, setCalMonth] = useState(today.getMonth());
    const [calYear, setCalYear] = useState(today.getFullYear());
    const [selectedDate, setSelectedDate] = useState<string>(
        () =>
            `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
    );
    const [selectedTime, setSelectedTime] = useState("10:00 AM");

    // Coupon
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
    const [couponError, setCouponError] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                setCarListLoading(true);
                const [
                    catList,
                    srvList,
                    cpnList,
                    techs,
                    blks,
                    offs,
                    apts,
                    carRes,
                ] = await Promise.all([
                    fetchAllCategories(),
                    fetchAllServices(),
                    fetchAllCoupons(),
                    fetchAllTechnicians(),
                    fetchTechnicianBlockTimes(),
                    fetchTechnicianDaysOff(),
                    fetchAllAppointments(),
                    fetch(CAR_LIST_CSV_URL),
                ]);

                setCategories(catList);
                setOpenCategories(catList.slice(0, 2).map((c) => c.name));
                setServices(srvList);
                setCoupons(cpnList);
                setTechnicians(techs);
                setBlockTimes(blks);
                setDaysOff(offs);
                setExistingAppointments(apts);

                if (carRes.ok) {
                    const text = await carRes.text();
                    const parsed = parseCsv(text);
                    if (parsed.length > 1) {
                        const headers = parsed[0].map((h) => h.toLowerCase());
                        const nameIdx = headers.findIndex((h) =>
                            h.includes("car name"),
                        );
                        const modelIdx = headers.findIndex(
                            (h) => h === "model",
                        );
                        const yearsIdx = headers.findIndex((h) =>
                            h.includes("year"),
                        );
                        const rows: CarListRow[] = [];
                        for (let i = 1; i < parsed.length; i++) {
                            const r = parsed[i];
                            if (!r || r.length === 0) continue;
                            const cName =
                                nameIdx !== -1 ? r[nameIdx]?.trim() || "" : "";
                            const cModel =
                                modelIdx !== -1
                                    ? r[modelIdx]?.trim() || ""
                                    : "";
                            if (!cName && !cModel) continue;
                            rows.push({
                                carName: cName,
                                model: cModel,
                                yearsSold:
                                    yearsIdx !== -1
                                        ? r[yearsIdx]?.trim() || ""
                                        : "",
                            });
                        }
                        setCarList(rows);
                    }
                }
            } catch (err) {
                console.error("Failed to load appointment form data:", err);
            } finally {
                setCarListLoading(false);
            }
        };
        load();
    }, []);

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

    const selectedServices = useMemo(
        () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
        [activeServices, selectedServiceIds],
    );

    const allSelectedItems = useMemo(() => {
        const catalogItems = selectedServices.map((s) => ({
            id: s.id,
            serviceId: s.id,
            name: s.name,
            description: s.description || "",
            category: s.category || "General",
            price:
                typeof s.price === "number"
                    ? s.price
                    : parseFloat(String(s.price).replace(/[^0-9.]/g, "")) || 0,
            isCustom: false,
        }));
        const customItems = customServices.map((c) => ({
            id: c.id,
            serviceId: "",
            name: c.name,
            description: "",
            category: "Other",
            price: c.price,
            isCustom: true,
        }));
        return [...catalogItems, ...customItems];
    }, [selectedServices, customServices]);

    const availableMakes = useMemo(() => {
        const set = new Set<string>();
        carList.forEach((r) => {
            if (r.carName) set.add(r.carName);
        });
        return Array.from(set).sort();
    }, [carList]);

    const availableModels = useMemo(() => {
        const set = new Set<string>();
        carList.forEach((r) => {
            if (!make || r.carName === make) {
                if (r.model) set.add(r.model);
            }
        });
        return Array.from(set).sort();
    }, [carList, make]);

    const availableYears = useMemo(() => {
        const set = new Set<string>();
        carList.forEach((r) => {
            if (make && r.carName !== make) return;
            if (model && r.model !== model) return;
            expandYearsSold(r.yearsSold).forEach((y) => set.add(y));
        });
        return Array.from(set).sort((a, b) => Number(b) - Number(a));
    }, [carList, make, model]);

    const slotAvailability = useMemo(() => {
        const map: Record<string, Technician[]> = {};
        TIME_SLOTS.forEach((slot) => {
            map[slot] = getAvailableTechniciansForSlot(
                selectedDate,
                slot,
                technicians,
                blockTimes,
                daysOff,
                existingAppointments,
            );
        });
        return map;
    }, [selectedDate, technicians, blockTimes, daysOff, existingAppointments]);

    useEffect(() => {
        if (technicians.length === 0) return;
        const currentAvailable = slotAvailability[selectedTime] || [];
        if (currentAvailable.length === 0) {
            const firstAvailable = TIME_SLOTS.find(
                (s) => (slotAvailability[s] || []).length > 0,
            );
            setSelectedTime(firstAvailable || "");
        }
    }, [selectedDate, slotAvailability, technicians.length]);

    const assignedTechnician = useMemo(() => {
        if (!selectedTime) return null;
        const list = slotAvailability[selectedTime] || [];
        return list.length > 0 ? list[0] : null;
    }, [selectedTime, slotAvailability]);

    const subtotal = useMemo(() => {
        return allSelectedItems.reduce((sum, item) => sum + item.price, 0);
    }, [allSelectedItems]);

    const discount = useMemo(() => {
        if (!appliedCoupon) return 0;
        const pct = Number(appliedCoupon.discountPercent || 0);
        return (subtotal * pct) / 100;
    }, [subtotal, appliedCoupon]);

    const tax = useMemo(() => {
        return Math.max(0, subtotal - discount) * 0.0725;
    }, [subtotal, discount]);

    const estimatedTotal = useMemo(() => {
        return Math.max(0, subtotal - discount) + tax;
    }, [subtotal, discount, tax]);

    const toggleService = (id: string) => {
        setSelectedServiceIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const toggleCategory = (name: string) => {
        setOpenCategories((prev) =>
            prev.includes(name)
                ? prev.filter((c) => c !== name)
                : [...prev, name],
        );
    };

    const handleAddOtherService = () => {
        setOtherServiceError(null);
        const trimmedName = otherServiceName.trim();
        const parsedPrice = parseFloat(otherServicePrice);
        if (!trimmedName) {
            setOtherServiceError("Please enter a custom service name.");
            return;
        }
        if (isNaN(parsedPrice) || parsedPrice < 0) {
            setOtherServiceError("Please enter a valid price.");
            return;
        }
        setCustomServices((prev) => [
            ...prev,
            {
                id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: trimmedName,
                price: parsedPrice,
            },
        ]);
        setOtherServiceName("");
        setOtherServicePrice("");
    };

    const handleRemoveOtherService = (id: string) => {
        setCustomServices((prev) => prev.filter((c) => c.id !== id));
    };

    const handleApplyCoupon = () => {
        setCouponError(null);
        const code = couponInput.trim().toUpperCase();
        if (!code) {
            setCouponError("Please enter a coupon code.");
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

    const renderCategoryIcon = (cat: ServiceCategory) => {
        const iconData = (cat.icon || "").trim();
        if (iconData && PRESET_CATEGORY_ICONS[iconData]) {
            const preset = PRESET_CATEGORY_ICONS[iconData];
            return (
                <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${preset.color}`}
                    dangerouslySetInnerHTML={{ __html: preset.svg }}
                />
            );
        }
        if (iconData && iconData.includes("<svg")) {
            return (
                <div
                    className="w-6 h-6 flex items-center justify-center shrink-0 text-dark-purple [&>svg]:w-5 [&>svg]:h-5"
                    dangerouslySetInnerHTML={{ __html: iconData }}
                />
            );
        }
        return (
            <div className="w-6 h-6 rounded-md bg-purple/10 text-purple flex items-center justify-center shrink-0 text-xs font-bold">
                {cat.name.charAt(0)}
            </div>
        );
    };

    const monthNames = [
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
    const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (!fullName.trim() || !phone.trim() || !email.trim()) {
            setSubmitError(
                "Please enter Full Name, Phone Number, and Email Address.",
            );
            return;
        }
        if (!year || !make || !model) {
            setSubmitError("Please select Year, Make, and Model.");
            return;
        }
        if (allSelectedItems.length === 0) {
            setSubmitError("Please select or add at least one service.");
            return;
        }
        if (!selectedDate || !selectedTime) {
            setSubmitError("Please select an available date and time.");
            return;
        }
        if (technicians.length > 0 && !assignedTechnician) {
            setSubmitError("No technician is available for the selected slot.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await axios.post(route("repair.appointment.store"), {
                year,
                make,
                model,
                mileage,
                appointmentDate: selectedDate,
                appointmentTime: selectedTime,
                fullName,
                phone,
                email,
                serviceLocation,
                services: allSelectedItems
                    .map((item) => (item.isCustom ? item.name : item.id))
                    .join(", "),
                servicesDisplay: allSelectedItems
                    .map((item) => `${item.name} – $${item.price.toFixed(2)}`)
                    .join(", "),
                subtotal: Number(subtotal.toFixed(2)),
                couponCode: appliedCoupon ? appliedCoupon.code : "",
                discount: Number(discount.toFixed(2)),
                tax: Number(tax.toFixed(2)),
                estimatedTotal: Number(estimatedTotal.toFixed(2)),
                technicianId: assignedTechnician ? assignedTechnician.id : "",
                lineItems: allSelectedItems.map((item) => ({
                    serviceId: item.serviceId,
                    serviceName: item.name,
                    description: item.description,
                    category: item.category,
                    qty: 1,
                    price: Number(item.price.toFixed(2)),
                    total: Number(item.price.toFixed(2)),
                })),
            });

            if (res.data?.success) {
                router.visit(route("admin.appointments.index"));
            } else {
                setSubmitError(
                    res.data?.message || "Failed to save appointment.",
                );
            }
        } catch (err: any) {
            setSubmitError(
                err?.response?.data?.message || "Error saving appointment.",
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
                        <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                            <span>New Appointment</span>
                            <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                                Google Sheet Sync
                            </span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Create a new repair appointment and sync to the
                            &ldquo;Appointment&rdquo; tab.
                        </p>
                    </div>
                    <Link
                        href={route("admin.appointments.index")}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition shadow-sm bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
                    >
                        <span>&larr; Back to Appointments</span>
                    </Link>
                </div>
            }
        >
            <Head title="New Appointment - Wright Finder Motors Admin" />

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
            >
                {/* LEFT & MIDDLE (8 cols) */}
                <div className="lg:col-span-8 space-y-5">
                    {/* 1. Customer Information */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                            1. Customer Information
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Full Name{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter full name"
                                    value={fullName}
                                    onChange={(e) =>
                                        setFullName(e.target.value)
                                    }
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Phone Number{" "}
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
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Email Address{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 2. Vehicle Information */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                            2. Vehicle Information
                        </div>
                        <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Year{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    disabled={carListLoading}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">Select Year</option>
                                    {availableYears.map((y) => (
                                        <option key={y} value={y}>
                                            {y}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Make{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={make}
                                    onChange={(e) => {
                                        setMake(e.target.value);
                                        setModel("");
                                    }}
                                    disabled={carListLoading}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">Select Make</option>
                                    {availableMakes.map((m) => (
                                        <option key={m} value={m}>
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Model{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    disabled={carListLoading || !make}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 disabled:bg-slate-50"
                                >
                                    <option value="">Select Model</option>
                                    {availableModels.map((md) => (
                                        <option key={md} value={md}>
                                            {md}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Mileage (mi)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    placeholder="52000"
                                    value={mileage}
                                    onChange={(e) => setMileage(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 3. Services */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                            3. Select Services
                        </div>
                        <div className="divide-y divide-slate-100">
                            {activeCategories.map((cat) => {
                                const catServices = activeServices.filter(
                                    (s) =>
                                        s.category.trim().toLowerCase() ===
                                        cat.name.trim().toLowerCase(),
                                );
                                const isOpen = openCategories.includes(
                                    cat.name,
                                );
                                return (
                                    <div key={cat.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleCategory(cat.name)
                                            }
                                            className="w-full px-5 py-3 flex items-center justify-between bg-purple/5 hover:bg-purple/10 transition cursor-pointer"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                {renderCategoryIcon(cat)}
                                                <span className="text-xs font-bold text-slate-900">
                                                    {cat.name}
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-500">
                                                {isOpen ? "▲" : "▼"}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {catServices.map((srv) => {
                                                    const checked =
                                                        selectedServiceIds.includes(
                                                            srv.id,
                                                        );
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
                                                        <label
                                                            key={srv.id}
                                                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        checked
                                                                    }
                                                                    onChange={() =>
                                                                        toggleService(
                                                                            srv.id,
                                                                        )
                                                                    }
                                                                    className="rounded border-slate-300 text-dark-purple"
                                                                />
                                                                <span className="font-semibold text-slate-800">
                                                                    {srv.name}
                                                                </span>
                                                            </div>
                                                            <span className="font-bold text-slate-900">
                                                                ${p.toFixed(2)}
                                                            </span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Other (Custom Service) Category */}
                            <div>
                                <button
                                    type="button"
                                    onClick={() => toggleCategory("Other")}
                                    className="w-full px-5 py-3 flex items-center justify-between bg-purple/5 hover:bg-purple/10 transition cursor-pointer"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-6 h-6 rounded-md bg-purple/15 text-dark-purple flex items-center justify-center shrink-0">
                                            <svg
                                                className="w-4 h-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={2}
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M12 4v16m8-8H4"
                                                />
                                            </svg>
                                        </div>
                                        <span className="text-xs font-bold text-slate-900">
                                            Other
                                        </span>
                                        {customServices.length > 0 && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-dark-purple text-white">
                                                {customServices.length} added
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-slate-500">
                                        {openCategories.includes("Other")
                                            ? "▲"
                                            : "▼"}
                                    </span>
                                </button>
                                {openCategories.includes("Other") && (
                                    <div className="p-4 space-y-3 bg-slate-50/50">
                                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                                            <div className="sm:col-span-6">
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                    Custom Service Name
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g., Custom Diagnostic Check"
                                                    value={otherServiceName}
                                                    onChange={(e) =>
                                                        setOtherServiceName(
                                                            e.target.value,
                                                        )
                                                    }
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            handleAddOtherService();
                                                        }
                                                    }}
                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                                />
                                            </div>
                                            <div className="sm:col-span-3">
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                    Price ($)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    value={otherServicePrice}
                                                    onChange={(e) =>
                                                        setOtherServicePrice(
                                                            e.target.value,
                                                        )
                                                    }
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            handleAddOtherService();
                                                        }
                                                    }}
                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                                />
                                            </div>
                                            <div className="sm:col-span-3">
                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleAddOtherService
                                                    }
                                                    className="w-full py-2 px-3 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold transition cursor-pointer"
                                                >
                                                    + Add Service
                                                </button>
                                            </div>
                                        </div>

                                        {otherServiceError && (
                                            <p className="text-[11px] text-vivid-red font-semibold">
                                                {otherServiceError}
                                            </p>
                                        )}

                                        {customServices.length > 0 && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                                {customServices.map((cs) => (
                                                    <div
                                                        key={cs.id}
                                                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-purple/25 bg-white text-xs"
                                                    >
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <span className="w-2 h-2 rounded-full bg-dark-purple shrink-0" />
                                                            <span className="font-semibold text-slate-800 truncate">
                                                                {cs.name}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className="font-bold text-slate-900">
                                                                $
                                                                {cs.price.toFixed(
                                                                    2,
                                                                )}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleRemoveOtherService(
                                                                        cs.id,
                                                                    )
                                                                }
                                                                className="text-slate-400 hover:text-vivid-red font-bold cursor-pointer"
                                                                title="Remove custom service"
                                                            >
                                                                &times;
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 4. Service Location */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                            4. Service Location
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() =>
                                    setServiceLocation("At Our Shop")
                                }
                                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                                    serviceLocation === "At Our Shop"
                                        ? "border-vivid-red bg-red-50/40"
                                        : "border-slate-200 bg-white"
                                }`}
                            >
                                <div className="text-xs font-extrabold text-slate-900">
                                    At Our Shop
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                    Wright Finder Motors &bull; Avon Lake, OH
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setServiceLocation("Mobile Service")
                                }
                                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                                    serviceLocation === "Mobile Service"
                                        ? "border-vivid-red bg-red-50/40"
                                        : "border-slate-200 bg-white"
                                }`}
                            >
                                <div className="text-xs font-extrabold text-slate-900">
                                    Mobile Service
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                    We come to you! (Limited services &amp;
                                    area)
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* 5. Appointment Details */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                            5. Appointment Details
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                        {monthNames[calMonth]} {calYear}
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
                                        <div key={`e-${i}`} />
                                    ))}
                                    {Array.from({ length: daysInMonth }).map(
                                        (_, idx) => {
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
                                                        setSelectedDate(iso)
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
                                        },
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 content-start">
                                {TIME_SLOTS.map((slot) => {
                                    const availableCount =
                                        technicians.length === 0
                                            ? 1
                                            : (slotAvailability[slot] || [])
                                                  .length;
                                    const isUnavailable = availableCount === 0;
                                    return (
                                        <button
                                            key={slot}
                                            type="button"
                                            disabled={isUnavailable}
                                            onClick={() =>
                                                setSelectedTime(slot)
                                            }
                                            className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                                                isUnavailable
                                                    ? "bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed line-through"
                                                    : selectedTime === slot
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
                    </div>
                </div>

                {/* RIGHT COLUMN: Booking Summary (4 cols) */}
                <div className="lg:col-span-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
                        <div className="bg-dark-purple px-5 py-4 text-white">
                            <h3 className="text-sm font-bold">
                                Booking Summary
                            </h3>
                            <p className="text-[11px] text-white/80">
                                {allSelectedItems.length} Service
                                {allSelectedItems.length === 1 ? "" : "s"}{" "}
                                Selected
                            </p>
                        </div>
                        <div className="p-5 space-y-4 text-xs">
                            {allSelectedItems.length === 0 ? (
                                <p className="text-slate-400 text-center py-4">
                                    No services selected.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {allSelectedItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex justify-between items-center gap-2"
                                        >
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span className="font-semibold text-slate-800 truncate">
                                                    {item.name}
                                                </span>
                                                {item.isCustom && (
                                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple/10 text-dark-purple shrink-0">
                                                        Other
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="font-bold text-slate-900">
                                                    ${item.price.toFixed(2)}
                                                </span>
                                                {item.isCustom && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveOtherService(
                                                                item.id,
                                                            )
                                                        }
                                                        className="text-slate-400 hover:text-vivid-red font-bold cursor-pointer"
                                                        title="Remove"
                                                    >
                                                        &times;
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-900">
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>

                            <div className="space-y-2">
                                <span className="font-bold text-dark-purple block">
                                    Have a Coupon?
                                </span>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Coupon code"
                                        value={couponInput}
                                        onChange={(e) =>
                                            setCouponInput(
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase text-slate-800 bg-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleApplyCoupon}
                                        className="px-4 py-2 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                                    >
                                        Apply
                                    </button>
                                </div>
                                {couponError && (
                                    <p className="text-[11px] text-vivid-red font-semibold">
                                        {couponError}
                                    </p>
                                )}
                                {appliedCoupon && (
                                    <div className="flex justify-between text-emerald-700 font-bold">
                                        <span>
                                            Discount (
                                            {appliedCoupon.discountPercent}%)
                                        </span>
                                        <span>- ${discount.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between text-slate-600 font-semibold">
                                <span>Estimated Tax (7.25%)</span>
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

                            {submitError && (
                                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] font-semibold text-vivid-red">
                                    {submitError}
                                </div>
                            )}

                            <div className="space-y-2.5 pt-2">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                                >
                                    {isSubmitting
                                        ? "Saving..."
                                        : "Save Appointment"}
                                </button>
                                <Link
                                    href={route("admin.appointments.index")}
                                    className="block w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-center text-xs font-bold transition"
                                >
                                    Cancel
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
