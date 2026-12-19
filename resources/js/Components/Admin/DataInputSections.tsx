import React, { useEffect, useState } from "react";
import { DetailedVehicle, fetchAllVehicles } from "@/Services/vehicleService";

export interface DataInputFields {
    sourceType: string;
    papePrice: string;
    iaaiPriceBeforeFees: string;
    iaaiTotalPrice: string;
    sellerName: string;
    acquisitionDate: string;
    purchasePrice: string;
    privateNotes: string;
    tradeCarName: string;
    tradeValue: string;
    tradeUseAsDownPayment: boolean;
    tradeIn: string;
    tradeComment: string;
    dispatcherName: string;
    dispatcherPhone: string;
    dispatcherPrice: string;
    clientName: string;
    clientPhone: string;
    clientEmail: string;
    transportFees: string;
    pickupLocation: string;
    driverName: string;
    driverPhone: string;
    driverCompany: string;
    driverInformation: string;
}

export const INITIAL_DATA_INPUT_FIELDS: DataInputFields = {
    sourceType: "IAAI",
    papePrice: "",
    iaaiPriceBeforeFees: "",
    iaaiTotalPrice: "",
    sellerName: "",
    acquisitionDate: "",
    purchasePrice: "",
    privateNotes: "",
    tradeCarName: "",
    tradeValue: "",
    tradeUseAsDownPayment: false,
    tradeIn: "",
    tradeComment: "",
    dispatcherName: "",
    dispatcherPhone: "",
    dispatcherPrice: "",
    clientName: "",
    clientPhone: "",
    clientEmail: "",
    transportFees: "",
    pickupLocation: "",
    driverName: "",
    driverPhone: "",
    driverCompany: "",
    driverInformation: "",
};

