import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import RepairHeroSection from "./Repair/RepairHeroSection";
import RepairServicesSection from "./Repair/RepairServicesSection";
import CallToActionSection from "./Home/CallToActionSection";
import { PageProps } from "@/types";
import SeoHead from "@/Components/SeoHead";

export default function Repair({ auth }: PageProps) {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-poppins selection:bg-vivid-red selection:text-white">
            <SeoHead
                title="Auto Repair & Maintenance Services | Wright Finder Motors"
                description="Schedule expert auto repair, diagnostics, and routine vehicle maintenance with certified technicians at Wright Finder Motors."
                canonicalPath="/repair"
            />

            {/* Header */}
            <Header user={auth?.user} />

            {/* Main Page Content */}
            <main className="flex-1">
                <RepairHeroSection />
                <RepairServicesSection />
                <CallToActionSection />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
