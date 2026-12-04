import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import { parseCsv } from "@/Services/vehicleService";
import {
    ServiceCategory,
    RepairService,
    fetchAllCategories,
    fetchAllServices,
    fetchAllEstimates,
    expandYearsSold,
} from "@/Services/repairService";

interface BuildEstimateItem {
    rowId: string;
    serviceId: string;
    name: string;
    category: string;
    price: number;
    qty: number;
}

const CAR_LIST_CSV_URL =
    "https://docs.google.com/spreadsheets/d/16dhtw1POBIeifrAEk0ZqmH3jV8s20quo9Si3GfebifE/export?format=csv&gid=1307580665";

interface CarListRow {
    carName: string;
    model: string;
    yearsSold: string;
}

function formatPhoneNumber(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    if (!digits) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

const SERVICE_LOCATIONS = ["WFM Shop", "Mobile Service"];

export default function Create() {
    const [categories, setCategories] = useState<ServiceCategory[]>([]);
    const [services, setServices] = useState<RepairService[]>([]);
    const [carList, setCarList] = useState<CarListRow[]>([]);
    const [carListLoading, setCarListLoading] = useState(true);
    const [existingCount, setExistingCount] = useState(0);

    // Form state
    const [estimateYear, setEstimateYear] = useState("");
    const [estimateMake, setEstimateMake] = useState("");
    const [estimateModel, setEstimateModel] = useState("");
    const [estimateMileage, setEstimateMileage] = useState("");
    const [items, setItems] = useState<BuildEstimateItem[]>([]);
    const [note, setNote] = useState("");
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [editingRowId, setEditingRowId] = useState<string | null>(null);
    const [modalCategoryFilter, setModalCategoryFilter] = useState("all");
    const [modalSearch, setModalSearch] = useState("");
    const [customServiceName, setCustomServiceName] = useState("");
    const [customServicePrice, setCustomServicePrice] = useState("");
    const [savingCustomService, setSavingCustomService] = useState(false);
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [tempNote, setTempNote] = useState("");
    const [estimateDetails, setEstimateDetails] = useState("");
    const [estimateLocation, setEstimateLocation] = useState(
        SERVICE_LOCATIONS[0],
    );
    const [estimateName, setEstimateName] = useState("");
    const [estimateEmail, setEstimateEmail] = useState("");
    const [estimatePhone, setEstimatePhone] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        const loadInitialData = async () => {
            try {
                setCarListLoading(true);
                const [catList, srvList, estList, carRes] = await Promise.all([
                    fetchAllCategories(),
                    fetchAllServices(),
                    fetchAllEstimates(),
                    fetch(CAR_LIST_CSV_URL),
                ]);

                if (isMounted) {
                    setCategories(catList);
                    setServices(srvList);
                    setExistingCount(estList.length);
                }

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
                        if (isMounted) setCarList(rows);
                    }
                }
            } catch (err) {
                console.error("Failed to load initial data:", err);
            } finally {
                if (isMounted) setCarListLoading(false);
            }
        };

        loadInitialData();
        return () => {
            isMounted = false;
        };
    }, []);

    const activeServices = useMemo(() => {
        return services.filter((s) => {
            const st = (s.status || "Active").toLowerCase();
            return st === "active" || st === "built estimate";
        });
    }, [services]);

    const handleAddCustomService = async () => {
        if (!customServiceName.trim() || !customServicePrice) return;
        setSavingCustomService(true);
        const newId = `SRV-${Math.floor(1000 + Math.random() * 9000)}`;
        const priceNum = parseFloat(customServicePrice) || 0;
        try {
            await axios.post(route("admin.services.store"), {
                id: newId,
                name: customServiceName.trim(),
                category: "Custom Services",
                price: priceNum,
                laborTime: "N/A",
                description: "",
                includes: [],
                status: "Built Estimate",
            });
            const newSrv: RepairService = {
                id: newId,
                name: customServiceName.trim(),
                category: "Custom Services",
                price: priceNum,
                laborTime: "N/A",
                includes: [],
                status: "Built Estimate",
            };
            setServices((prev) => [newSrv, ...prev]);
            handleSelectService(newSrv);
            setCustomServiceName("");
            setCustomServicePrice("");
        } finally {
            setSavingCustomService(false);
        }
    };

    const filteredModalServices = useMemo(() => {
        return activeServices.filter((s) => {
            if (
                modalCategoryFilter !== "all" &&
                s.category.toLowerCase() !== modalCategoryFilter.toLowerCase()
            ) {
                return false;
            }
            if (modalSearch.trim()) {
                const q = modalSearch.toLowerCase();
                if (
                    !s.name.toLowerCase().includes(q) &&
                    !s.category.toLowerCase().includes(q)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [activeServices, modalCategoryFilter, modalSearch]);

    const estimatedTotal = useMemo(() => {
        return items.reduce((sum, item) => sum + item.price * item.qty, 0);
    }, [items]);

    const handleSelectService = (srv: RepairService) => {
        const parsedPrice =
            typeof srv.price === "number"
                ? srv.price
                : parseFloat(String(srv.price).replace(/[^0-9.]/g, "")) || 0;

        if (editingRowId) {
            setItems((prev) =>
                prev.map((row) =>
                    row.rowId === editingRowId
                        ? {
                              ...row,
                              serviceId: srv.id,
                              name: srv.name,
                              category: srv.category,
                              price: parsedPrice,
                          }
                        : row,
                ),
            );
            setEditingRowId(null);
        } else {
            setItems((prev) => [
                ...prev,
                {
                    rowId: `${srv.id}-${Date.now()}-${Math.random()}`,
                    serviceId: srv.id,
                    name: srv.name,
                    category: srv.category,
                    price: parsedPrice,
                    qty: 1,
                },
            ]);
        }
        setShowServiceModal(false);
    };

    const handleUpdatePrice = (rowId: string, val: string) => {
        const num = parseFloat(val);
        setItems((prev) =>
            prev.map((row) =>
                row.rowId === rowId
                    ? { ...row, price: isNaN(num) ? 0 : num }
                    : row,
            ),
        );
    };

    const handleUpdateQty = (rowId: string, qty: number) => {
        setItems((prev) =>
            prev.map((row) => (row.rowId === rowId ? { ...row, qty } : row)),
        );
    };

    const handleDeleteRow = (rowId: string) => {
        setItems((prev) => prev.filter((row) => row.rowId !== rowId));
    };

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
            if (!estimateMake || r.carName === estimateMake) {
                if (r.model) set.add(r.model);
            }
        });
        return Array.from(set).sort();
    }, [carList, estimateMake]);

    const availableYears = useMemo(() => {
        const set = new Set<string>();
        carList.forEach((r) => {
            if (estimateMake && r.carName !== estimateMake) return;
            if (estimateModel && r.model !== estimateModel) return;
            expandYearsSold(r.yearsSold).forEach((y) => set.add(y));
        });
        return Array.from(set).sort((a, b) => Number(b) - Number(a));
    }, [carList, estimateMake, estimateModel]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!estimateYear || !estimateMake || !estimateModel) {
            setFormError(
                "Please select Year, Make, and Model for the vehicle.",
            );
            return;
        }

        if (items.length === 0) {
            setFormError("Please add at least one service to Build Estimate.");
            return;
        }

        if (
            !estimateName.trim() ||
            !estimateEmail.trim() ||
            !estimatePhone.trim()
        ) {
            setFormError(
                "Please fill in Full Name, Email Address, and Phone Number.",
            );
            return;
        }

        setIsSubmitting(true);
        const estimateRequestId = `EST-${Math.floor(1000 + Math.random() * 9000)}`;

        try {
            const res = await axios.post(route("repair.estimate.store"), {
                estimateRequestId,
                year: estimateYear,
                make: estimateMake,
                model: estimateModel,
                mileage: estimateMileage,
                servicesNeeded: items.map((i) => i.name).join(", "),
                additionalDetails: estimateDetails,
                serviceLocation: estimateLocation,
                fullName: estimateName,
                email: estimateEmail,
                phone: estimatePhone,
                status: "New",
            });

            if (res.data?.success) {
                await axios.post(
                    route("admin.estimates.saveBuild", estimateRequestId),
                    {
                        items,
                        estimatedTotal: Number(estimatedTotal.toFixed(2)),
                        note,
                    },
                );
                router.visit(route("admin.estimates.index"));
            } else {
                setFormError(
                    res.data?.message || "Failed to create estimate request.",
                );
            }
        } catch (err: any) {
            setFormError(
                err?.response?.data?.message ||
                    "An error occurred while creating the estimate request.",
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
                            <span>New Estimate Request</span>
                            <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                                Google Sheet Sync
                            </span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Create a new customer repair estimate request and
                            sync to the &ldquo;Estimate&rdquo; tab.
                        </p>
                    </div>

                    <div className="flex items-center space-x-3">
                        <Link
                            href={route("admin.estimates.index")}
                            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition shadow-sm bg-white hover:bg-slate-50 border-gray-200 text-slate-700"
                        >
                            <span>&larr; Back to Estimate Requests</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="New Estimate Request - Wright Finder Motors Admin" />

            <div className="mx-auto space-y-5">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* 1. VEHICLE INFORMATION */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 flex items-center gap-3 text-white">
                            <span className="w-6 h-6 rounded-full bg-white text-dark-purple text-xs font-extrabold flex items-center justify-center shrink-0">
                                1
                            </span>
                            <h3 className="text-sm sm:text-base font-bold">
                                Vehicle Information
                            </h3>
                        </div>
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Year{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={estimateYear}
                                    onChange={(e) =>
                                        setEstimateYear(e.target.value)
                                    }
                                    disabled={carListLoading}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                >
                                    <option
                                        value=""
                                        className="text-slate-800 bg-white"
                                    >
                                        {carListLoading
                                            ? "Loading..."
                                            : "Select Year"}
                                    </option>
                                    {availableYears.map((yr) => (
                                        <option
                                            key={yr}
                                            value={yr}
                                            className="text-slate-800 bg-white"
                                        >
                                            {yr}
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
                                    value={estimateMake}
                                    onChange={(e) => {
                                        setEstimateMake(e.target.value);
                                        setEstimateModel("");
                                    }}
                                    disabled={carListLoading}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                >
                                    <option
                                        value=""
                                        className="text-slate-800 bg-white"
                                    >
                                        {carListLoading
                                            ? "Loading..."
                                            : "Select Make"}
                                    </option>
                                    {availableMakes.map((mk) => (
                                        <option
                                            key={mk}
                                            value={mk}
                                            className="text-slate-800 bg-white"
                                        >
                                            {mk}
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
                                    value={estimateModel}
                                    onChange={(e) =>
                                        setEstimateModel(e.target.value)
                                    }
                                    disabled={carListLoading || !estimateMake}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple disabled:bg-slate-50 disabled:text-slate-400"
                                >
                                    <option
                                        value=""
                                        className="text-slate-800 bg-white"
                                    >
                                        Select Model
                                    </option>
                                    {availableModels.map((md) => (
                                        <option
                                            key={md}
                                            value={md}
                                            className="text-slate-800 bg-white"
                                        >
                                            {md}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Mileage (Optional)
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="e.g., 52,000 miles"
                                    value={estimateMileage}
                                    onChange={(e) =>
                                        setEstimateMileage(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 2. BUILD ESTIMATE */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 flex items-center justify-between text-white">
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-white text-dark-purple text-xs font-extrabold flex items-center justify-center shrink-0">
                                    2
                                </span>
                                <h3 className="text-sm sm:text-base font-bold">
                                    Build Estimate{" "}
                                    <span className="text-vivid-red">*</span>
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingRowId(null);
                                    setShowServiceModal(true);
                                }}
                                className="px-3.5 py-1.5 rounded-xl bg-white text-dark-purple hover:bg-slate-100 text-xs font-bold transition cursor-pointer"
                            >
                                + Add Service
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full text-left border-collapse min-w-[600px]">
                                    <thead>
                                        <tr className="bg-dark-purple text-white text-[11px] font-bold uppercase tracking-wider">
                                            <th className="py-3 px-4">
                                                Service
                                            </th>
                                            <th className="py-3 px-3 w-32">
                                                Price
                                            </th>
                                            <th className="py-3 px-3 w-24">
                                                Qty
                                            </th>
                                            <th className="py-3 px-3 w-28">
                                                Total
                                            </th>
                                            <th className="py-3 px-4 text-center w-28">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="py-8 text-center text-slate-400"
                                                >
                                                    No services added yet. Click
                                                    &ldquo;+ Add Service&rdquo;
                                                    to build the estimate.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((row) => (
                                                <tr
                                                    key={row.rowId}
                                                    className="hover:bg-slate-50/70"
                                                >
                                                    <td className="py-3 px-4 font-semibold text-slate-900">
                                                        {row.name}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <div className="relative">
                                                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                                                                $
                                                            </span>
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                min="0"
                                                                value={
                                                                    row.price
                                                                }
                                                                onChange={(e) =>
                                                                    handleUpdatePrice(
                                                                        row.rowId,
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                className="w-full pl-6 pr-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800"
                                                            />
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <select
                                                            value={row.qty}
                                                            onChange={(e) =>
                                                                handleUpdateQty(
                                                                    row.rowId,
                                                                    Number(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                                )
                                                            }
                                                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 bg-white"
                                                        >
                                                            {[
                                                                1, 2, 3, 4, 5,
                                                                6, 7, 8, 9, 10,
                                                            ].map((n) => (
                                                                <option
                                                                    key={n}
                                                                    value={n}
                                                                >
                                                                    {n}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="py-3 px-3 font-bold text-slate-900">
                                                        $
                                                        {(
                                                            row.price * row.qty
                                                        ).toFixed(2)}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingRowId(
                                                                        row.rowId,
                                                                    );
                                                                    setShowServiceModal(
                                                                        true,
                                                                    );
                                                                }}
                                                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple hover:text-white text-slate-600 transition cursor-pointer"
                                                                title="Change Service"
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
                                                                    handleDeleteRow(
                                                                        row.rowId,
                                                                    )
                                                                }
                                                                className="p-1.5 rounded-lg bg-red-50 hover:bg-vivid-red hover:text-white text-vivid-red transition cursor-pointer"
                                                                title="Delete Service"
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
                                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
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

                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-1">
                                <div className="space-y-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTempNote(note);
                                            setShowNoteModal(true);
                                        }}
                                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                                    >
                                        + Add Note (Optional)
                                    </button>
                                    {note && (
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-md">
                                            <span className="font-bold text-slate-900 block mb-0.5">
                                                Note:
                                            </span>
                                            {note}
                                        </div>
                                    )}
                                </div>
                                <div className="px-5 py-3 rounded-xl bg-purple/10 border border-purple/20 flex items-center gap-4 self-end sm:self-auto">
                                    <span className="text-xs font-bold text-slate-700">
                                        Estimated Total:
                                    </span>
                                    <span className="text-lg font-extrabold text-dark-purple">
                                        ${estimatedTotal.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. ADDITIONAL DETAILS & SERVICE LOCATION */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 flex items-center gap-3 text-white">
                            <span className="w-6 h-6 rounded-full bg-white text-dark-purple text-xs font-extrabold flex items-center justify-center shrink-0">
                                3
                            </span>
                            <h3 className="text-sm sm:text-base font-bold">
                                Additional Details &amp; Location
                            </h3>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Additional Details (Optional)
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="Describe symptoms, noises, or specific requests..."
                                    value={estimateDetails}
                                    onChange={(e) =>
                                        setEstimateDetails(e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                    Service Location{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <select
                                    value={estimateLocation}
                                    onChange={(e) =>
                                        setEstimateLocation(e.target.value)
                                    }
                                    className="w-full max-w-md px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                >
                                    {SERVICE_LOCATIONS.map((loc) => (
                                        <option
                                            key={loc}
                                            value={loc}
                                            className="text-slate-800 bg-white"
                                        >
                                            {loc}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* 4. CUSTOMER INFORMATION */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-dark-purple px-5 py-3 flex items-center gap-3 text-white">
                            <span className="w-6 h-6 rounded-full bg-white text-dark-purple text-xs font-extrabold flex items-center justify-center shrink-0">
                                4
                            </span>
                            <h3 className="text-sm sm:text-base font-bold">
                                Customer Information
                            </h3>
                        </div>
                        <div className="p-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                        Full Name{" "}
                                        <span className="text-vivid-red">
                                            *
                                        </span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter full name"
                                        value={estimateName}
                                        onChange={(e) =>
                                            setEstimateName(e.target.value)
                                        }
                                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                        Email Address{" "}
                                        <span className="text-vivid-red">
                                            *
                                        </span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter email address"
                                        value={estimateEmail}
                                        onChange={(e) =>
                                            setEstimateEmail(e.target.value)
                                        }
                                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                        Phone Number{" "}
                                        <span className="text-vivid-red">
                                            *
                                        </span>
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="(___) ___-____"
                                        value={estimatePhone}
                                        onChange={(e) =>
                                            setEstimatePhone(
                                                formatPhoneNumber(
                                                    e.target.value,
                                                ),
                                            )
                                        }
                                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-dark-purple/20 focus:border-dark-purple"
                                    />
                                </div>
                            </div>

                            {formError && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-vivid-red">
                                    {formError}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <Link
                                    href={route("admin.estimates.index")}
                                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-dark-purple hover:bg-purple text-white shadow-md shadow-dark-purple/20 transition disabled:opacity-50 cursor-pointer"
                                >
                                    {isSubmitting
                                        ? "Submitting..."
                                        : "Submit Estimate Request"}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {showServiceModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <h3 className="text-sm font-bold">
                                {editingRowId
                                    ? "Change Service"
                                    : "Select Service to Add"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowServiceModal(false);
                                    setEditingRowId(null);
                                }}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-4 border-b border-slate-100 space-y-3">
                            <div className="p-3 rounded-xl bg-purple/5 border border-purple/20 space-y-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple block">
                                    + Add Custom Service (Custom Services)
                                </span>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        type="text"
                                        value={customServiceName}
                                        onChange={(e) =>
                                            setCustomServiceName(e.target.value)
                                        }
                                        placeholder="Service Name"
                                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                                    />
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={customServicePrice}
                                        onChange={(e) =>
                                            setCustomServicePrice(
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Price ($)"
                                        className="w-full sm:w-28 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                                    />
                                    <button
                                        type="button"
                                        disabled={
                                            savingCustomService ||
                                            !customServiceName.trim() ||
                                            !customServicePrice
                                        }
                                        onClick={handleAddCustomService}
                                        className="px-4 py-1.5 rounded-lg bg-dark-purple hover:bg-purple text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                                    >
                                        {savingCustomService
                                            ? "Adding..."
                                            : "Add & Select"}
                                    </button>
                                </div>
                            </div>
                            <input
                                type="text"
                                value={modalSearch}
                                onChange={(e) => setModalSearch(e.target.value)}
                                placeholder="Search services by name or category..."
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setModalCategoryFilter("all")
                                    }
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        modalCategoryFilter === "all"
                                            ? "bg-dark-purple text-white"
                                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                    }`}
                                >
                                    All Categories
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setModalCategoryFilter(cat.name)
                                        }
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            modalCategoryFilter.toLowerCase() ===
                                            cat.name.toLowerCase()
                                                ? "bg-dark-purple text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                                {!categories.some(
                                    (c) =>
                                        c.name.toLowerCase() ===
                                        "custom services",
                                ) && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setModalCategoryFilter(
                                                "Custom Services",
                                            )
                                        }
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            modalCategoryFilter.toLowerCase() ===
                                            "custom services"
                                                ? "bg-dark-purple text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        Custom Services
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {filteredModalServices.map((srv) => (
                                <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() => handleSelectService(srv)}
                                    className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-dark-purple hover:bg-purple/5 transition flex items-center justify-between gap-3 cursor-pointer"
                                >
                                    <div>
                                        <div className="text-xs font-bold text-slate-900">
                                            {srv.name}
                                        </div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">
                                            {srv.category}
                                            {srv.laborTime
                                                ? ` • ${srv.laborTime}`
                                                : ""}
                                        </div>
                                    </div>
                                    <span className="text-xs font-extrabold text-dark-purple shrink-0">
                                        ${Number(srv.price || 0).toFixed(2)}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {showNoteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
                        <div className="bg-dark-purple px-5 py-4 flex items-center justify-between text-white">
                            <h3 className="text-sm font-bold">
                                Add Estimate Note
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowNoteModal(false)}
                                className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-5 space-y-4">
                            <textarea
                                rows={4}
                                value={tempNote}
                                onChange={(e) => setTempNote(e.target.value)}
                                placeholder="Type any notes for this estimate..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowNoteModal(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setNote(tempNote);
                                        setShowNoteModal(false);
                                    }}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-dark-purple text-white cursor-pointer"
                                >
                                    Save Note
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
