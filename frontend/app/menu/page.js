import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MenuList from "@/components/MenuList";

export const metadata = {
  title: "Menu — FURUSATO",
  description: "Japanese cuisine, thoughtfully prepared. The full FURUSATO menu.",
};

export default function MenuPage() {
  return (
    <>
      <Navbar />
      <main className="bg-ink pt-32 md:pt-40 pb-28">
        <MenuList />
      </main>
      <Footer />
    </>
  );
}
