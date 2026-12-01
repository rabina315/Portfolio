import type { Metadata } from "next";
import { BlogSection } from "@/components/bento/BlogSection";
import { Footer } from "@/components/bento/Footer";
import { Navbar } from "@/components/bento/Navbar";

export const metadata: Metadata = {
  title: "Writing | Rabina Dahal",
  description:
    "Notes on software engineering, backend systems, cloud deployment, and building products.",
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(54,249,179,0.1),transparent_70%),#050507]">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        <Navbar />
        <main className="space-y-8 pt-8">
          <BlogSection />
        </main>
        <Footer />
      </div>
    </div>
  );
}
