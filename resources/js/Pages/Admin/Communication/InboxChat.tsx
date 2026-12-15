import React, { useState, useEffect, useMemo } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { fetchAllReservations } from "@/Services/vehicleService";

interface DocumentRequestRow {
    timestamp: string;
    requestId: string;
    carId: string;
    clientEmail: string;
    subject: string;
    message: string;
    senderAttachments: string;
    status: string;
    uploadedDocuments: string;
}

interface ClientOption {
    key: string;
    carId: string;
    label: string;
    email: string;
}

const TEMPLATES: Record<string, { subject: string; message: string }> = {
    driver_license: {
        subject: "Driver's License Copy Required – Wright Finder Motors",
        message:
            "Hello,\n\nPlease upload a clear front and back photo or PDF copy of your valid Driver's License using the secure upload link below so we can proceed with your vehicle paperwork.\n\nThank you,\nWright Finder Motors",
    },
    proof_income: {
        subject: "Proof of Income Required – Wright Finder Motors",
        message:
            "Hello,\n\nPlease upload your most recent paystubs or last 2 months of bank statements as proof of income using the secure link below.\n\nThank you,\nWright Finder Motors",
    },
    proof_insurance: {
        subject: "Proof of Auto Insurance Required – Wright Finder Motors",
        message:
            "Hello,\n\nPlease upload a copy of your active auto insurance policy/declarations page covering the vehicle using the secure link below.\n\nThank you,\nWright Finder Motors",
    },
    utility_bill: {
        subject: "Proof of Residency Required – Wright Finder Motors",
        message:
            "Hello,\n\nPlease upload a recent utility bill or official mail showing your current residential address using the secure link below.\n\nThank you,\nWright Finder Motors",
    },
};

function parseDocumentLinks(
    raw: string,
): Array<{ label: string; url: string }> {
    if (!raw || !raw.trim()) return [];
    const trimmed = raw.trim();
    try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
            return parsed
                .map((item: any, idx: number) => {
                    if (typeof item === "string") {
                        return { label: `Document ${idx + 1}`, url: item };
                    }
                    return {
                        label: item.name || item.label || `Document ${idx + 1}`,
                        url: item.url || item.link || "",
                    };
                })
                .filter((x) => x.url);
        }
    } catch {
        // Not JSON; fall through to comma/newline parsing
    }
    return trimmed
        .split(/\n+/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part, idx) => {
            if (part.includes(" -> ")) {
                const [name, ...rest] = part.split(" -> ");
                const url = rest.join(" -> ").trim();
                return { label: name.trim() || `File ${idx + 1}`, url };
            }
            if (part.startsWith("http")) {
                return { label: `Document ${idx + 1}`, url: part };
            }
            return { label: part, url: "" };
        })
        .filter((x) => x.url);
}