export function formatUsPhone(raw: string): string {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    if (digits.length === 0) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

interface DataInputSectionsProps {
    values: DataInputFields;
    onChange: (updates: Partial<DataInputFields>) => void;
}

const inputCls =
    "w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-vivid-red transition font-medium shadow-sm";
const labelCls =
    "block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2";

export default function DataInputSections({
    values,
    onChange,
}: DataInputSectionsProps) {
    const [availableVehicles, setAvailableVehicles] = useState<
        DetailedVehicle[]
    >([]);

    useEffect(() => {
        if (values.sourceType === "Trade" && availableVehicles.length === 0) {
            fetchAllVehicles()
                .then((list) => setAvailableVehicles(list))
                .catch(() => {});
        }
    }, [values.sourceType, availableVehicles.length]);

    return (
        <>
            {/* Pricing & Purchase Information */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg">
                        $
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-dark-purple">
                            Pricing &amp; Purchase Information
                        </h3>
                        <p className="text-xs text-slate-500">
                            Source type, auction/purchase pricing, and trade-in
                            details
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                    <div>
                        <label className={labelCls}>
                            Source Type{" "}
                            <span className="text-vivid-red">*</span>
                        </label>
                        <select
                            value={values.sourceType}
                            onChange={(e) =>
                                onChange({ sourceType: e.target.value })
                            }
                            required
                            className={inputCls}
                        >
                            <option value="IAAI">IAAI</option>
                            <option value="Private/Partner">
                                Private/Partner
                            </option>
                        </select>
                    </div>

                    <div>
                        <label className={labelCls}>PAPE PRICE</label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={values.papePrice}
                            onChange={(e) =>
                                onChange({ papePrice: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                </div>

                {/* IAAI Fields */}
                {values.sourceType === "IAAI" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                        <div>
                            <label className={labelCls}>
                                IAAI Price Before Fees / Tax
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={values.iaaiPriceBeforeFees}
                                onChange={(e) =>
                                    onChange({
                                        iaaiPriceBeforeFees: e.target.value,
                                    })
                                }
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                IAAI TOTAL PRICE W/ FEES
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={values.iaaiTotalPrice}
                                onChange={(e) =>
                                    onChange({ iaaiTotalPrice: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                    </div>
                )}

                {/* Private/Partner Fields */}
                {values.sourceType === "Private/Partner" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-gray-100">
                        <div>
                            <label className={labelCls}>Seller Name</label>
                            <input
                                type="text"
                                placeholder="e.g. John Doe, Partner Co."
                                value={values.sellerName}
                                onChange={(e) =>
                                    onChange({ sellerName: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Acquisition Date</label>
                            <input
                                type="date"
                                value={values.acquisitionDate}
                                onChange={(e) =>
                                    onChange({
                                        acquisitionDate: e.target.value,
                                    })
                                }
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>
                                Purchase Price ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={values.purchasePrice}
                                onChange={(e) =>
                                    onChange({ purchasePrice: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                        <div className="md:col-span-3">
                            <label className={labelCls}>Notes</label>
                            <textarea
                                rows={2}
                                placeholder="Private purchase details or agreements..."
                                value={values.privateNotes}
                                onChange={(e) =>
                                    onChange({ privateNotes: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                    </div>
                )}

                {/* Trade Fields */}
                {values.sourceType === "Trade" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-gray-100">
                        <div>
                            <label className={labelCls}>
                                Car Name (Purchased Vehicle)
                            </label>
                            <select
                                value={values.tradeCarName}
                                onChange={(e) =>
                                    onChange({ tradeCarName: e.target.value })
                                }
                                className={inputCls}
                            >
                                <option value="">
                                    Select Available Vehicle...
                                </option>
                                {availableVehicles.map((v) => (
                                    <option
                                        key={v.id}
                                        value={`${v.id} - ${v.title}`}
                                    >
                                        {v.id} — {v.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>Trade Value ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={values.tradeValue}
                                onChange={(e) =>
                                    onChange({ tradeValue: e.target.value })
                                }
                                className={inputCls}
                            />
                            <label className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={values.tradeUseAsDownPayment}
                                    onChange={(e) =>
                                        onChange({
                                            tradeUseAsDownPayment:
                                                e.target.checked,
                                        })
                                    }
                                    className="rounded border-gray-300 text-vivid-red focus:ring-vivid-red"
                                />
                                Use as Down Payment
                            </label>
                        </div>
                        <div>
                            <label className={labelCls}>
                                Traded Car Description
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. 2015 Honda Civic (Trade-In)"
                                value={values.tradeIn}
                                onChange={(e) =>
                                    onChange({ tradeIn: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                        <div className="md:col-span-3">
                            <label className={labelCls}>Comment / Notes</label>
                            <textarea
                                rows={2}
                                placeholder="Add trade details here..."
                                value={values.tradeComment}
                                onChange={(e) =>
                                    onChange({ tradeComment: e.target.value })
                                }
                                className={inputCls}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Dispatcher Information */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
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
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-dark-purple">
                            Dispatcher Information
                        </h3>
                        <p className="text-xs text-slate-500">
                            Dispatcher contact and dispatch fee details
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                        <label className={labelCls}>Dispatcher Name</label>
                        <input
                            type="text"
                            value={values.dispatcherName}
                            onChange={(e) =>
                                onChange({ dispatcherName: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Dispatcher Phone</label>
                        <input
                            type="tel"
                            maxLength={14}
                            placeholder="(123) 456-7890"
                            value={values.dispatcherPhone}
                            onChange={(e) =>
                                onChange({
                                    dispatcherPhone: formatUsPhone(
                                        e.target.value,
                                    ),
                                })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Dispatcher Price</label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={values.dispatcherPrice}
                            onChange={(e) =>
                                onChange({ dispatcherPrice: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                </div>
            </div>

            {/* Client Information */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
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
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-dark-purple">
                            Client Information
                        </h3>
                        <p className="text-xs text-slate-500">
                            Buyer or client contact details
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                        <label className={labelCls}>CLIENT NAME</label>
                        <input
                            type="text"
                            value={values.clientName}
                            onChange={(e) =>
                                onChange({ clientName: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Client Phone</label>
                        <input
                            type="tel"
                            maxLength={14}
                            placeholder="(123) 456-7890"
                            value={values.clientPhone}
                            onChange={(e) =>
                                onChange({
                                    clientPhone: formatUsPhone(e.target.value),
                                })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Client Email</label>
                        <input
                            type="email"
                            value={values.clientEmail}
                            onChange={(e) =>
                                onChange({ clientEmail: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                </div>
            </div>

            {/* Transportation Information */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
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
                                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-dark-purple">
                            Transportation Information
                        </h3>
                        <p className="text-xs text-slate-500">
                            Transport fees, pickup location, and driver details
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                        <label className={labelCls}>TRANSPORT FEES</label>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={values.transportFees}
                            onChange={(e) =>
                                onChange({ transportFees: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>CAR PICKUP LOCATION</label>
                        <input
                            type="text"
                            value={values.pickupLocation}
                            onChange={(e) =>
                                onChange({ pickupLocation: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>DRIVER NAME</label>
                        <input
                            type="text"
                            value={values.driverName}
                            onChange={(e) =>
                                onChange({ driverName: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Driver Phone</label>
                        <input
                            type="tel"
                            maxLength={14}
                            placeholder="(123) 456-7890"
                            value={values.driverPhone}
                            onChange={(e) =>
                                onChange({
                                    driverPhone: formatUsPhone(e.target.value),
                                })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div>
                        <label className={labelCls}>Driver Company</label>
                        <input
                            type="text"
                            value={values.driverCompany}
                            onChange={(e) =>
                                onChange({ driverCompany: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                    <div className="md:col-span-3">
                        <label className={labelCls}>Driver Information</label>
                        <textarea
                            rows={3}
                            placeholder="Enter any additional driver details here..."
                            value={values.driverInformation}
                            onChange={(e) =>
                                onChange({ driverInformation: e.target.value })
                            }
                            className={inputCls}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
