import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GalleryPageContent from "@/components/GalleryPageContent";

export const metadata = {
  title: "Gallery — FURUSATO",
  description: "Moments from the room at FURUSATO — the counter, the plates, the quiet.",
};

export default function GalleryPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ink pt-32 md:pt-40 pb-28">
        <GalleryPageContent />
      </main>
      <Footer />
    </>
  );
}