function fileToBase64(
    file: File,
): Promise<{ name: string; mimeType: string; data: string }> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = String(reader.result || "");
            const base64 = result.includes(",") ? result.split(",")[1] : result;
            resolve({
                name: file.name,
                mimeType: file.type || "application/octet-stream",
                data: base64,
            });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export default function InboxChat() {
    const [requests, setRequests] = useState<DocumentRequestRow[]>([]);
    const [clientOptions, setClientOptions] = useState<ClientOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [banner, setBanner] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Form state
    const [selectedClientKey, setSelectedClientKey] = useState("");
    const [carId, setCarId] = useState("");
    const [clientEmail, setClientEmail] = useState("");
    const [templateKey, setTemplateKey] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [files, setFiles] = useState<File[]>([]);

    // Search & Pagination
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const loadData = async () => {
        setLoading(true);
        try {
            const [reqRes, vehRes, resList] = await Promise.all([
                axios.post(route("admin.finance.proxy"), {
                    action: "get_document_requests",
                }),
                axios
                    .post(route("admin.finance.proxy"), {
                        action: "get_vehicles",
                    })
                    .catch(() => ({ data: { data: [] } })),
                fetchAllReservations().catch(() => []),
            ]);

            if (
                reqRes.data?.status === "success" &&
                Array.isArray(reqRes.data.data)
            ) {
                setRequests([...reqRes.data.data].reverse());
            } else {
                setRequests([]);
            }

            const opts: ClientOption[] = [];
            const seen = new Set<string>();

            // 1. Loan / Client Vehicles from Vehicle details (via Code.gs getVehicles)
            const rawVehicles = Array.isArray(vehRes.data?.data)
                ? vehRes.data.data
                : [];
            rawVehicles.forEach((car: any, idx: number) => {
                const cId = String(car["Car ID"] || "").trim();
                const cEmail = String(car["Client Email"] || "").trim();
                const cName = String(car["Client Name"] || "").trim();
                const dp = String(car["DOWN PAYMENT"] || "").trim();
                const hasDownPayment =
                    dp !== "" && dp !== "0" && dp !== "0.00" && dp !== "$0.00";
                if (!hasDownPayment && !cEmail) return;
                const k = `loan-${cId || idx}`;
                if (seen.has(k)) return;
                seen.add(k);
                const carTitle = [car["Year"], car["Car Name"], car["Model"]]
                    .filter(Boolean)
                    .join(" ");
                opts.push({
                    key: k,
                    carId: cId,
                    label: `${cName || "Client"}${cId ? ` • Stock #${cId}` : ""}${carTitle ? ` (${carTitle})` : ""}${cEmail ? ` - ${cEmail}` : ""}`,
                    email: cEmail,
                });
            });

            // 2. Also include Reservations with email
            resList.forEach((r: any, idx: number) => {
                const name = r.customerName || r.fullName || r.name || "";
                const email = String(r.email || "").trim();
                if (!email && !name) return;
                const k = `res-${r.reservationId || r.id || idx}`;
                if (seen.has(k)) return;
                seen.add(k);
                opts.push({
                    key: k,
                    carId: r.carId || "",
                    label: `${name || "Client"}${r.carId ? ` • Stock #${r.carId}` : ""}${r.carTitle ? ` (${r.carTitle})` : ""}${email ? ` - ${email}` : ""}`,
                    email,
                });
            });
            setClientOptions(opts);
        } catch (err) {
            console.error("Failed to load Inbox Chat data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleClientChange = (key: string) => {
        setSelectedClientKey(key);
        const found = clientOptions.find((o) => o.key === key);
        if (found) {
            setCarId(found.carId);
            setClientEmail(found.email || "");
        } else {
            setCarId("");
            setClientEmail("");
        }
    };

    const handleTemplateChange = (key: string) => {
        setTemplateKey(key);
        if (key && TEMPLATES[key]) {
            setSubject(TEMPLATES[key].subject);
            setMessage(TEMPLATES[key].message);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        setBanner(null);
        try {
            const adminFiles = await Promise.all(files.map(fileToBase64));
            const res = await axios.post(route("admin.finance.proxy"), {
                action: "send_document_request",
                email: clientEmail.trim(),
                subject: subject.trim(),
                message: message.trim(),
                carId: carId.trim(),
                adminFiles,
            });
            if (res.data?.status === "success") {
                setBanner({
                    type: "success",
                    text: `Document request email sent to ${clientEmail.trim()}.`,
                });
                setSelectedClientKey("");
                setCarId("");
                setClientEmail("");
                setTemplateKey("");
                setSubject("");
                setMessage("");
                setFiles([]);
                await loadData();
            } else {
                setBanner({
                    type: "error",
                    text:
                        res.data?.message ||
                        "Failed to send document request email.",
                });
            }
        } catch (err: any) {
            setBanner({
                type: "error",
                text:
                    err?.response?.data?.message ||
                    "Error sending document request email.",
            });
        } finally {
            setSending(false);
        }
    };

    const filteredRequests = useMemo(() => {
        if (!searchQuery.trim()) return requests;
        const q = searchQuery.trim().toLowerCase();
        return requests.filter((r) =>
            [
                r.requestId,
                r.carId,
                r.clientEmail,
                r.subject,
                r.message,
                r.status,
                r.timestamp,
            ].some((v) =>
                String(v || "")
                    .toLowerCase()
                    .includes(q),
            ),
        );
    }, [requests, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / itemsPerPage),
    );
    const paginatedRequests = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredRequests.slice(start, start + itemsPerPage);
    }, [filteredRequests, currentPage]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Inbox Chat
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Request files from clients and view uploaded
                            documents in real-time.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={loadData}
                        className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm cursor-pointer"
                    >
                        Refresh Data
                    </button>
                </div>
            }
        >
            <Head title="Inbox Chat - Wright Finder Motors Admin" />

            <div className="space-y-5">
                {banner && (
                    <div
                        className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                            banner.type === "success"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-red-50 border-red-200 text-vivid-red"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {/* Request New Document Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-dark-purple px-5 py-3 text-white font-bold text-sm">
                        Request New Document
                    </div>
                    <form onSubmit={handleSubmit} className="p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Select Client / Vehicle
                                </label>
                                <select
                                    value={selectedClientKey}
                                    onChange={(e) =>
                                        handleClientChange(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">
                                        -- Choose Client --
                                    </option>
                                    {clientOptions.map((opt) => (
                                        <option key={opt.key} value={opt.key}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Client Email{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={clientEmail}
                                    onChange={(e) =>
                                        setClientEmail(e.target.value)
                                    }
                                    placeholder="client@example.com"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Preset Request Templates
                                </label>
                                <select
                                    value={templateKey}
                                    onChange={(e) =>
                                        handleTemplateChange(e.target.value)
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                >
                                    <option value="">
                                        -- Select Template (Optional) --
                                    </option>
                                    <option value="driver_license">
                                        Driver&apos;s License Copy
                                    </option>
                                    <option value="proof_income">
                                        Proof of Income (Paystubs/Bank
                                        Statements)
                                    </option>
                                    <option value="proof_insurance">
                                        Proof of Auto Insurance
                                    </option>
                                    <option value="utility_bill">
                                        Proof of Residency (Utility Bill)
                                    </option>
                                </select>
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Email Subject{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="e.g., Driver License Required"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Email Message / Instructions{" "}
                                    <span className="text-vivid-red">*</span>
                                </label>
                                <textarea
                                    rows={4}
                                    required
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Write detailed instructions here..."
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label className="block text-xs font-bold text-slate-800 mb-1">
                                    Attach Reference Documents (Optional)
                                </label>
                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) =>
                                        setFiles(
                                            e.target.files
                                                ? Array.from(e.target.files)
                                                : [],
                                        )
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800"
                                />
                                {files.length > 0 && (
                                    <p className="text-[11px] text-slate-500 mt-1">
                                        {files.length} file
                                        {files.length === 1 ? "" : "s"}{" "}
                                        selected:{" "}
                                        {files.map((f) => f.name).join(", ")}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end pt-2 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={sending}
                                className="px-5 py-2.5 rounded-xl bg-dark-purple hover:bg-purple text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                            >
                                {sending
                                    ? "Sending Request..."
                                    : "Send Request Email"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Sent Requests Tracker Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold text-slate-900">
                            Sent Requests Tracker ({filteredRequests.length})
                        </h3>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Search requests..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 w-56"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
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
                                    <th className="py-3 px-4">Date</th>
                                    <th className="py-3 px-4">
                                        Client &amp; Car
                                    </th>
                                    <th className="py-3 px-4">Subject</th>
                                    <th className="py-3 px-4">Sender Files</th>
                                    <th className="py-3 px-4 text-center">
                                        Status
                                    </th>
                                    <th className="py-3 px-4 text-center">
                                        Client Uploads
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            Loading document requests...
                                        </td>
                                    </tr>
                                ) : paginatedRequests.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-slate-400"
                                        >
                                            No document requests found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedRequests.map((req, idx) => {
                                        const isUploaded =
                                            (req.status || "")
                                                .toLowerCase()
                                                .includes("upload") ||
                                            (req.status || "")
                                                .toLowerCase()
                                                .includes("complete") ||
                                            Boolean(
                                                req.uploadedDocuments?.trim(),
                                            );
                                        const clientDocs = parseDocumentLinks(
                                            req.uploadedDocuments,
                                        );
                                        const adminDocs = parseDocumentLinks(
                                            req.senderAttachments,
                                        );
                                        return (
                                            <tr
                                                key={
                                                    req.requestId ||
                                                    `req-${idx}`
                                                }
                                                className="hover:bg-slate-50 align-top"
                                            >
                                                <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                                                    {req.timestamp
                                                        ? (() => {
                                                              try {
                                                                  const d =
                                                                      new Date(
                                                                          req.timestamp,
                                                                      );
                                                                  return (
                                                                      d.toLocaleDateString(
                                                                          "en-US",
                                                                          {
                                                                              month: "short",
                                                                              day: "numeric",
                                                                              year: "numeric",
                                                                              timeZone:
                                                                                  "America/New_York",
                                                                          },
                                                                      ) +
                                                                      " " +
                                                                      d.toLocaleTimeString(
                                                                          "en-US",
                                                                          {
                                                                              hour: "2-digit",
                                                                              minute: "2-digit",
                                                                              timeZone:
                                                                                  "America/New_York",
                                                                          },
                                                                      )
                                                                  );
                                                              } catch {
                                                                  return String(
                                                                      req.timestamp,
                                                                  );
                                                              }
                                                          })()
                                                        : "—"}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="font-bold text-slate-900 break-all">
                                                        {req.clientEmail || "—"}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                                        Car Stock ID:{" "}
                                                        {req.carId || "N/A"}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 max-w-xs">
                                                    <div className="font-bold text-slate-900">
                                                        {req.subject || "—"}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    {adminDocs.length > 0 ? (
                                                        <div className="space-y-1">
                                                            {adminDocs.map(
                                                                (d, di) => (
                                                                    <a
                                                                        key={`a-${di}`}
                                                                        href={
                                                                            d.url
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="block text-xs text-dark-purple hover:underline font-semibold"
                                                                    >
                                                                        {
                                                                            d.label
                                                                        }
                                                                    </a>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 italic text-xs">
                                                            None
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span
                                                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                            isUploaded
                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                : "bg-amber-50 text-amber-700 border-amber-200"
                                                        }`}
                                                    >
                                                        {req.status ||
                                                            (isUploaded
                                                                ? "Uploaded"
                                                                : "Pending")}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    {clientDocs.length > 0 ? (
                                                        <div className="flex flex-wrap justify-center gap-1.5">
                                                            {clientDocs.map(
                                                                (d, di) => (
                                                                    <a
                                                                        key={`c-${di}`}
                                                                        href={
                                                                            d.url
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple/10 text-dark-purple border border-purple/20 text-xs font-semibold hover:bg-purple/20 transition"
                                                                    >
                                                                        {
                                                                            d.label
                                                                        }
                                                                    </a>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 italic text-xs">
                                                            Waiting for
                                                            client...
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                        <span className="text-slate-600 font-medium">
                            Showing{" "}
                            <strong className="text-slate-900">
                                {filteredRequests.length === 0
                                    ? 0
                                    : (currentPage - 1) * itemsPerPage + 1}
                            </strong>{" "}
                            to{" "}
                            <strong className="text-slate-900">
                                {Math.min(
                                    currentPage * itemsPerPage,
                                    filteredRequests.length,
                                )}
                            </strong>{" "}
                            of{" "}
                            <strong className="text-slate-900">
                                {filteredRequests.length}
                            </strong>{" "}
                            requests
                        </span>
                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.max(1, p - 1),
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                {Array.from(
                                    { length: totalPages },
                                    (_, i) => i + 1,
                                ).map((pg) => (
                                    <button
                                        key={pg}
                                        type="button"
                                        onClick={() => setCurrentPage(pg)}
                                        className={`w-8 h-8 rounded-lg font-bold transition cursor-pointer ${
                                            currentPage === pg
                                                ? "bg-dark-purple text-white shadow-sm"
                                                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                                        }`}
                                    >
                                        {pg}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.min(totalPages, p + 1),
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold transition cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
