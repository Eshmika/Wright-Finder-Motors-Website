import React, { useEffect, useState } from "react";
import axios from "axios";

interface VehicleFinanceHistoryProps {
    carId: string;
    onTotalsLoaded?: (totals: {
        totalExpenses: number;
        totalPayments: number;
    }) => void;
}

const getVal = (row: Record<string, any>, ...keys: string[]): string => {
    for (const k of keys) {
        if (
            row[k] !== undefined &&
            row[k] !== null &&
            String(row[k]).trim() !== ""
        ) {
            return String(row[k]).trim();
        }
        const foundKey = Object.keys(row).find(
            (rk) => rk.trim().toLowerCase() === k.toLowerCase(),
        );
        if (
            foundKey &&
            row[foundKey] !== undefined &&
            row[foundKey] !== null &&
            String(row[foundKey]).trim() !== ""
        ) {
            return String(row[foundKey]).trim();
        }
    }
    return "";
};

const parseAmount = (val: string): number =>
    parseFloat(val.replace(/[^0-9.-]/g, "")) || 0;

export default function VehicleFinanceHistory({
    carId,
    onTotalsLoaded,
}: VehicleFinanceHistoryProps) {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!carId) return;
        let cancelled = false;
        setLoading(true);

        Promise.all([
            axios.post(route("admin.finance.proxy"), {
                action: "get_expenses",
            }),
            axios.post(route("admin.finance.proxy"), {
                action: "get_payments",
            }),
        ])
            .then(([expRes, payRes]) => {
                if (cancelled) return;
                const target = String(carId).trim().toLowerCase();
                const rawExp = Array.isArray(expRes.data?.data)
                    ? expRes.data.data
                    : Array.isArray(expRes.data)
                      ? expRes.data
                      : [];
                const rawPay = Array.isArray(payRes.data?.data)
                    ? payRes.data.data
                    : Array.isArray(payRes.data)
                      ? payRes.data
                      : [];

                const getRowCarId = (row: any) =>
                    getVal(
                        row,
                        "Car ID",
                        "CAR ID",
                        "Stock #",
                        "carId",
                        "payCarId",
                        "stockNumber",
                    ).toLowerCase();

                const filteredExp = rawExp.filter(
                    (e: any) => getRowCarId(e) === target,
                );
                const filteredPay = rawPay.filter(
                    (p: any) => getRowCarId(p) === target,
                );
                setExpenses(filteredExp);
                setPayments(filteredPay);

                if (onTotalsLoaded) {
                    const expTotal = filteredExp.reduce(
                        (sum: number, e: any) =>
                            sum +
                            parseAmount(
                                getVal(e, "Amount", "Amount ($)", "amount"),
                            ),
                        0,
                    );
                    const payTotal = filteredPay.reduce(
                        (sum: number, p: any) =>
                            sum +
                            parseAmount(
                                getVal(
                                    p,
                                    "Amount",
                                    "Amount ($)",
                                    "amount",
                                    "payAmount",
                                ),
                            ),
                        0,
                    );
                    onTotalsLoaded({
                        totalExpenses: expTotal,
                        totalPayments: payTotal,
                    });
                }
            })
            .catch(() => {
                // Ignore transient errors
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [carId]);

    const totalExpenses = expenses.reduce(
        (sum, e) =>
            sum + parseAmount(getVal(e, "Amount", "Amount ($)", "amount")),
        0,
    );
    const totalPayments = payments.reduce(
        (sum, p) =>
            sum +
            parseAmount(
                getVal(p, "Amount", "Amount ($)", "amount", "payAmount"),
            ),
        0,
    );

    const fmtMoney = (n: number) =>
        "$" +
        n.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

    const fmtDate = (val: any) => {
        if (!val) return "—";
        try {
            const d = new Date(val);
            if (!isNaN(d.getTime())) return d.toLocaleDateString("en-US");
        } catch {
            // fallback
        }
        return String(val);
    };

    return (
        <div className="space-y-6 mt-8">
            {/* Vehicle Expense History */}
            <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-extrabold text-dark-purple">
                        Vehicle Expense History ({expenses.length})
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                        Total: {fmtMoney(totalExpenses)}
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-dark-purple text-white text-[11px] uppercase">
                                <th className="py-3 px-4">Date</th>
                                <th className="py-3 px-4">Description</th>
                                <th className="py-3 px-4">Paid By</th>
                                <th className="py-3 px-4 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-8 text-center text-slate-400"
                                    >
                                        Loading expense history...
                                    </td>
                                </tr>
                            ) : expenses.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-8 text-center text-slate-400"
                                    >
                                        No expenses recorded for this vehicle.
                                    </td>
                                </tr>
                            ) : (
                                expenses.map((e, i) => (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                            {fmtDate(
                                                getVal(
                                                    e,
                                                    "Expense Date",
                                                    "Date",
                                                    "expenseDate",
                                                    "date",
                                                ),
                                            )}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-slate-800">
                                            {getVal(
                                                e,
                                                "Description",
                                                "description",
                                            ) || "—"}
                                        </td>
                                        <td className="py-3 px-4 text-slate-600">
                                            {getVal(e, "Paid By", "paidBy") ||
                                                "—"}
                                        </td>
                                        <td className="py-3 px-4 text-right font-bold text-rose-600 whitespace-nowrap">
                                            {fmtMoney(
                                                parseAmount(
                                                    getVal(
                                                        e,
                                                        "Amount",
                                                        "Amount ($)",
                                                        "amount",
                                                    ),
                                                ),
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Vehicle Payments History */}
            <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-extrabold text-dark-purple">
                        Vehicle Payments History ({payments.length})
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        Total: {fmtMoney(totalPayments)}
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-dark-purple text-white text-[11px] uppercase">
                                <th className="py-3 px-4">Date</th>
                                <th className="py-3 px-4">Client Name</th>
                                <th className="py-3 px-4">
                                    Payment Option / Notes
                                </th>
                                <th className="py-3 px-4 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-8 text-center text-slate-400"
                                    >
                                        Loading payment history...
                                    </td>
                                </tr>
                            ) : payments.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-8 text-center text-slate-400"
                                    >
                                        No payments recorded for this vehicle.
                                    </td>
                                </tr>
                            ) : (
                                payments.map((p, i) => (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                            {fmtDate(
                                                getVal(
                                                    p,
                                                    "Payment Date",
                                                    "Date",
                                                    "payDate",
                                                    "date",
                                                ),
                                            )}
                                        </td>
                                        <td className="py-3 px-4 font-semibold text-slate-800">
                                            {getVal(
                                                p,
                                                "Client Name",
                                                "clientName",
                                                "payClientName",
                                            ) || "—"}
                                        </td>
                                        <td className="py-3 px-4 text-slate-600">
                                            {getVal(
                                                p,
                                                "Payment Option",
                                                "paymentOption",
                                                "Notes",
                                                "notes",
                                                "payNotes",
                                            ) || "—"}
                                        </td>
                                        <td className="py-3 px-4 text-right font-bold text-emerald-600 whitespace-nowrap">
                                            {fmtMoney(
                                                parseAmount(
                                                    getVal(
                                                        p,
                                                        "Amount",
                                                        "Amount ($)",
                                                        "amount",
                                                        "payAmount",
                                                    ),
                                                ),
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
