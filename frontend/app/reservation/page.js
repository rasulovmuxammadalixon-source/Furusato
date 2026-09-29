import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReservationPageContent from "@/components/ReservationPageContent";

export const metadata = {
  title: "Reserve a Table — FURUSATO",
  description: "Reserve your table at FURUSATO. Reservations recommended.",
};

export default function ReservationPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ink pt-32 md:pt-40 pb-28 min-h-screen">
        <ReservationPageContent />
      </main>
      <Footer />
    </>
  );
}
