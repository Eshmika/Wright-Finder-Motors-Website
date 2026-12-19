import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import RentVehicleCatalog from "./Rent/RentVehicleCatalog";
import CallToActionSection from "./Home/CallToActionSection";
import { PageProps } from "@/types";
import SeoHead from "@/Components/SeoHead";

export default function Rent({ auth }: PageProps) {
    return (
        <div className="min-h-screen flex flex-col bg-white text-gray-800 font-poppins selection:bg-vivid-red selection:text-white">
            <SeoHead
                title="Rent Quality Vehicles | Wright Finder Motors"
                description="Reserve reliable, well-maintained rental cars at affordable daily and weekly rates from Wright Finder Motors."
                canonicalPath="/rent"
            />

            {/* Header */}
            <Header user={auth?.user} />

            {/* Main Page Sections */}
            <main className="flex-1">
                <RentVehicleCatalog />
                <CallToActionSection />
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
