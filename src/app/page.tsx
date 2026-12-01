import { ContactForm } from "@/components/bento/ContactForm";
import { Footer } from "@/components/bento/Footer";
import { HeroBento } from "@/components/bento/HeroBento";
import { Navbar } from "@/components/bento/Navbar";
import { Projects } from "@/components/bento/Projects";
import { SocialGrid } from "@/components/bento/SocialGrid";
import { TechStack } from "@/components/bento/TechStack";
import { Timeline } from "@/components/bento/Timeline";
import { InteractiveTerminal } from "@/components/terminal/InteractiveTerminal";

export default function Home() {
  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        <Navbar />

        <main className="space-y-8">
          {/* Top Hero Bento Split */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7">
              <HeroBento />
            </div>
            <div className="lg:col-span-5 flex flex-col gap-5">
              <SocialGrid />
              <InteractiveTerminal />
            </div>
          </section>

          {/* 01 · Stack */}
          <TechStack />

          {/* 02 · Selected Work */}
          <Projects />

          {/* 03 · Timeline & 04 · Contact */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6">
              <Timeline />
            </div>
            <div className="lg:col-span-6">
              <ContactForm />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
