
"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth/auth-client";
import {
  Loader2,
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn.email({ email, password });

      if (result.error) {
        const message = result.error.message ?? "Failed to sign in";
        setError(message);
        toast.error(message);
      } else {
        toast.success("Welcome back!");
        router.push("/dashboard");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error has occurred.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_20%,var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="pointer-events-none absolute -right-32 top-1/4 -z-10 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl shadow-slate-950/10 lg:grid-cols-[1fr_0.9fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(59,130,246,0.35),transparent_38%),linear-gradient(145deg,#101d36,#0b1220_72%)]" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <BriefcaseBusiness className="h-5 w-5 text-blue-300" />
              </div>
              <span className="text-lg font-semibold tracking-tight">
                NextRoleHQ
              </span>
            </div>

            <div className="mt-24 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-300">
                Your career search, under control.
              </p>

              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
                Pick up where your next opportunity begins.
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-300">
                Keep your applications, follow-ups, and progress in one
                dedicated workspace.
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Your workspace is ready when you are.
          </div>

          <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-48 w-48 rounded-full border border-white/10" />
        </section>

        <Card className="rounded-none border-0 bg-card shadow-none">
          <CardHeader className="px-6 pb-4 pt-10 sm:px-10 sm:pt-14">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary lg:hidden">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Welcome back
            </p>

            <CardTitle className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Sign in to NextRoleHQ
            </CardTitle>

            <CardDescription className="mt-2 text-sm leading-6 text-muted-foreground">
              Continue organizing your career opportunities and next steps.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5 px-6 sm:px-10">
              {error && (
                <div
                  className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/10 p-3.5 text-sm font-medium text-destructive"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-foreground"
                >
                  Email address
                </Label>

                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 rounded-xl border-border bg-background px-4 text-sm shadow-none focus-visible:ring-primary/25"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-foreground"
                  >
                    Password
                  </Label>
                </div>

                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="h-12 rounded-xl border-border bg-background px-4 text-sm shadow-none focus-visible:ring-primary/25"
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-5 px-6 pb-10 pt-7 sm:px-10 sm:pb-14">
              <Button
                type="submit"
                className="h-12 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/15"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  href="/sign-up"
                  className="font-semibold text-primary transition-colors hover:text-primary/80"
                >
                  Create one
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
