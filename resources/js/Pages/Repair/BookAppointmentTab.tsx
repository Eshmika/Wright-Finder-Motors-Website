import React, { useState, useMemo, useEffect } from "react";
import { Link } from "@inertiajs/react";
import axios from "axios";
import {
    ServiceCategory,
    RepairService,
    Technician,
    TechnicianBlockTime,
    TechnicianDaysOff,
    RepairAppointment,
    fetchAllTechnicians,
    fetchTechnicianBlockTimes,
    fetchTechnicianDaysOff,
    fetchAllAppointments,
    getAvailableTechniciansForSlot,
    expandYearsSold,
    PRESET_CATEGORY_ICONS,
} from "@/Services/repairService";
import { Coupon } from "@/Services/couponService";

interface CarListRow {
    carName: string;
    model: string;
    yearsSold: string;
}

interface BookAppointmentTabProps {
    categories: ServiceCategory[];
    services: RepairService[];
    coupons: Coupon[];
    carList: CarListRow[];
    carListLoading: boolean;
    selectedServiceIds: string[];
    onToggleService: (id: string) => void;
    onBackToServices: () => void;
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

export default function BookAppointmentTab({
    categories,
    services,
    coupons,
    carList,
    carListLoading,
    selectedServiceIds,
    onToggleService,
    onBackToServices,
}: BookAppointmentTabProps) {
    // Accordion state (open first 2 categories by default)
    const [openCategories, setOpenCategories] = useState<string[]>(() =>
        categories.slice(0, 2).map((c) => c.name),
    );

    // Vehicle Info
    const [year, setYear] = useState("");
    const [make, setMake] = useState("");
    const [model, setModel] = useState("");
    const [mileage, setMileage] = useState("");

    // Calendar & Time
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const [calMonth, setCalMonth] = useState(today.getMonth());
    const [calYear, setCalYear] = useState(today.getFullYear());
    const [selectedDate, setSelectedDate] = useState<string>(() => {
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    });
    const [selectedTime, setSelectedTime] = useState("10:00 AM");

    // Contact Info
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    // Service Location
    const [serviceLocation, setServiceLocation] = useState<
        "At Our Shop" | "Mobile Service"
    >("At Our Shop");

    // Coupon
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
    const [couponError, setCouponError] = useState<string | null>(null);

    // Submission
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [appointmentId, setAppointmentId] = useState<string | null>(null);

    // Technician availability data
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [blockTimes, setBlockTimes] = useState<TechnicianBlockTime[]>([]);
    const [daysOff, setDaysOff] = useState<TechnicianDaysOff[]>([]);
    const [existingAppointments, setExistingAppointments] = useState<
        RepairAppointment[]
    >([]);

    useEffect(() => {
        const loadAvailability = async () => {
            try {
                const [techs, blks, offs, apts] = await Promise.all([
                    fetchAllTechnicians(),
                    fetchTechnicianBlockTimes(),
                    fetchTechnicianDaysOff(),
                    fetchAllAppointments(),
                ]);
                setTechnicians(techs);
                setBlockTimes(blks);
                setDaysOff(offs);
                setExistingAppointments(apts);
            } catch (err) {
                console.error("Failed to load technician availability:", err);
            }
        };
        loadAvailability();
    }, []);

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

    // Totals
    const subtotal = useMemo(() => {
        return selectedServices.reduce((sum, s) => {
            const p =
                typeof s.price === "number"
                    ? s.price
                    : parseFloat(String(s.price).replace(/[^0-9.]/g, "")) || 0;
            return sum + p;
        }, 0);
    }, [selectedServices]);

    const discount = useMemo(() => {
        if (!appliedCoupon) return 0;
        const pct = Number(appliedCoupon.discountPercent || 0);
        return (subtotal * pct) / 100;
    }, [subtotal, appliedCoupon]);

    const tax = useMemo(() => {
        const taxable = Math.max(0, subtotal - discount);
        return taxable * 0.0725;
    }, [subtotal, discount]);

    const estimatedTotal = useMemo(() => {
        return Math.max(0, subtotal - discount) + tax;
    }, [subtotal, discount, tax]);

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

    const toggleCategory = (name: string) => {
        setOpenCategories((prev) =>
            prev.includes(name)
                ? prev.filter((c) => c !== name)
                : [...prev, name],
        );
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

    // Calendar helpers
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

    const handlePrevMonth = () => {
        if (calMonth === 0) {
            setCalMonth(11);
            setCalYear((y) => y - 1);
        } else {
            setCalMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (calMonth === 11) {
            setCalMonth(0);
            setCalYear((y) => y + 1);
        } else {
            setCalMonth((m) => m + 1);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (selectedServices.length === 0) {
            setSubmitError("Please select at least one service.");
            return;
        }
        if (!year || !make || !model) {
            setSubmitError("Please select Year, Make, and Model.");
            return;
        }
        if (!selectedDate || !selectedTime) {
            setSubmitError(
                "Please select an available appointment date and time.",
            );
            return;
        }
        if (technicians.length > 0 && !assignedTechnician) {
            setSubmitError(
                "No technician is available for the selected date and time. Please choose another slot.",
            );
            return;
        }
        if (!fullName.trim() || !phone.trim() || !email.trim()) {
            setSubmitError(
                "Please enter Full Name, Phone Number, and Email Address.",
            );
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
                services: selectedServices.map((s) => s.id).join(", "),
                servicesDisplay: selectedServices
                    .map((s) => {
                        const p =
                            typeof s.price === "number"
                                ? s.price
                                : parseFloat(
                                      String(s.price).replace(/[^0-9.]/g, ""),
                                  ) || 0;
                        return `${s.name} – $${p.toFixed(2)}`;
                    })
                    .join(", "),
                subtotal: Number(subtotal.toFixed(2)),
                couponCode: appliedCoupon ? appliedCoupon.code : "",
                discount: Number(discount.toFixed(2)),
                tax: Number(tax.toFixed(2)),
                estimatedTotal: Number(estimatedTotal.toFixed(2)),
                technicianId: assignedTechnician ? assignedTechnician.id : "",
                lineItems: selectedServices.map((s) => {
                    const p =
                        typeof s.price === "number"
                            ? s.price
                            : parseFloat(
                                  String(s.price).replace(/[^0-9.]/g, ""),
                              ) || 0;
                    return {
                        serviceId: s.id,
                        serviceName: s.name,
                        description: s.description || "",
                        category: s.category || "General",
                        qty: 1,
                        price: Number(p.toFixed(2)),
                        total: Number(p.toFixed(2)),
                    };
                }),
            });

            if (res.data?.success) {
                setAppointmentId(res.data.appointmentId || "APT-CONFIRMED");
            } else {
                setSubmitError(
                    res.data?.message || "Failed to book appointment.",
                );
            }
        } catch (err: any) {
            setSubmitError(
                err?.response?.data?.message ||
                    "An error occurred while booking your appointment.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrintDetails = () => {
        const rowsHtml = selectedServices
            .map((s, idx) => {
                const p =
                    typeof s.price === "number"
                        ? s.price
                        : parseFloat(String(s.price).replace(/[^0-9.]/g, "")) ||
                          0;
                return `
                    <tr>
                        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;">${idx + 1}</td>
                        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;">
                            <div style="font-weight:700;color:#0f172a;">${s.name}</div>
                            ${s.description ? `<div style="font-size:11px;color:#64748b;">${s.description}</div>` : ""}
                        </td>
                        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;color:#475569;">${s.category || "General"}</td>
                        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">$${p.toFixed(2)}</td>
                    </tr>
                `;
            })
            .join("");

        const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>Appointment Confirmation - ${appointmentId || ""}</title>
    <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 12px; line-height: 1.5; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2e1065; padding-bottom: 14px; margin-bottom: 18px; }
        .brand { font-size: 22px; font-weight: 800; color: #2e1065; margin: 0; }
        .sub { font-size: 11px; color: #64748b; margin-top: 2px; }
        .badge { background: #2e1065; color: #fff; padding: 6px 12px; border-radius: 8px; font-weight: 700; font-size: 12px; display: inline-block; }
        .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 20px; }
        .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; }
        .card-title { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #2e1065; letter-spacing: 0.05em; margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
        th { text-align: left; padding: 8px 6px; border-bottom: 2px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #475569; }
        .totals { width: 260px; margin-left: auto; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        .tot-row { display: flex; justify-content: space-between; padding: 4px 0; }
        .tot-final { display: flex; justify-content: space-between; padding: 8px 10px; margin-top: 6px; background: #f3e8ff; border-radius: 8px; font-size: 15px; font-weight: 800; color: #2e1065; }
        .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <div class="brand">Wright Finder Motors</div>
            <div class="sub">Avon Lake, OH &bull; Service &amp; Repair Appointment Confirmation</div>
        </div>
        <div style="text-align:right;">
            <div class="badge">Booking ID: ${appointmentId || "CONFIRMED"}</div>
            <div class="sub" style="margin-top:6px;">Payment Status: <strong>Unpaid</strong></div>
        </div>
    </div>

    <div class="grid">
        <div class="card">
            <div class="card-title">Customer Information</div>
            <div style="font-weight:700;">${fullName}</div>
            <div>${phone}</div>
            <div>${email}</div>
        </div>
        <div class="card">
            <div class="card-title">Vehicle Information</div>
            <div style="font-weight:700;">${year} ${make} ${model}</div>
            <div>Mileage: ${mileage ? `${mileage} mi` : "—"}</div>
        </div>
        <div class="card">
            <div class="card-title">Appointment Details</div>
            <div><strong>Date:</strong> ${selectedDate}</div>
            <div><strong>Time:</strong> ${selectedTime}</div>
            <div><strong>Location:</strong> ${serviceLocation}</div>
            ${assignedTechnician ? `<div><strong>Technician:</strong> ${assignedTechnician.name}</div>` : ""}
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:36px;">#</th>
                <th>Service</th>
                <th>Category</th>
                <th style="text-align:right;width:100px;">Price</th>
            </tr>
        </thead>
        <tbody>
            ${rowsHtml}
        </tbody>
    </table>

    <div class="totals">
        <div class="tot-row"><span>Subtotal</span><strong>$${subtotal.toFixed(2)}</strong></div>
        ${appliedCoupon ? `<div class="tot-row" style="color:#047857;"><span>Discount (${appliedCoupon.code} - ${appliedCoupon.discountPercent}%)</span><strong>-$${discount.toFixed(2)}</strong></div>` : ""}
        <div class="tot-row"><span>Estimated Tax (7.25%)</span><strong>$${tax.toFixed(2)}</strong></div>
        <div class="tot-final"><span>Estimated Total</span><span>$${estimatedTotal.toFixed(2)}</span></div>
    </div>

    <div class="footer">
        Thank you for choosing Wright Finder Motors! Please bring this confirmation to your appointment.
    </div>
</body>
</html>`;

        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (doc) {
            doc.open();
            doc.write(html);
            doc.close();
            setTimeout(() => {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
                setTimeout(() => {
                    document.body.removeChild(iframe);
                }, 1000);
            }, 150);
        }
    };

    if (appointmentId) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-in">
                {/* Left 2/3 Card */}
                <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
                    <div className="text-center space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                            <svg
                                className="w-7 h-7"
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
                        </div>
                        <h2 className="text-2xl font-extrabold text-dark-purple">
                            Thank You!
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Your appointment has been booked. A confirmation
                            email with your appointment details has been sent
                            to:
                        </p>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple/10 border border-purple/20 text-xs font-bold text-dark-purple">
                            <span>{email}</span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 overflow-hidden">
                        <div className="bg-purple/10 px-5 py-3 flex items-center justify-between">
                            <span className="text-sm font-extrabold text-dark-purple">
                                Appointment Details
                            </span>
                            <span className="px-3 py-1 rounded-full bg-white border border-purple/20 text-xs font-extrabold text-dark-purple">
                                Booking # {appointmentId}
                            </span>
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                            <div className="space-y-3 sm:border-r sm:border-slate-100 sm:pr-5">
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Date:
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {selectedDate}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Time:
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {selectedTime}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Location:
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {serviceLocation}
                                    </span>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Vehicle:
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {year} {make} {model}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 font-semibold block">
                                        Services ({selectedServices.length}):
                                    </span>
                                    <ul className="mt-1 space-y-1">
                                        {selectedServices.map((s) => {
                                            const p =
                                                typeof s.price === "number"
                                                    ? s.price
                                                    : parseFloat(
                                                          String(
                                                              s.price,
                                                          ).replace(
                                                              /[^0-9.]/g,
                                                              "",
                                                          ),
                                                      ) || 0;
                                            return (
                                                <li
                                                    key={s.id}
                                                    className="font-semibold text-slate-800"
                                                >
                                                    &bull; {s.name} &ndash; $
                                                    {p.toFixed(2)}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="bg-purple/5 px-5 py-3 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-sm font-extrabold text-dark-purple">
                                Total (Estimated)
                            </span>
                            <span className="text-xl font-extrabold text-vivid-red">
                                ${estimatedTotal.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={handlePrintDetails}
                            className="px-4 py-2 rounded-xl border border-slate-200 hover:border-dark-purple text-xs font-bold text-dark-purple transition cursor-pointer"
                        >
                            Print Details
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setAppointmentId(null);
                                onBackToServices();
                            }}
                            className="px-4 py-2 rounded-xl border border-slate-200 hover:border-dark-purple text-xs font-bold text-dark-purple transition cursor-pointer"
                        >
                            Book Another Service
                        </button>
                    </div>
                </div>

                {/* Right 1/3 Column */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3.5 text-white font-bold text-sm">
                            Check Your Email
                        </div>
                        <div className="p-5 space-y-2.5 text-xs text-slate-600">
                            <p>
                                We&apos;ve sent a confirmation email to{" "}
                                <strong className="text-slate-900">
                                    {email}
                                </strong>{" "}
                                with:
                            </p>
                            <ul className="space-y-1.5 font-semibold text-slate-700">
                                <li>&#10003; Your appointment details</li>
                                <li>
                                    &#10003; Selected services and price
                                    estimate
                                </li>
                                <li>
                                    &#10003; Service location and contact
                                    information
                                </li>
                                <li>
                                    &#10003; A link to manage or reschedule your
                                    appointment
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-2.5 text-xs">
                        <h4 className="text-sm font-extrabold text-dark-purple">
                            Need to Make a Change?
                        </h4>
                        <p className="text-slate-500">
                            You can reschedule or cancel your appointment from
                            the confirmation email or contact us directly.
                        </p>
                        <div className="pt-1 space-y-1.5 font-bold text-slate-800">
                            <div>+1937-475-4737</div>
                            <div>contact@wrightfindermotors.com</div>
                        </div>
                    </div>

                    <Link
                        href="/"
                        className="block w-full py-3 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-center text-xs font-extrabold shadow-md shadow-vivid-red/20 transition"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }
    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-in"
        >
            {/* LEFT COLUMN: Select Your Services */}
            <div className="lg:col-span-4 space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-dark-purple px-5 py-4 text-white">
                        <h3 className="text-base font-extrabold">
                            Select Your Services
                        </h3>
                        <p className="text-[11px] text-white/80 mt-0.5">
                            Choose one or more services to book at once.
                        </p>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {activeCategories.map((cat) => {
                            const catServices = activeServices.filter(
                                (s) =>
                                    s.category.trim().toLowerCase() ===
                                    cat.name.trim().toLowerCase(),
                            );
                            const isOpen = openCategories.includes(cat.name);

                            return (
                                <div key={cat.id}>
                                    <button
                                        type="button"
                                        onClick={() => toggleCategory(cat.name)}
                                        className="w-full px-4 py-3 flex items-center justify-between bg-purple/5 hover:bg-purple/10 transition cursor-pointer"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            {renderCategoryIcon(cat)}
                                            <span className="text-xs font-bold text-slate-900">
                                                {cat.name}
                                            </span>
                                        </div>
                                        <svg
                                            className={`w-4 h-4 text-slate-500 transition-transform ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </button>

                                    {isOpen && (
                                        <div className="p-3 space-y-2 bg-white">
                                            {catServices.length === 0 ? (
                                                <p className="text-[11px] text-slate-400 px-2">
                                                    No services in this
                                                    category.
                                                </p>
                                            ) : (
                                                catServices.map((srv) => {
                                                    const checked =
                                                        selectedServiceIds.includes(
                                                            srv.id,
                                                        );
                                                    const priceNum =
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
                                                            className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        checked
                                                                    }
                                                                    onChange={() =>
                                                                        onToggleService(
                                                                            srv.id,
                                                                        )
                                                                    }
                                                                    className="rounded border-slate-300 text-vivid-red focus:ring-vivid-red"
                                                                />
                                                                <span className="font-semibold text-slate-800">
                                                                    {srv.name}
                                                                </span>
                                                            </div>
                                                            <span className="font-bold text-slate-900 shrink-0">
                                                                $
                                                                {priceNum.toFixed(
                                                                    2,
                                                                )}
                                                            </span>
                                                        </label>
                                                    );
                                                })
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Don't See the Service You Need? */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center space-y-2.5">
                    <h4 className="text-xs font-extrabold text-dark-purple">
                        Don&apos;t See the Service You Need?
                    </h4>
                    <p className="text-[11px] text-slate-500">
                        Request a custom service and we&apos;ll review it for
                        you.
                    </p>
                    <Link
                        href="/contact"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:border-dark-purple text-xs font-bold text-dark-purple transition"
                    >
                        <span>Request a Service &rarr;</span>
                    </Link>
                </div>
            </div>

            {/* MIDDLE COLUMN: Vehicle Info, Appointment Details, Contact, Service Location */}
            <div className="lg:col-span-5 space-y-4">
                {/* Vehicle Information */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-dark-purple">
                        Vehicle Information
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Year <span className="text-vivid-red">*</span>
                            </label>
                            <select
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                disabled={carListLoading}
                                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            >
                                <option value="">Year</option>
                                {availableYears.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Make <span className="text-vivid-red">*</span>
                            </label>
                            <select
                                value={make}
                                onChange={(e) => {
                                    setMake(e.target.value);
                                    setModel("");
                                }}
                                disabled={carListLoading}
                                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            >
                                <option value="">Make</option>
                                {availableMakes.map((m) => (
                                    <option key={m} value={m}>
                                        {m}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Model <span className="text-vivid-red">*</span>
                            </label>
                            <select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                disabled={carListLoading || !make}
                                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 disabled:bg-slate-50"
                            >
                                <option value="">Model</option>
                                {availableModels.map((md) => (
                                    <option key={md} value={md}>
                                        {md}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Mileage (mi)
                            </label>
                            <input
                                type="number"
                                min={0}
                                placeholder="52000"
                                value={mileage}
                                onChange={(e) => setMileage(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                        </div>
                    </div>
                </div>

                {/* Appointment Details */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-dark-purple">
                        Appointment Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Date Calendar */}
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-2">
                                Select a Date{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <div className="border border-slate-200 rounded-xl p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <button
                                        type="button"
                                        onClick={handlePrevMonth}
                                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                                    >
                                        &lt;
                                    </button>
                                    <span className="text-xs font-extrabold text-slate-900">
                                        {monthNames[calMonth]} {calYear}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleNextMonth}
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
                                        <div key={`empty-${i}`} />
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
                                            const isSelected =
                                                selectedDate === iso;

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
                                                            : isSelected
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
                        </div>

                        {/* Time Slots */}
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-2">
                                Select a Time{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <div className="grid grid-cols-2 gap-2">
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

                {/* Contact Information */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-dark-purple">
                        Contact Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Full Name{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Enter your name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Phone Number{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <input
                                type="tel"
                                required
                                placeholder="(___) ___-____"
                                value={phone}
                                onChange={(e) =>
                                    setPhone(formatPhoneNumber(e.target.value))
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Email Address{" "}
                                <span className="text-vivid-red">*</span>
                            </label>
                            <input
                                type="email"
                                required
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                        </div>
                    </div>
                </div>

                {/* Service Location */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-dark-purple">
                        Service Location
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setServiceLocation("At Our Shop")}
                            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                                serviceLocation === "At Our Shop"
                                    ? "border-vivid-red bg-red-50/40"
                                    : "border-slate-200 bg-white hover:border-slate-300"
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
                            onClick={() => setServiceLocation("Mobile Service")}
                            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                                serviceLocation === "Mobile Service"
                                    ? "border-vivid-red bg-red-50/40"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                        >
                            <div className="text-xs font-extrabold text-slate-900">
                                Mobile Service
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                                We come to you! (Limited services &amp; area)
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: Booking Summary */}
            <div className="lg:col-span-3">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
                    <div className="bg-dark-purple px-5 py-4 text-white">
                        <h3 className="text-base font-extrabold">
                            Booking Summary
                        </h3>
                        <p className="text-[11px] text-white/80 mt-0.5">
                            {selectedServices.length} Service
                            {selectedServices.length === 1 ? "" : "s"} Selected
                        </p>
                    </div>

                    <div className="p-5 space-y-4 text-xs">
                        {selectedServices.length === 0 ? (
                            <p className="text-slate-400 text-center py-4">
                                No services selected.
                            </p>
                        ) : (
                            <div className="space-y-2.5 max-h-52 overflow-y-auto">
                                {selectedServices.map((srv) => {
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
                                            className="flex items-center justify-between gap-2"
                                        >
                                            <span className="font-semibold text-slate-800">
                                                {srv.name}
                                            </span>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="font-bold text-slate-900">
                                                    ${p.toFixed(2)}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onToggleService(srv.id)
                                                    }
                                                    className="text-vivid-red hover:text-rose-700 cursor-pointer"
                                                    title="Remove"
                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-900">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>

                        {/* Coupon */}
                        <div className="space-y-2 pt-1">
                            <span className="font-bold text-dark-purple block">
                                Have a Coupon?
                            </span>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Enter coupon code"
                                    value={couponInput}
                                    onChange={(e) =>
                                        setCouponInput(
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase"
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

                        <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 flex items-center justify-between">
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

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-extrabold shadow-md shadow-vivid-red/20 transition disabled:opacity-50 cursor-pointer"
                        >
                            {isSubmitting
                                ? "Submitting..."
                                : "Review & Confirm →"}
                        </button>

                        <button
                            type="button"
                            onClick={onBackToServices}
                            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-dark-purple text-xs font-bold transition cursor-pointer"
                        >
                            &larr; Back to Services
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
