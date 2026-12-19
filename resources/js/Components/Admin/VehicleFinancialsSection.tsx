import React from "react";
import { DetailedVehicle } from "@/Services/vehicleService";

export const FINANCIAL_COLORS_MAP: Record<
    string,
    { color: string; bg: string }
> = {
    Price: { color: "#22C55E", bg: "rgba(34, 197, 94, 0.08)" },
    Discount: { color: "#F97316", bg: "rgba(249, 115, 22, 0.08)" },
    "SOLD PRICE": { color: "#8B5CF6", bg: "rgba(139, 92, 246, 0.08)" },
    "DOWN PAYMENT": { color: "#FACC15", bg: "rgba(250, 204, 21, 0.08)" },
    "All Materials Expenses": {
        color: "#FF69B4",
        bg: "rgba(255, 105, 180, 0.08)",
    },
    "PAPE PRICE": { color: "#64748B", bg: "rgba(100, 116, 139, 0.08)" },
    "IAAI Price Before Fees": {
        color: "#87CEEB",
        bg: "rgba(135, 206, 235, 0.08)",
    },
    "IAAI TOTAL PRICE W/ FEES": {
        color: "#0033A0",
        bg: "rgba(0, 51, 160, 0.08)",
    },
    "LOAN AMOUNT": { color: "#7F1D1D", bg: "rgba(127, 29, 29, 0.08)" },
    "TOTAL COST": { color: "#fd2a29", bg: "rgba(253, 42, 41, 0.08)" },
    PROFIT: { color: "#FF00FF", bg: "rgba(255, 0, 255, 0.1)" },
    "Tax Amount": { color: "#f6c23e", bg: "rgba(246, 194, 62, 0.08)" },
    "Price on title": { color: "#77889E", bg: "rgba(119, 136, 158, 0.08)" },
    "REMAIN LOAN": { color: "#000000", bg: "rgba(0, 0, 0, 0.08)" },
    OVERPAYMENT: { color: "#10B981", bg: "rgba(16, 185, 129, 0.1)" },
    "Dispatcher Price": { color: "#6B7280", bg: "rgba(107, 114, 128, 0.08)" },
    "TRANSPORT FEES": { color: "#6B7280", bg: "rgba(107, 114, 128, 0.08)" },
    "Trade Value": { color: "#0EA5E9", bg: "rgba(14, 165, 233, 0.08)" },
    "Trade In": { color: "#6366F1", bg: "rgba(99, 102, 241, 0.08)" },
    "Purchase Price": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.08)" },
};

export function parseMoney(val: string | number | undefined | null): number {
    if (val === undefined || val === null || val === "") return 0;
    const p = parseFloat(String(val).replace(/[^0-9.-]+/g, ""));
    return isNaN(p) ? 0 : p;
}

export function formatMoney(n: number): string {
    const abs = Math.abs(n).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return n < 0 ? `-$${abs}` : `$${abs}`;
}

interface VehicleFinancialsSectionProps {
    vehicle: DetailedVehicle;
    totalExpenses: number | null;
    totalPayments: number | null;
}

