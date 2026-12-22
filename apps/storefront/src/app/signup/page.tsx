
import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your KOMPLEX CLOTHING customer account.",
};

interface SignupPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const requestedDestination = params.next;

  const redirectTo =
    requestedDestination?.startsWith("/") &&
    !requestedDestination.startsWith("//") &&
    !requestedDestination.startsWith("/\\")
      ? requestedDestination
      : "/checkout";

  return <AuthForm mode="signup" redirectTo={redirectTo} />;
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16 sm:px-8">
      <Suspense
        fallback={
          <p className="text-sm text-muted">Loading sign up...</p>
        }
      >
        <SignupContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
