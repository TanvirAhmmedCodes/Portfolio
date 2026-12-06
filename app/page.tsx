import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TechMarquee from "@/components/TechMarquee";
import Projects from "@/components/Projects";
import InteractiveShowcase from "@/components/InteractiveShowcase";
import About from "@/components/About";
import Achievements from "@/components/Achievements";
import Skills from "@/components/Skills";
import GithubActivity from "@/components/GithubActivity";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import AudioExperiencePrompt from "@/components/AudioExperiencePrompt";
import BackToTop from "@/components/BackToTop";
import InteractiveTerminal from "@/components/InteractiveTerminal";
import AmbientCanvas from "@/components/ui/AmbientCanvas";
import CursorAura from "@/components/ui/CursorAura";
import ScrollProgressHUD from "@/components/ui/ScrollProgressHUD";
import NeuralOverdrive from "@/components/ui/NeuralOverdrive";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#08090B] text-[#F2F1ED] selection:bg-[#00D9FF] selection:text-[#08090B] relative">
      <AmbientCanvas />
      <NeuralOverdrive />
      <CursorAura />
      <ScrollProgressHUD />
      <Navbar />
      <main id="main-content" className="relative z-10">
        <Hero />
        <TechMarquee />
        <Projects />
        <InteractiveShowcase />
        <About />
        <Achievements />
        <Skills />
        <GithubActivity />
        <Contact />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <InteractiveTerminal />
      <BackToTop />
      <AudioExperiencePrompt />
    </div>
  );
}
