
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
import { signUp } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import {
  Loader2,
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

export default function SignUp() {
  const [name, setName] = useState("");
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
      const result = await signUp.email({ name, email, password });

      if (result.error) {
        const message = result.error.message ?? "Failed to sign up";
        setError(message);
        toast.error(message);
      } else {
        toast.success("Account created successfully!");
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
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_15%,var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="pointer-events-none absolute -left-32 bottom-1/4 -z-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl shadow-slate-950/10 lg:grid-cols-[0.9fr_1fr]">
        <Card className="order-2 rounded-none border-0 bg-card shadow-none lg:order-1">
          <CardHeader className="px-6 pb-4 pt-10 sm:px-10 sm:pt-12">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary lg:hidden">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Get started
            </p>

            <CardTitle className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Create your workspace
            </CardTitle>

            <CardDescription className="mt-2 text-sm leading-6 text-muted-foreground">
              Set up your account and bring your career search into focus.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4 px-6 sm:px-10">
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
                  htmlFor="name"
                  className="text-sm font-medium text-foreground"
                >
                  Full name
                </Label>

                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12 rounded-xl border-border bg-background px-4 text-sm shadow-none focus-visible:ring-primary/25"
                />
              </div>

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
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  Password
                </Label>

                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="h-12 rounded-xl border-border bg-background px-4 text-sm shadow-none focus-visible:ring-primary/25"
                />

                <p className="text-xs text-muted-foreground">
                  Use at least 8 characters.
                </p>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-5 px-6 pb-10 pt-7 sm:px-10 sm:pb-12">
              <Button
                type="submit"
                className="h-12 w-full rounded-xl text-sm font-semibold shadow-md shadow-primary/15"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </span>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/sign-in"
                  className="font-semibold text-primary transition-colors hover:text-primary/80"
                >
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>

        <section className="relative order-1 hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:order-2 lg:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.24),transparent_36%),linear-gradient(145deg,#101d36,#0b1220_72%)]" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <BriefcaseBusiness className="h-5 w-5 text-cyan-300" />
              </div>
              <span className="text-lg font-semibold tracking-tight">
                NextRoleHQ
              </span>
            </div>

            <div className="mt-24 max-w-sm">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
                <Sparkles className="h-4 w-4" />
                A clearer way forward
              </p>

              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
                Turn your job search into a plan.
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-300">
                Track the details, organize the stages, and keep your attention
                on the next action that matters.
              </p>
            </div>
          </div>

          <div className="relative text-xs text-slate-400">
            Your career search, under control.
          </div>

          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-48 w-48 rounded-full border border-white/10" />
        </section>
      </div>
    </main>
  );
}
