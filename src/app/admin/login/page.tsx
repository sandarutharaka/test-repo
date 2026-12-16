import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { getMember } from "@/server/session";

export const metadata: Metadata = { title: "Sign in" };

/** Already signed in: go straight to the dashboard. Renders nothing. */
async function SkipIfSignedIn() {
  if (await getMember()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <>
      <Suspense fallback={null}>
        <SkipIfSignedIn />
      </Suspense>
      <LoginScreen />
    </>
  );
}
