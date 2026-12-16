import type { Metadata } from "next";
import { EmptyPage } from "@/components/layout/EmptyPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  // Remove once this page has real content.
  robots: { index: false, follow: true },
};

export default function Page() {
  return <EmptyPage />;
}
