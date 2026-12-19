import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import ContactHeroSection from "./Contact/ContactHeroSection";
import ContactContentSection from "./Contact/ContactContentSection";
import CallToActionSection from "./Home/CallToActionSection";
import { PageProps } from "@/types";
import SeoHead from "@/Components/SeoHead";

export default function Contact({ auth }: PageProps) {
    return (
        <div className="min-h-screen flex flex-col bg-white text-gray-800 font-poppins selection:bg-vivid-red selection:text-white">
            <SeoHead
                title="Contact Wright Finder Motors | Sales, Rentals & Service"
                description="Get in touch with Wright Finder Motors for vehicle sales, car rentals, repair estimates, or customer support."
                canonicalPath="/contact"
            />

            {/* Header */}
            <Header user={auth?.user} />

            {/* Main Page Sections */}
            <main className="flex-1">
                <ContactHeroSection />
                <ContactContentSection />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
