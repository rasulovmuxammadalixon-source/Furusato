import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import About from "@/components/About";
import SignatureMenu from "@/components/SignatureMenu";
import Experience from "@/components/Experience";
import Gallery from "@/components/Gallery";
import ReservationCTA from "@/components/ReservationCTA";
import Location from "@/components/Location";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Intro />
        <About />
        <SignatureMenu />
        <Experience />
        <Gallery />
        <ReservationCTA />
        <Location />
      </main>
      <Footer />
    </>
  );
}
