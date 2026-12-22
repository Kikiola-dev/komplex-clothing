
import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your KOMPLEX CLOTHING account.",
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const requestedDestination = params.next;

  const redirectTo =
    requestedDestination?.startsWith("/") &&
    !requestedDestination.startsWith("//") &&
    !requestedDestination.startsWith("/\\")
      ? requestedDestination
      : "/checkout";

  return <AuthForm mode="login" redirectTo={redirectTo} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16 sm:px-8">
      <Suspense
        fallback={
          <p className="text-sm text-muted">Loading sign in...</p>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
