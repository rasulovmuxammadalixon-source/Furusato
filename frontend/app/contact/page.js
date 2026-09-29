import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactPageContent from "@/components/ContactPageContent";

export const metadata = {
  title: "Contact — FURUSATO",
  description: "Visit FURUSATO in Tashkent. Address, hours, phone and Instagram.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ink pt-32 md:pt-40 pb-28">
        <ContactPageContent />
      </main>
      <Footer />
    </>
  );
}
