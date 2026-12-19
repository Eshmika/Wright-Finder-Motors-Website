import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import ServicesSection from "./Home/ServicesSection";
import CallToActionSection from "./Home/CallToActionSection";
import { PageProps } from "@/types";
import SeoHead from "@/Components/SeoHead";

export default function Home({ auth }: PageProps) {
    return (
        <div className="min-h-screen flex flex-col bg-white text-gray-800 font-poppins selection:bg-vivid-red selection:text-white">
            <SeoHead
                title="Wright Finder Motors | Buy, Rent & Repair Quality Vehicles"
                description="Explore certified pre-owned cars for sale, flexible vehicle rentals, and trusted auto repair services at Wright Finder Motors."
                canonicalPath="/"
            />

            {/* Header */}
            <Header user={auth.user} />

            {/* Main Page Sections */}
            <main className="flex-1">
                <ServicesSection />
                <CallToActionSection />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
