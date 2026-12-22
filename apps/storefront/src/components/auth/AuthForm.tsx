
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";

import { supabase } from "@/lib/supabase/client";

interface AuthFormProps {
  mode: "login" | "signup";
  redirectTo?: string;
}

export default function AuthForm({
  mode,
  redirectTo = "/checkout",
}: AuthFormProps) {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      if (isSignup) {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              phone: phone.trim(),
            },
          },
        });

        if (signupError) {
          throw signupError;
        }

        if (!data.session) {
          setSuccess(
            "Your account has been created. Please check your email to confirm your account before logging in.",
          );
          return;
        }
      } else {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) {
          throw loginError;
        }
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-9 text-center">
        <Link
          href="/"
          className="inline-block text-3xl font-black tracking-[-0.09em]"
        >
          KOMPLEX<span className="text-accent">.</span>
        </Link>

        <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-muted">
          STYLE WITHOUT LIMITS
        </p>

        <h1 className="mt-9 text-2xl font-semibold tracking-tight sm:text-3xl">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          {isSignup
            ? "Join KOMPLEX and enjoy a seamless shopping experience."
            : "Sign in to continue shopping and manage your orders."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {isSignup && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-xs font-semibold"
                >
                  First name
                </label>

                <input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="First name"
                  className="h-12 w-full border border-border bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-xs font-semibold"
                >
                  Last name
                </label>

                <input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Last name"
                  className="h-12 w-full border border-border bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-xs font-semibold"
              >
                Phone number
              </label>

              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Phone number"
                className="h-12 w-full border border-border bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
              />
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-semibold"
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="h-12 w-full border border-border bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-xs font-semibold"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="h-12 w-full border border-border bg-surface px-4 pr-12 text-sm outline-none transition-colors focus:border-accent"
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {isSignup && (
            <p className="mt-2 text-xs text-muted">
              Password must contain at least 6 characters.
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="border border-border bg-surface-muted px-4 py-3 text-sm leading-6"
          >
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex h-12 w-full items-center justify-center gap-2 bg-foreground px-5 text-xs font-semibold tracking-[0.14em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              PLEASE WAIT...
            </>
          ) : (
            <>
              {isSignup ? "CREATE ACCOUNT" : "SIGN IN"}
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        {isSignup ? "Already have an account?" : "New to KOMPLEX?"}{" "}
        <Link
          href={
            isSignup
              ? `/login?next=${encodeURIComponent(redirectTo)}`
              : `/signup?next=${encodeURIComponent(redirectTo)}`
          }
          className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-accent"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>

      <div className="mt-8 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-muted transition-colors hover:text-accent"
        >
          ← CONTINUE SHOPPING
        </Link>
      </div>
    </div>
  );
}
