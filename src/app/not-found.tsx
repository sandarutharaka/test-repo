import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main
        id="main"
        className="shell flex min-h-[80svh] flex-1 flex-col items-start justify-center pt-28"
      >
        <h1 className="display-section">This page doesn&rsquo;t exist.</h1>
        <p className="lead mt-5 max-w-[46ch]">
          The link may be out of date, or the page may have moved.
        </p>
        <Button href="/" className="mt-9">
          Back to home
        </Button>
      </main>
      <Footer />
    </>
  );
}
