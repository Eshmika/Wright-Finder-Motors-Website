import React, { useEffect, useMemo, useRef, useState } from "react";
import { Head } from "@inertiajs/react";
import axios from "axios";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

interface CarListItem {
    rowNumber: number;
    carName: string;
    model: string;
    trim: string;
    fuelType: string;
    bodyType: string;
    yearsSold: string;
}

const FUEL_OPTIONS = ["Gasoline", "Diesel", "Hybrid", "Electric"];
const BODY_OPTIONS = [
    "Crossover",
    "Sedan",
    "Coupe/Convertible",
    "SUV",
    "Minivan/Van",
    "Sport",
    "Wagon",
    "Hatchback",
    "Pickup Truck",
    "Other",
];

function parseMulti(val: string): string[] {
    if (!val) return [];
    return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

interface MultiSelectDropdownProps {
    options: string[];
    selected: string[];
    onChange: (next: string[]) => void;
    placeholder: string;
}

function MultiSelectDropdown({
    options,
    selected,
    onChange,
    placeholder,
}: MultiSelectDropdownProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const toggle = (opt: string) => {
        if (selected.includes(opt)) {
            onChange(selected.filter((s) => s !== opt));
        } else {
            onChange([...selected, opt]);
        }
    };

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-left text-xs font-medium flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-purple/30"
            >
                <span
                    className={`truncate ${selected.length === 0 ? "text-slate-400" : "text-slate-800"}`}
                >
                    {selected.length > 0 ? selected.join(", ") : placeholder}
                </span>
                <svg
                    className="w-4 h-4 text-slate-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>
            {open && (
                <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto p-1.5 space-y-0.5">
                    {options.map((opt) => {
                        const checked = selected.includes(opt);
                        return (
                            <label
                                key={opt}
                                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-purple/5 cursor-pointer text-xs text-slate-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggle(opt)}
                                    className="rounded border-slate-300 text-dark-purple focus:ring-purple"
                                />
                                <span>{opt}</span>
                            </label>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function UpdateCarList() {
    const [items, setItems] = useState<CarListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Add form state
    const [carName, setCarName] = useState("");
    const [model, setModel] = useState("");
    const [trim, setTrim] = useState("");
    const [fuelTypes, setFuelTypes] = useState<string[]>([]);
    const [bodyTypes, setBodyTypes] = useState<string[]>([]);
    const [yearsSold, setYearsSold] = useState("");

    // Filter & pagination state
    const [searchQuery, setSearchQuery] = useState("");
    const [makeFilter, setMakeFilter] = useState("");
    const [fuelFilter, setFuelFilter] = useState("");
    const [bodyFilter, setBodyFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;

    // Inline edit state
    const [editingRow, setEditingRow] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<{
        carName: string;
        model: string;
        trim: string;
        fuelTypes: string[];
        bodyTypes: string[];
        yearsSold: string;
    }>({
        carName: "",
        model: "",
        trim: "",
        fuelTypes: [],
        bodyTypes: [],
        yearsSold: "",
    });
    const [savingEdit, setSavingEdit] = useState(false);

    // Delete modal state
    const [deleteTarget, setDeleteTarget] = useState<CarListItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const loadCarList = async () => {
        setLoading(true);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "get_car_list",
            });
            const raw = Array.isArray(res.data?.data) ? res.data.data : [];
            setItems(raw);
        } catch {
            setBanner({
                type: "error",
                text: "Failed to load Car List from Google Sheets.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCarList();
    }, []);

    const handleResetForm = () => {
        setCarName("");
        setModel("");
        setTrim("");
        setFuelTypes([]);
        setBodyTypes([]);
        setYearsSold("");
    };

    const handleAddSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (fuelTypes.length === 0 || bodyTypes.length === 0) {
            setBanner({
                type: "error",
                text: "Please select at least one Fuel Type and one Body Type.",
            });
            return;
        }
        setSaving(true);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "save_car_list_item",
                itemData: {
                    carName: carName.trim(),
                    model: model.trim(),
                    trim: trim.trim(),
                    fuelType: fuelTypes.join(", "),
                    bodyType: bodyTypes.join(", "),
                    yearsSold: yearsSold.trim(),
                },
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: `Added ${carName.trim()} ${model.trim()} to Car List.`,
                });
                handleResetForm();
                await loadCarList();
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to add vehicle.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error saving vehicle to Car List.",
            });
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (item: CarListItem) => {
        setEditingRow(item.rowNumber);
        setEditForm({
            carName: item.carName || "",
            model: item.model || "",
            trim: item.trim || "",
            fuelTypes: parseMulti(item.fuelType),
            bodyTypes: parseMulti(item.bodyType),
            yearsSold: item.yearsSold || "",
        });
    };

    const handleSaveEdit = async (rowNumber: number) => {
        setSavingEdit(true);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "update_car_list_item",
                rowNumber,
                itemData: {
                    carName: editForm.carName.trim(),
                    model: editForm.model.trim(),
                    trim: editForm.trim.trim(),
                    fuelType: editForm.fuelTypes.join(", "),
                    bodyType: editForm.bodyTypes.join(", "),
                    yearsSold: editForm.yearsSold.trim(),
                },
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: "Vehicle entry updated successfully.",
                });
                setEditingRow(null);
                await loadCarList();
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to update vehicle.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error updating vehicle entry.",
            });
        } finally {
            setSavingEdit(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setBanner(null);
        try {
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "delete_car_list_item",
                rowNumber: deleteTarget.rowNumber,
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: `Deleted ${deleteTarget.carName} ${deleteTarget.model}.`,
                });
                setDeleteTarget(null);
                await loadCarList();
            } else {
                setBanner({
                    type: "error",
                    text: res.data?.message || "Failed to delete vehicle.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error deleting vehicle entry.",
            });
        } finally {
            setDeleting(false);
        }
    };

    const uniqueMakes = useMemo(() => {
        const set = new Set<string>();
        items.forEach((i) => {
            if (i.carName) set.add(i.carName.trim());
        });
        return Array.from(set).sort();
    }, [items]);

    const uniqueModelsCount = useMemo(() => {
        const set = new Set<string>();
        items.forEach((i) => {
            if (i.model) set.add(`${i.carName}|${i.model}`.toLowerCase());
        });
        return set.size;
    }, [items]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        return items.filter((item) => {
            if (makeFilter && item.carName !== makeFilter) return false;
            if (
                fuelFilter &&
                !item.fuelType.toLowerCase().includes(fuelFilter.toLowerCase())
            )
                return false;
            if (
                bodyFilter &&
                !item.bodyType.toLowerCase().includes(bodyFilter.toLowerCase())
            )
                return false;
            if (!q) return true;
            return (
                (item.carName || "").toLowerCase().includes(q) ||
                (item.model || "").toLowerCase().includes(q) ||
                (item.trim || "").toLowerCase().includes(q) ||
                (item.yearsSold || "").toLowerCase().includes(q) ||
                (item.fuelType || "").toLowerCase().includes(q) ||
                (item.bodyType || "").toLowerCase().includes(q)
            );
        });
    }, [items, searchQuery, makeFilter, fuelFilter, bodyFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredItems.length / rowsPerPage),
    );
    const safePage = Math.min(currentPage, totalPages);
    const paginatedItems = filteredItems.slice(
        (safePage - 1) * rowsPerPage,
        safePage * rowsPerPage,
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Update Car List
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Log, track, filter, and inline-edit vehicle makes
                            and models in the master Car List Google Sheet.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={loadCarList}
                        className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm cursor-pointer"
                    >
                        Refresh Data
                    </button>
                </div>
            }
        >
            <Head title="Update Car List - Wright Finder Motors Admin" />

            <div className="space-y-5">

                {banner && (
                    <div
                        className={`px-4 py-3 rounded-xl text-xs font-bold border ${
                            banner.type === "success"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {/* Add Vehicle Form */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-visible">
                    <div className="px-6 py-4 bg-dark-purple text-white rounded-t-2xl flex items-center justify-between">
                        <h2 className="text-sm font-extrabold">
                            Add Vehicle to Reference List
                        </h2>
                        <span className="text-[11px] text-purple-200 font-medium">
                            Updates Makes &amp; Models dynamically
                        </span>
                    </div>
                    <form onSubmit={handleAddSubmit} className="p-6 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Car Name (Make) *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={carName}
                                    onChange={(e) => setCarName(e.target.value)}
                                    placeholder="E.g., Toyota, Honda, Ford"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-black placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Model *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    placeholder="E.g., Camry, Civic, Mustang"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-black placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Trim
                                </label>
                                <input
                                    type="text"
                                    value={trim}
                                    onChange={(e) => setTrim(e.target.value)}
                                    placeholder="E.g., Base / A-Spec / Type S"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-black placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Fuel Type *
                                </label>
                                <MultiSelectDropdown
                                    options={FUEL_OPTIONS}
                                    selected={fuelTypes}
                                    onChange={setFuelTypes}
                                    placeholder="Select Fuel Types..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Body Type *
                                </label>
                                <MultiSelectDropdown
                                    options={BODY_OPTIONS}
                                    selected={bodyTypes}
                                    onChange={setBodyTypes}
                                    placeholder="Select Body Types..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Years Sold *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={yearsSold}
                                    onChange={(e) =>
                                        setYearsSold(e.target.value)
                                    }
                                    placeholder="E.g., 2018-2024"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-black placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-purple/30"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handleResetForm}
                                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                            >
                                Clear
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-6 py-2.5 rounded-xl bg-vivid-red hover:bg-vivid-red/90 text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? "Saving..." : "Add Vehicle"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Car List Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            Master Car List ({filteredItems.length})
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-black">
                            <input
                                type="text"
                                placeholder="Search make, model, trim..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 w-48"
                            />
                            <select
                                value={makeFilter}
                                onChange={(e) => {
                                    setMakeFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            >
                                <option value="">All Makes</option>
                                {uniqueMakes.map((m) => (
                                    <option key={m} value={m}>
                                        {m}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={fuelFilter}
                                onChange={(e) => {
                                    setFuelFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            >
                                <option value="">All Fuel Types</option>
                                {FUEL_OPTIONS.map((f) => (
                                    <option key={f} value={f}>
                                        {f}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={bodyFilter}
                                onChange={(e) => {
                                    setBodyFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                            >
                                <option value="">All Body Types</option>
                                {BODY_OPTIONS.map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                            {(searchQuery ||
                                makeFilter ||
                                fuelFilter ||
                                bodyFilter) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setMakeFilter("");
                                        setFuelFilter("");
                                        setBodyFilter("");
                                        setCurrentPage(1);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-dark-purple text-white text-[11px] uppercase">
                                    <th className="py-3 px-4">Make</th>
                                    <th className="py-3 px-4">Model</th>
                                    <th className="py-3 px-4">Trim</th>
                                    <th className="py-3 px-4">Fuel Type</th>
                                    <th className="py-3 px-4">Body Type</th>
                                    <th className="py-3 px-4">Years Sold</th>
                                    <th className="py-3 px-4 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            Loading Car List...
                                        </td>
                                    </tr>
                                ) : paginatedItems.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No vehicles found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedItems.map((item) => {
                                        const isEditing =
                                            editingRow === item.rowNumber;
                                        return (
                                            <tr
                                                key={item.rowNumber}
                                                className={
                                                    isEditing
                                                        ? "bg-purple/5"
                                                        : "hover:bg-slate-50"
                                                }
                                            >
                                                <td className="py-3 px-4 font-bold text-slate-900">
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            value={
                                                                editForm.carName
                                                            }
                                                            onChange={(e) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    carName:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                            className="w-full px-2 py-1.5 rounded-lg border border-purple/40 text-xs"
                                                        />
                                                    ) : (
                                                        item.carName
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-slate-800">
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            value={
                                                                editForm.model
                                                            }
                                                            onChange={(e) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    model: e
                                                                        .target
                                                                        .value,
                                                                })
                                                            }
                                                            className="w-full px-2 py-1.5 rounded-lg border border-purple/40 text-xs"
                                                        />
                                                    ) : (
                                                        item.model
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600">
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            value={
                                                                editForm.trim
                                                            }
                                                            onChange={(e) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    trim: e
                                                                        .target
                                                                        .value,
                                                                })
                                                            }
                                                            className="w-full px-2 py-1.5 rounded-lg border border-purple/40 text-xs"
                                                        />
                                                    ) : (
                                                        item.trim || "—"
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-slate-700 min-w-[160px]">
                                                    {isEditing ? (
                                                        <MultiSelectDropdown
                                                            options={
                                                                FUEL_OPTIONS
                                                            }
                                                            selected={
                                                                editForm.fuelTypes
                                                            }
                                                            onChange={(next) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    fuelTypes:
                                                                        next,
                                                                })
                                                            }
                                                            placeholder="Fuel Types..."
                                                        />
                                                    ) : (
                                                        item.fuelType || "—"
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-slate-700 min-w-[170px]">
                                                    {isEditing ? (
                                                        <MultiSelectDropdown
                                                            options={
                                                                BODY_OPTIONS
                                                            }
                                                            selected={
                                                                editForm.bodyTypes
                                                            }
                                                            onChange={(next) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    bodyTypes:
                                                                        next,
                                                                })
                                                            }
                                                            placeholder="Body Types..."
                                                        />
                                                    ) : (
                                                        item.bodyType || "—"
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-slate-600">
                                                    {isEditing ? (
                                                        <input
                                                            type="text"
                                                            value={
                                                                editForm.yearsSold
                                                            }
                                                            onChange={(e) =>
                                                                setEditForm({
                                                                    ...editForm,
                                                                    yearsSold:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                            className="w-full px-2 py-1.5 rounded-lg border border-purple/40 text-xs"
                                                        />
                                                    ) : (
                                                        item.yearsSold || "—"
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center whitespace-nowrap">
                                                    {isEditing ? (
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    savingEdit
                                                                }
                                                                onClick={() =>
                                                                    handleSaveEdit(
                                                                        item.rowNumber,
                                                                    )
                                                                }
                                                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                                            >
                                                                {savingEdit
                                                                    ? "..."
                                                                    : "Save"}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setEditingRow(
                                                                        null,
                                                                    )
                                                                }
                                                                className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-[11px] hover:bg-slate-300 cursor-pointer"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    startEdit(
                                                                        item,
                                                                    )
                                                                }
                                                                className="px-2.5 py-1 rounded-lg bg-purple/10 text-dark-purple font-bold text-[11px] hover:bg-purple/20 cursor-pointer"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setDeleteTarget(
                                                                        item,
                                                                    )
                                                                }
                                                                className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold text-[11px] hover:bg-rose-100 cursor-pointer"
                                                            >
                                                                Delete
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

                    {/* Pagination */}
                    {filteredItems.length > 0 && (
                        <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                            <div>
                                Showing{" "}
                                <span className="font-bold text-slate-900">
                                    {(safePage - 1) * rowsPerPage + 1}
                                </span>{" "}
                                to{" "}
                                <span className="font-bold text-slate-900">
                                    {Math.min(
                                        safePage * rowsPerPage,
                                        filteredItems.length,
                                    )}
                                </span>{" "}
                                of{" "}
                                <span className="font-bold text-slate-900">
                                    {filteredItems.length}
                                </span>{" "}
                                entries
                            </div>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage === 1}
                                    onClick={() => setCurrentPage(safePage - 1)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold cursor-pointer"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1.5 rounded-lg bg-dark-purple text-white font-bold">
                                    {safePage} / {totalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={safePage === totalPages}
                                    onClick={() => setCurrentPage(safePage + 1)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                        <h3 className="text-lg font-extrabold text-slate-900">
                            Delete Car List Entry?
                        </h3>
                        <p className="text-sm text-slate-600">
                            Are you sure you want to delete{" "}
                            <span className="font-bold text-slate-900">
                                {deleteTarget.carName} {deleteTarget.model}
                            </span>{" "}
                            from the master Car List?
                        </p>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
