import { Bubbles } from "@/components/layout/Bubbles";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/** Public pages: shared navigation and footer. /admin has its own shell. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      <Bubbles />
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
