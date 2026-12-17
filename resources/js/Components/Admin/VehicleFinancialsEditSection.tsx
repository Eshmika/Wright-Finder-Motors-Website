import React, { useEffect } from "react";
import {
    FINANCIAL_COLORS_MAP,
    formatMoney,
    parseMoney,
} from "@/Components/Admin/VehicleFinancialsSection";

export interface FinancialsEditValues {
    sourceType: string;
    financingStatus: string;
    price: string;
    discount: string;
    soldPrice: string;
    downPayment: string;
    allMaterialsExpenses: string;
    papePrice: string;
    iaaiPriceBeforeFees: string;
    iaaiTotalPriceWithFees: string;
    loanAmount: string;
    totalCost: string;
    profit: string;
    taxAmount: string;
    priceOnTitle: string;
    remainLoan: string;
    overpayment: string;
    dispatcherPrice: string;
    transportFees: string;
    tradeValue: string;
    tradeIn: string;
    purchasePrice: string;
}

interface VehicleFinancialsEditSectionProps {
    values: FinancialsEditValues;
    totalExpenses: number | null;
    totalPayments: number | null;
    onChange: (updates: Partial<FinancialsEditValues>) => void;
}

export default function VehicleFinancialsEditSection({
    values,
    totalExpenses,
    totalPayments,
    onChange,
}: VehicleFinancialsEditSectionProps) {
    // Auto-calculate derived financial fields (migrated from Google Apps Script)
    useEffect(() => {
        const sellingPrice = parseMoney(values.price);
        const soldPrice = parseMoney(values.soldPrice);
        const downPayment = parseMoney(values.downPayment);
        const papePrice = parseMoney(values.papePrice);
        const iaaiTotal = parseMoney(values.iaaiTotalPriceWithFees);
        const dispatcherPrice = parseMoney(values.dispatcherPrice);
        const transportFees = parseMoney(values.transportFees);
        const tradeValue = parseMoney(values.tradeValue);
        const purchasePrice = parseMoney(values.purchasePrice);

        const materialsExpenses =
            totalExpenses !== null
                ? totalExpenses
                : parseMoney(values.allMaterialsExpenses);

        let basePrice = 0;
        if (values.sourceType === "IAAI") {
            basePrice = iaaiTotal;
        } else if (values.sourceType === "Private/Partner") {
            basePrice = purchasePrice;
        } else if (values.sourceType === "Trade") {
            basePrice = tradeValue;
        }

        const totalCost =
            basePrice +
            papePrice +
            transportFees +
            dispatcherPrice +
            materialsExpenses;

        const loanAmount =
            soldPrice > 0 && downPayment > 0 ? soldPrice - downPayment : 0;
        const paid = totalPayments || 0;
        const remainLoan = loanAmount > 0 ? loanAmount - paid : 0;
        const overpayment = remainLoan < 0 ? Math.abs(remainLoan) : 0;
        const profit = soldPrice > 0 ? soldPrice - totalCost : 0;

        const updates: Partial<FinancialsEditValues> = {};

        const nextMaterials = materialsExpenses.toFixed(2);
        if (
            totalExpenses !== null &&
            values.allMaterialsExpenses !== nextMaterials
        ) {
            updates.allMaterialsExpenses = nextMaterials;
        }

        const nextTotalCost = totalCost.toFixed(2);
        if (values.totalCost !== nextTotalCost) {
            updates.totalCost = nextTotalCost;
        }

        if (soldPrice > 0) {
            const nextDiscount = Math.max(0, sellingPrice - soldPrice).toFixed(
                2,
            );
            if (values.discount !== nextDiscount) {
                updates.discount = nextDiscount;
            }
        }

        const nextLoan = loanAmount.toFixed(2);
        if (values.loanAmount !== nextLoan) {
            updates.loanAmount = nextLoan;
        }

        const nextRemain =
            (remainLoan < 0 ? "-" : "") + Math.abs(remainLoan).toFixed(2);
        if (values.remainLoan !== nextRemain) {
            updates.remainLoan = nextRemain;
        }

        const nextOverpayment = overpayment.toFixed(2);
        if (values.overpayment !== nextOverpayment) {
            updates.overpayment = nextOverpayment;
        }

        const nextProfit =
            (profit >= 0 ? "" : "-") + Math.abs(profit).toFixed(2);
        if (values.profit !== nextProfit) {
            updates.profit = nextProfit;
        }

        if (downPayment > 0) {
            const nextStatus = remainLoan <= 0 ? "Paid off" : "Loan Active";
            if (values.financingStatus !== nextStatus) {
                updates.financingStatus = nextStatus;
            }
        }

        if (Object.keys(updates).length > 0) {
            onChange(updates);
        }
    }, [
        values.sourceType,
        values.price,
        values.soldPrice,
        values.downPayment,
        values.papePrice,
        values.iaaiTotalPriceWithFees,
        values.dispatcherPrice,
        values.transportFees,
        values.tradeValue,
        values.purchasePrice,
        values.allMaterialsExpenses,
        totalExpenses,
        totalPayments,
    ]);

    const profitNum = parseMoney(values.profit);
    const soldPriceNum = parseMoney(values.soldPrice);
    const isLoss = soldPriceNum > 0 && profitNum < 0;
    const overpaymentNum = parseMoney(values.overpayment);
    const newProfit = profitNum + overpaymentNum;

    const fields: {
        key: keyof FinancialsEditValues;
        sheetKey: string;
        label: string;
        readOnly?: boolean;
        type?: "text" | "number";
        subtext?: string;
        overrideColor?: string;
        overrideBg?: string;
    }[] = [
        { key: "price", sheetKey: "Price", label: "Price", type: "number" },
        {
            key: "discount",
            sheetKey: "Discount",
            label: "Discount",
            type: "number",
        },
        {
            key: "soldPrice",
            sheetKey: "SOLD PRICE",
            label: "SOLD PRICE",
            type: "number",
        },
        {
            key: "downPayment",
            sheetKey: "DOWN PAYMENT",
            label: "DOWN PAYMENT",
            type: "number",
        },
        {
            key: "allMaterialsExpenses",
            sheetKey: "All Materials Expenses",
            label: "All Materials Expenses",
            readOnly: true,
            type: "number",
        },
        {
            key: "papePrice",
            sheetKey: "PAPE PRICE",
            label: "PAPE PRICE",
            type: "number",
        },
        {
            key: "iaaiPriceBeforeFees",
            sheetKey: "IAAI Price Before Fees",
            label: "IAAI Price Before Fees",
            type: "number",
        },
        {
            key: "iaaiTotalPriceWithFees",
            sheetKey: "IAAI TOTAL PRICE W/ FEES",
            label: "IAAI TOTAL PRICE W/ FEES",
            type: "number",
        },
        {
            key: "loanAmount",
            sheetKey: "LOAN AMOUNT",
            label: "LOAN AMOUNT",
            readOnly: true,
            type: "number",
        },
        {
            key: "totalCost",
            sheetKey: "TOTAL COST",
            label: "TOTAL COST",
            readOnly: true,
            type: "number",
        },
        {
            key: "profit",
            sheetKey: "PROFIT",
            label: isLoss ? "LOSS" : "PROFIT",
            readOnly: true,
            type: "number",
            overrideColor: isLoss ? "#e74a3b" : undefined,
            overrideBg: isLoss ? "rgba(231, 74, 59, 0.08)" : undefined,
        },
        {
            key: "taxAmount",
            sheetKey: "Tax Amount",
            label: "Tax Amount",
            type: "number",
        },
        {
            key: "priceOnTitle",
            sheetKey: "Price on title",
            label: "Price on title",
            type: "number",
        },
        {
            key: "remainLoan",
            sheetKey: "REMAIN LOAN",
            label: "REMAIN LOAN",
            readOnly: true,
            type: "number",
        },
        {
            key: "overpayment",
            sheetKey: "OVERPAYMENT",
            label: "OVERPAYMENT",
            readOnly: true,
            type: "number",
            subtext:
                overpaymentNum > 0
                    ? `New Profit = Profit (${formatMoney(profitNum)}) + Overpayment (${formatMoney(overpaymentNum)}) = ${formatMoney(newProfit)}`
                    : undefined,
        },
        {
            key: "dispatcherPrice",
            sheetKey: "Dispatcher Price",
            label: "Dispatcher Price",
            type: "number",
        },
        {
            key: "transportFees",
            sheetKey: "TRANSPORT FEES",
            label: "TRANSPORT FEES",
            type: "number",
        },
        {
            key: "tradeValue",
            sheetKey: "Trade Value",
            label: "Trade Value",
            type: "number",
        },
        {
            key: "tradeIn",
            sheetKey: "Trade In",
            label: "Trade In",
            type: "text",
        },
        {
            key: "purchasePrice",
            sheetKey: "Purchase Price",
            label: "Purchase Price",
            type: "number",
        },
    ];

    return (
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-dark-purple/10 text-dark-purple flex items-center justify-center font-black text-lg">
                        $
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-dark-purple">
                            Financials &amp; Sales
                        </h3>
                        <p className="text-xs text-slate-500">
                            All 20 financial cards with automatic cost, loan,
                            overpayment, and profit calculations
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-600">
                            Source Type:
                        </label>
                        <select
                            value={values.sourceType}
                            onChange={(e) =>
                                onChange({ sourceType: e.target.value })
                            }
                            className="rounded-xl border-gray-300 text-xs font-semibold text-slate-700 py-1.5 px-3 focus:ring-dark-purple focus:border-dark-purple"
                        >
                            <option value="">Select Source...</option>
                            <option value="IAAI">IAAI</option>
                            <option value="Private/Partner">
                                Private/Partner
                            </option>
                            <option value="Trade">Trade</option>
                        </select>
                    </div>

                    {values.financingStatus && (
                        <span
                            className="px-3 py-1 rounded-full text-xs font-bold border"
                            style={{
                                color:
                                    values.financingStatus === "Paid off"
                                        ? "#0033A0"
                                        : "#7F1D1D",
                                borderColor:
                                    values.financingStatus === "Paid off"
                                        ? "#0033A040"
                                        : "#7F1D1D40",
                                backgroundColor:
                                    values.financingStatus === "Paid off"
                                        ? "rgba(0, 51, 160, 0.08)"
                                        : "rgba(127, 29, 29, 0.08)",
                            }}
                        >
                            {values.financingStatus}
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {fields.map((f) => {
                    const cfg = FINANCIAL_COLORS_MAP[f.sheetKey] || {
                        color: "#475569",
                        bg: "rgba(71, 85, 105, 0.08)",
                    };
                    const color = f.overrideColor || cfg.color;
                    const bg = f.overrideBg || cfg.bg;

                    return (
                        <div
                            key={f.key}
                            className="rounded-2xl p-4 border-l-4 transition-shadow hover:shadow-sm"
                            style={{
                                backgroundColor: bg,
                                borderLeftColor: color,
                                borderTop: `1px solid ${color}30`,
                                borderRight: `1px solid ${color}30`,
                                borderBottom: `1px solid ${color}30`,
                            }}
                        >
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <label
                                    className="text-[11px] font-extrabold uppercase tracking-wider"
                                    style={{ color }}
                                >
                                    {f.label}
                                </label>
                                {f.readOnly && (
                                    <span
                                        className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                                        style={{
                                            color,
                                            backgroundColor: `${color}18`,
                                        }}
                                    >
                                        Auto
                                    </span>
                                )}
                            </div>

                            <div className="relative">
                                {f.type === "number" && (
                                    <span
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold pointer-events-none"
                                        style={{ color }}
                                    >
                                        $
                                    </span>
                                )}
                                <input
                                    type={
                                        f.type === "number" ? "number" : "text"
                                    }
                                    step={
                                        f.type === "number" ? "0.01" : undefined
                                    }
                                    readOnly={f.readOnly}
                                    value={values[f.key]}
                                    onChange={(e) =>
                                        onChange({ [f.key]: e.target.value })
                                    }
                                    placeholder={
                                        f.type === "number" ? "0.00" : "—"
                                    }
                                    className={`w-full rounded-xl text-sm font-bold py-2 ${
                                        f.type === "number"
                                            ? "pl-7 pr-3"
                                            : "px-3"
                                    } focus:outline-none ${
                                        f.readOnly ? "cursor-not-allowed" : ""
                                    }`}
                                    style={{
                                        backgroundColor: f.readOnly
                                            ? "rgba(255,255,255,0.55)"
                                            : "rgba(255,255,255,0.85)",
                                        color,
                                        border: `1px solid ${color}55`,
                                    }}
                                />
                            </div>

                            {f.subtext && (
                                <p className="mt-2 text-[11px] font-bold text-emerald-700 leading-snug">
                                    {f.subtext}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