export default function VehicleFinancialsSection({
    vehicle,
    totalExpenses,
    totalPayments,
}: VehicleFinancialsSectionProps) {
    const sellingPrice = vehicle.originalPrice || vehicle.price || 0;
    const soldPrice = parseMoney(vehicle.soldPrice);
    const downPayment = parseMoney(vehicle.downPayment);
    const papePrice = parseMoney(vehicle.papePrice);
    const iaaiBeforeFees = parseMoney(vehicle.iaaiPriceBeforeFees);
    const iaaiTotal = parseMoney(vehicle.iaaiTotalPriceWithFees);
    const dispatcherPrice = parseMoney(vehicle.dispatcherPrice);
    const transportFees = parseMoney(vehicle.transportFees);
    const taxAmount = parseMoney(vehicle.taxAmount);
    const tradeValue = parseMoney(vehicle.tradeValue);
    const purchasePrice = parseMoney(vehicle.purchasePrice);

    const materialsExpenses =
        totalExpenses !== null
            ? totalExpenses
            : parseMoney(vehicle.allMaterialsExpenses);

    let basePrice = 0;
    const srcType = (vehicle.sourceType || "").trim();
    if (srcType === "IAAI") {
        basePrice = iaaiTotal;
    } else if (srcType === "Private/Partner") {
        basePrice = purchasePrice;
    } else if (srcType === "Trade") {
        basePrice = tradeValue;
    }

    const totalCost =
        basePrice +
        papePrice +
        dispatcherPrice +
        transportFees +
        materialsExpenses;

    const discount =
        vehicle.discount > 0
            ? vehicle.discount
            : soldPrice > 0
              ? Math.max(0, sellingPrice - soldPrice)
              : 0;

    const loanAmount =
        soldPrice > 0 && downPayment > 0
            ? soldPrice - downPayment
            : parseMoney(vehicle.loanAmount);

    const remainLoan =
        loanAmount > 0 && totalPayments !== null
            ? loanAmount - totalPayments
            : parseMoney(vehicle.remainLoan);

    const overpayment =
        remainLoan < 0 ? Math.abs(remainLoan) : parseMoney(vehicle.overpayment);

    const profit =
        soldPrice > 0 ? soldPrice - totalCost : parseMoney(vehicle.profit);

    const isLoss = soldPrice > 0 && profit < 0;
    const newProfit = profit + overpayment;

    const cards: {
        key: string;
        label: string;
        value: string;
        subtext?: string;
        color: string;
        bg: string;
    }[] = [
        {
            key: "Price",
            label: "Price",
            value: formatMoney(sellingPrice),
            ...FINANCIAL_COLORS_MAP["Price"],
        },
        {
            key: "Discount",
            label: "Discount",
            value: formatMoney(discount),
            ...FINANCIAL_COLORS_MAP["Discount"],
        },
        {
            key: "SOLD PRICE",
            label: "SOLD PRICE",
            value: formatMoney(soldPrice),
            ...FINANCIAL_COLORS_MAP["SOLD PRICE"],
        },
        {
            key: "DOWN PAYMENT",
            label: "DOWN PAYMENT",
            value: formatMoney(downPayment),
            subtext:
                (vehicle.tradeStatus || "").trim().toLowerCase() === "trade" ||
                srcType.toLowerCase() === "trade"
                    ? `Calculated: Trade/ Purchase Price ($${tradeValue.toFixed(2)}) + Cash down ($${parseMoney(vehicle.tradeIn).toFixed(2)})`
                    : undefined,
            ...FINANCIAL_COLORS_MAP["DOWN PAYMENT"],
        },
        {
            key: "All Materials Expenses",
            label: "All Materials Expenses",
            value: formatMoney(materialsExpenses),
            ...FINANCIAL_COLORS_MAP["All Materials Expenses"],
        },
        {
            key: "PAPE PRICE",
            label: "PAPE PRICE",
            value: formatMoney(papePrice),
            ...FINANCIAL_COLORS_MAP["PAPE PRICE"],
        },
        {
            key: "IAAI Price Before Fees",
            label: "IAAI Price Before Fees",
            value: formatMoney(iaaiBeforeFees),
            ...FINANCIAL_COLORS_MAP["IAAI Price Before Fees"],
        },
        {
            key: "IAAI TOTAL PRICE W/ FEES",
            label: "IAAI TOTAL PRICE W/ FEES",
            value: formatMoney(iaaiTotal),
            ...FINANCIAL_COLORS_MAP["IAAI TOTAL PRICE W/ FEES"],
        },
        {
            key: "LOAN AMOUNT",
            label: "LOAN AMOUNT",
            value: formatMoney(loanAmount),
            ...FINANCIAL_COLORS_MAP["LOAN AMOUNT"],
        },
        {
            key: "TOTAL COST",
            label: "TOTAL COST",
            value: formatMoney(totalCost),
            ...FINANCIAL_COLORS_MAP["TOTAL COST"],
        },
        {
            key: "PROFIT",
            label: isLoss ? "LOSS" : "PROFIT",
            value: (profit >= 0 ? "+" : "-") + formatMoney(Math.abs(profit)),
            color: isLoss ? "#e74a3b" : FINANCIAL_COLORS_MAP["PROFIT"].color,
            bg: isLoss
                ? "rgba(231, 74, 59, 0.08)"
                : FINANCIAL_COLORS_MAP["PROFIT"].bg,
        },
        {
            key: "Tax Amount",
            label: "Tax Amount",
            value: formatMoney(taxAmount),
            ...FINANCIAL_COLORS_MAP["Tax Amount"],
        },
        {
            key: "REMAIN LOAN",
            label: "REMAIN LOAN",
            value: formatMoney(remainLoan),
            ...FINANCIAL_COLORS_MAP["REMAIN LOAN"],
        },
        {
            key: "OVERPAYMENT",
            label: "OVERPAYMENT",
            value: formatMoney(overpayment),
            subtext:
                overpayment > 0
                    ? `New Profit: ${formatMoney(newProfit)}`
                    : undefined,
            ...FINANCIAL_COLORS_MAP["OVERPAYMENT"],
        },
        {
            key: "Dispatcher Price",
            label: "Dispatcher Price",
            value: formatMoney(dispatcherPrice),
            ...FINANCIAL_COLORS_MAP["Dispatcher Price"],
        },
        {
            key: "TRANSPORT FEES",
            label: "TRANSPORT FEES",
            value: formatMoney(transportFees),
            ...FINANCIAL_COLORS_MAP["TRANSPORT FEES"],
        },
        {
            key: "Trade Value",
            label: "Trade Value",
            value: formatMoney(tradeValue),
            ...FINANCIAL_COLORS_MAP["Trade Value"],
        },
        {
            key: "Trade In",
            label: "Trade In",
            value: vehicle.tradeIn ? vehicle.tradeIn : "—",
            ...FINANCIAL_COLORS_MAP["Trade In"],
        },
        {
            key: "Purchase Price",
            label: "Purchase Price",
            value: formatMoney(purchasePrice),
            ...FINANCIAL_COLORS_MAP["Purchase Price"],
        },
    ];

    return (
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-gray-100 pb-4">
                <h2 className="text-lg font-extrabold text-dark-purple flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-dark-purple/10 text-dark-purple flex items-center justify-center text-sm font-black">
                        $
                    </span>
                    Financials &amp; Sales
                </h2>
                {vehicle.sourceType && (
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                        Source: {vehicle.sourceType}
                    </span>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div
                        key={card.key}
                        className="rounded-2xl p-4 border-l-4 transition-shadow hover:shadow-sm"
                        style={{
                            backgroundColor: card.bg,
                            borderLeftColor: card.color,
                            borderTop: `1px solid ${card.color}25`,
                            borderRight: `1px solid ${card.color}25`,
                            borderBottom: `1px solid ${card.color}25`,
                        }}
                    >
                        <div
                            className="text-[11px] font-extrabold uppercase tracking-wider mb-1.5"
                            style={{ color: card.color }}
                        >
                            {card.label}
                        </div>
                        <div
                            className="text-lg font-black tracking-tight"
                            style={{ color: card.color }}
                        >
                            {card.value}
                        </div>
                        {card.subtext && (
                            <div className="mt-1 text-[11px] font-bold text-emerald-700">
                                {card.subtext}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
