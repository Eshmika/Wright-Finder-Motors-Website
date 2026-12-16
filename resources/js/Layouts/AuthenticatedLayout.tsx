import { Link, usePage } from "@inertiajs/react";
import { PropsWithChildren, ReactNode, useState } from "react";

export default function AuthenticatedLayout({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const user = usePage().props.auth.user;
    const { url } = usePage();

    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    // Query parameters check (e.g. ?from=rent)
    const isFromRent =
        typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("from") === "rent"
            : url.includes("from=rent");

    // Active route checks
    const isDashboard = url === "/dashboard" || route().current("dashboard");
    const isCarsShowOrEdit =
        url.startsWith("/admin/cars/") &&
        (route().current("admin.cars.show") ||
            route().current("admin.cars.edit") ||
            url.includes("/edit"));

    const isCarsIndex =
        !isFromRent &&
        (url === "/admin/cars" ||
            route().current("admin.cars.index") ||
            (isCarsShowOrEdit && !isFromRent));

    const isCarsCreate =
        url === "/admin/cars/create" || route().current("admin.cars.create");

    const isRentIndex =
        url === "/admin/rent-cars" ||
        route().current("admin.rent.index") ||
        (isCarsShowOrEdit && isFromRent);

    const isReservationsIndex =
        url === "/admin/rent-reservations" ||
        route().current("admin.reservations.index");

    const isServicesIndex =
        url.startsWith("/admin/services") ||
        url.startsWith("/admin/categories") ||
        route().current("admin.services.index") ||
        route().current("admin.services.create") ||
        route().current("admin.services.edit") ||
        route().current("admin.categories.create") ||
        route().current("admin.categories.edit");

    const isEstimatesIndex =
        url.startsWith("/admin/estimates") ||
        route().current("admin.estimates.index");

    const isCouponsIndex =
        url === "/admin/coupons" || route().current("admin.coupons.index");

    const isAppointmentsIndex =
        url.startsWith("/admin/appointments") ||
        route().current("admin.appointments.*");

    const isCalendarIndex =
        url.startsWith("/admin/calendar") ||
        route().current("admin.calendar.*") ||
        route().current("admin.technicians.*");

    const isFinanceAllExpenses =
        url.startsWith("/admin/finance/all-expenses") ||
        route().current("admin.finance.allExpenses");

    const isFinancePayments =
        url.startsWith("/admin/finance/payments") ||
        route().current("admin.finance.payments");

    const isFinanceWfmExpenses =
        url.startsWith("/admin/finance/wfm-expenses") ||
        route().current("admin.finance.wfmExpenses");

    const isFinanceOtherExpenses =
        url.startsWith("/admin/finance/other-expenses") ||
        route().current("admin.finance.otherExpenses");

    const isCommunicationInboxChat =
        url.startsWith("/admin/communication/inbox-chat") ||
        route().current("admin.communication.inboxChat");

    const isCarListUpdate =
        url.startsWith("/admin/car-list/update") ||
        route().current("admin.carList.update");

    const isAgreementsLoan =
        url.startsWith("/admin/agreements/loan-agreement") ||
        route().current("admin.agreements.loanAgreement");

    const isProfile =
        url.startsWith("/profile") || route().current("profile.edit");

    return (
        <div className="h-screen w-screen bg-bggray font-poppins text-slate-100 flex flex-col overflow-hidden antialiased selection:bg-vivid-red selection:text-white print:h-auto print:w-auto print:overflow-visible print:bg-white">
            {/* Top Red Header (Fixed at top, never scrolls) */}
            <header className="shrink-0 z-40 bg-vivid-red text-white shadow-lg border-b border-red-600/40 print:hidden">
                <div className="flex items-center justify-between px-4 sm:px-6 py-3 md:py-3.5">
                    {/* Left: Logo & Mobile Hamburger */}
                    <div className="flex items-center space-x-3 sm:space-x-4">
                        <button
                            type="button"
                            onClick={() =>
                                setMobileSidebarOpen(!mobileSidebarOpen)
                            }
                            className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
                            aria-label="Toggle Navigation"
                        >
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
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            </svg>
                        </button>

                        <Link
                            href="/"
                            className="flex items-center space-x-3 group"
                        >
                            <div className="p-1.5 bg-white rounded-xl shadow-md transition-transform duration-300 group-hover:scale-105">
                                <img
                                    src="/storage/images/logo.webp"
                                    alt="Wright Finder Motors"
                                    className="h-8 sm:h-10 w-auto object-contain"
                                    onError={(e) => {
                                        (
                                            e.target as HTMLElement
                                        ).style.display = "none";
                                    }}
                                />
                            </div>
                            <div className="hidden sm:block leading-tight">
                                <span className="block text-xs font-black tracking-widest uppercase text-white/95">
                                    Wright Finder
                                </span>
                                <span className="block text-[10px] tracking-widest uppercase text-white/80 font-semibold">
                                    Motors Admin
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Middle: Headline Banner */}
                    <div className="flex-1 max-w-2xl mx-4 sm:mx-8 hidden lg:block">
                        <div className="bg-black/15 backdrop-blur-sm border border-white/15 rounded-2xl px-5 py-2">
                            <div className="flex items-center space-x-2">
                                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                                    <span>Welcome back,</span>
                                    <span className="font-extrabold underline decoration-white/30 decoration-2 underline-offset-4">
                                        WFM
                                    </span>
                                    <span className="text-white/80 font-normal">
                                        |
                                    </span>
                                    <span className="text-amber-200 font-semibold">
                                        {user.name}
                                    </span>
                                </h1>
                            </div>
                            <p className="text-[11px] text-white/85 font-medium mt-0.5 tracking-wide">
                                Dealership management portal & showroom
                                operations
                            </p>
                        </div>
                    </div>

                    {/* Right: Logged User info & Logout Button */}
                    <div className="flex items-center space-x-3">
                        <div className="text-right hidden sm:block">
                            <div className="text-xs font-bold text-white flex items-center justify-end space-x-1.5">
                                <span>{user.name}</span>
                                <span className="text-[10px] font-semibold bg-white/20 text-white uppercase px-1.5 py-0.5 rounded tracking-wider">
                                    Admin
                                </span>
                            </div>
                            <div className="text-[11px] text-white/80 font-medium">
                                {user.email}
                            </div>
                        </div>

                        {/* User Avatar Circle */}
                        <div className="w-9 h-9 rounded-full bg-white text-vivid-red font-bold text-sm flex items-center justify-center shadow-md border-2 border-white/30 uppercase">
                            {user.name ? user.name.charAt(0) : "U"}
                        </div>

                        {/* Quick Exit Button */}
                        <Link
                            href={route("logout")}
                            method="post"
                            as="button"
                            className="hidden sm:inline-flex items-center space-x-1.5 bg-black/25 hover:bg-black/40 text-white text-xs font-semibold px-3 py-2 rounded-xl transition border border-white/20 shadow-sm"
                            title="Log Out"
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
                                    strokeWidth={2}
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                />
                            </svg>
                            <span>Exit</span>
                        </Link>
                    </div>
                </div>

                {/* Mobile Welcome Headline Strip */}
                <div className="lg:hidden px-4 py-1.5 bg-black/15 border-t border-white/10 text-center">
                    <p className="text-xs font-bold text-white">
                        Welcome back, WFM |{" "}
                        <span className="text-amber-200">{user.name}</span>
                    </p>
                    <p className="text-[10px] text-white/80">
                        Dealership management portal & showroom operations
                    </p>
                </div>
            </header>

            {/* Below Header: Sidebar (Fixed screen-fit) + Panel Area (Scrollable) */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Mobile Sidebar Backdrop */}
                {mobileSidebarOpen && (
                    <div
                        onClick={() => setMobileSidebarOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
                    />
                )}

                {/* Left Main Navigation (Screen fit, permanent non-collapsible sub-menu, never scrolls with panel) */}
                <aside
                    className={`fixed lg:static top-0 bottom-0 left-0 z-40 h-full w-64 shrink-0 bg-white border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ${
                        mobileSidebarOpen
                            ? "translate-x-0"
                            : "-translate-x-full lg:translate-x-0"
                    }`}
                >
                    <div className="flex flex-col h-full overflow-hidden">
                        {/* Section Header */}
                        <div className="px-5 py-4 border-b border-purple/30">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                                Main Navigation
                            </span>
                        </div>

                        {/* Navigation Items (Always visible, clean, no collapsible toggles) */}
                        <div className="flex-1 p-3 space-y-1.5 overflow-y-auto">
                            {/* 1. Dashboard */}
                            <Link
                                href={route("dashboard")}
                                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                                    isDashboard
                                        ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                        : "text-black hover:text-black/60 hover:bg-white/10"
                                }`}
                            >
                                <svg
                                    className="w-5 h-5 shrink-0"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                                    />
                                </svg>
                                <span>Dashboard</span>
                            </Link>

                            {/* 2. Buy Section Header (Static, always open) */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"
                                        />
                                    </svg>
                                    <span>Buy</span>
                                </div>

                                {/* Buy Sub-menu Options: Always expanded, direct panels */}
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    {/* View all Car */}
                                    <Link
                                        href={route("admin.cars.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCarsIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isCarsIndex ? "text-white" : "text-vivid-red"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 6h16M4 10h16M4 14h16M4 18h16"
                                            />
                                        </svg>
                                        <span>View all Car</span>
                                    </Link>

                                    {/* Add new Car */}
                                    <Link
                                        href={route("admin.cars.create")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCarsCreate
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isCarsCreate ? "text-white" : "text-emerald-400"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 4v16m8-8H4"
                                            />
                                        </svg>
                                        <span>Add new Car</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 3. Rent Section Header */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                        />
                                    </svg>
                                    <span>Rent</span>
                                </div>

                                {/* Rent Sub-menu Options */}
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    {/* View all Car */}
                                    <Link
                                        href={route("admin.rent.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isRentIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isRentIndex ? "text-white" : "text-vivid-red"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 6h16M4 10h16M4 14h16M4 18h16"
                                            />
                                        </svg>
                                        <span>View all Car</span>
                                    </Link>

                                    {/* Reservation */}
                                    <Link
                                        href={route("admin.reservations.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isReservationsIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isReservationsIndex ? "text-white" : "text-purple"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                                            />
                                        </svg>
                                        <span>Reservation</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 4. Repair (Top of Coupons) */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                    </svg>
                                    <span>Repair</span>
                                </div>

                                {/* Repair Sub-menu */}
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    {/* View All Appointments */}
                                    <Link
                                        href={route("admin.appointments.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isAppointmentsIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isAppointmentsIndex ? "text-white" : "text-purple"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                                            />
                                        </svg>
                                        <span>View All Appointments</span>
                                    </Link>

                                    {/* Calendar */}
                                    <Link
                                        href={route("admin.calendar.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCalendarIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isCalendarIndex ? "text-white" : "text-purple"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                            />
                                        </svg>
                                        <span>Calendar</span>
                                    </Link>
                                    {/* Estimate Requests */}
                                    <Link
                                        href={route("admin.estimates.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isEstimatesIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isEstimatesIndex ? "text-white" : "text-purple"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                            />
                                        </svg>
                                        <span>Estimate Requests</span>
                                    </Link>
                                    {/* Prices & Services */}
                                    <Link
                                        href={route("admin.services.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isServicesIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isServicesIndex ? "text-white" : "text-purple"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                                            />
                                        </svg>
                                        <span>Prices & Services</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 5. Coupons */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                                        />
                                    </svg>
                                    <span>Coupons</span>
                                </div>

                                {/* Rent Sub-menu Options */}
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    {/* Coupons & Offers */}
                                    <Link
                                        href={route("admin.coupons.index")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCouponsIndex
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <svg
                                            className={`w-4 h-4 shrink-0 ${isCouponsIndex ? "text-white" : "text-amber-500"}`}
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                                            />
                                        </svg>
                                        <span>Coupons &amp; Offers</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 6. Expenses & Payments */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                    <span>Expenses &amp; Payments</span>
                                </div>

                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    <Link
                                        href={route(
                                            "admin.finance.allExpenses",
                                        )}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isFinanceAllExpenses
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>All Expenses</span>
                                    </Link>
                                    <Link
                                        href={route("admin.finance.payments")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isFinancePayments
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>Payment</span>
                                    </Link>
                                    <Link
                                        href={route(
                                            "admin.finance.wfmExpenses",
                                        )}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isFinanceWfmExpenses
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>WFM Business Expenses</span>
                                    </Link>
                                    <Link
                                        href={route(
                                            "admin.finance.otherExpenses",
                                        )}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isFinanceOtherExpenses
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>Other Expenses</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 6. Communication */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-black">
                                    <svg
                                        className="w-4 h-4 text-vivid-red shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                                        />
                                    </svg>
                                    <span>Communication</span>
                                </div>

                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    <Link
                                        href={route(
                                            "admin.communication.inboxChat",
                                        )}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCommunicationInboxChat
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>Inbox Chat</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 6b. Car List Reference */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-sm font-bold text-black/80">
                                    <svg
                                        className="w-5 h-5 text-dark-purple"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                        />
                                    </svg>
                                    <span>Car List</span>
                                </div>

                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    <Link
                                        href={route("admin.carList.update")}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isCarListUpdate
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>Update Car List</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 6c. Agreements */}
                            <div className="pt-2">
                                <div className="flex items-center space-x-3 px-3.5 py-2 text-sm font-bold text-black/80">
                                    <svg
                                        className="w-5 h-5 text-dark-purple"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                    </svg>
                                    <span>Agreements</span>
                                </div>

                                <div className="mt-1 ml-4 pl-3 border-l-2 border-purple/40 space-y-1">
                                    <Link
                                        href={route(
                                            "admin.agreements.loanAgreement",
                                        )}
                                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                            isAgreementsLoan
                                                ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                                : "text-black hover:text-black/60 hover:bg-white/10"
                                        }`}
                                    >
                                        <span>Loan Agreement</span>
                                    </Link>
                                </div>
                            </div>

                            {/* 7. Profile */}
                            <div className="pt-2">
                                <Link
                                    href={route("profile.edit")}
                                    className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                                        isProfile
                                            ? "bg-vivid-red text-white shadow-lg shadow-vivid-red/30"
                                            : "text-black hover:text-black/60 hover:bg-white/10"
                                    }`}
                                >
                                    <svg
                                        className="w-5 h-5 shrink-0"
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
                                    <span>Profile</span>
                                </Link>
                            </div>
                        </div>

                        {/* Sidebar Footer: Website link & Log out */}
                        <div className="p-3 border-t border-purple/30 space-y-1">
                            <Link
                                href="/"
                                className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-black hover:text-black/60 transition"
                                title="Public Website"
                            >
                                <svg
                                    className="w-4 h-4 shrink-0 text-black"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                    />
                                </svg>
                                <span>Main Website</span>
                            </Link>

                            <Link
                                href={route("logout")}
                                method="post"
                                as="button"
                                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-500/20 transition text-left"
                            >
                                <svg
                                    className="w-5 h-5 shrink-0 text-rose-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                    />
                                </svg>
                                <span>Log out</span>
                            </Link>
                        </div>
                    </div>
                </aside>

                {/* Right Panel Area (Independent scroll container with screen-fit parent) */}
                <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto bg-slate-50 print:h-auto print:overflow-visible print:bg-white print:p-0">
                    {/* Header bar within panel if passed */}
                    {header && (
                        <div className="shrink-0 bg-white border-b border-gray-200 px-6 py-4 shadow-sm print:hidden">
                            <div className="mx-auto flex items-center justify-between">
                                {header}
                            </div>
                        </div>
                    )}

                    {/* Scrollable content inside the panel */}
                    <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0 print:m-0 print:overflow-visible">
                        <div className="mx-auto print:m-0 print:p-0 print:w-full">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
