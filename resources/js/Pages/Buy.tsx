import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import BuyHeroSection from "./Buy/BuyHeroSection";
import VehicleCatalog from "./Buy/VehicleCatalog";
import CallToActionSection from "./Home/CallToActionSection";
import { PageProps } from "@/types";
import SeoHead from "@/Components/SeoHead";

export default function Buy({ auth }: PageProps) {
    return (
        <div className="min-h-screen flex flex-col bg-white text-gray-800 font-poppins selection:bg-vivid-red selection:text-white">
            <SeoHead
                title="Buy Certified Used Vehicles | Wright Finder Motors"
                description="Browse inspected, certified pre-owned cars, SUVs, and trucks for sale at Wright Finder Motors. Transparent pricing and financing options available."
                canonicalPath="/buy"
            />

            {/* Header */}
            <Header user={auth?.user} />

            {/* Main Page Sections */}
            <main className="flex-1">
                {/* <BuyHeroSection /> */}
                <VehicleCatalog />
                <CallToActionSection />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
