import React from "react";

interface DeleteConfirmModalProps {
    open: boolean;
    title: string;
    subtitle?: string;
    details: Array<{ label: string; value: string }>;
    deleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export default function DeleteConfirmModal({
    open,
    title,
    subtitle = "This action will permanently remove the record from Google Sheets.",
    details,
    deleting,
    onCancel,
    onConfirm,
}: DeleteConfirmModalProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
                <div className="bg-gradient-to-r from-vivid-red to-rose-700 px-6 py-5 text-white flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                        <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.3}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-base font-extrabold tracking-tight">
                            {title}
                        </h3>
                        <p className="text-xs text-white/85 mt-0.5">
                            {subtitle}
                        </p>
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                        {details.map((d) => (
                            <div
                                key={d.label}
                                className="flex items-center justify-between gap-3"
                            >
                                <span className="text-slate-500 font-semibold shrink-0">
                                    {d.label}
                                </span>
                                <span className="font-bold text-slate-900 text-right truncate">
                                    {d.value || "—"}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={onCancel}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={onConfirm}
                            className="px-5 py-2.5 rounded-xl bg-vivid-red hover:bg-rose-700 text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                        >
                            {deleting ? "Deleting..." : "Yes, Delete Record"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
