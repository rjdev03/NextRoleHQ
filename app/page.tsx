
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BriefcaseBusiness,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Zap,
  ChartNoAxesCombined,
  Layers3,
  Target,
} from "lucide-react";
import ImageTabs from "@/components/image-tabs";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "One clear view of every opportunity",
    description:
      "Keep company details, roles, links, notes, and application activity together instead of scattered across tabs and documents.",
  },
  {
    icon: Layers3,
    title: "A workflow that moves with you",
    description:
      "Organize applications into stages that reflect your process, from the first application to interviews and final decisions.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Progress you can actually see",
    description:
      "Understand how your search is moving, spot where opportunities are getting stuck, and decide what deserves your attention next.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-background text-foreground">
      <main className="w-full min-w-0">
        <section className="relative isolate w-full min-w-0 overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-155 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-primary/12 via-background to-background" />
          <div className="pointer-events-none absolute -right-40 top-24 -z-10 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
            <div className="mx-auto w-full max-w-4xl text-center">
              <div className="mb-6 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-card/75 px-3 py-2 text-[10px] font-semibold tracking-wide text-primary shadow-sm backdrop-blur sm:mb-7 sm:px-4 sm:text-sm">
                <Sparkles className="size-4 shrink-0" />
                <span>YOUR PERSONAL CAREER MANAGEMENT WORKSPACE</span>
              </div>

              <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Your career search,
                <span className="block bg-linear-to-r from-primary via-blue-500 to-cyan-500 bg-clip-text pb-2 text-transparent">
                  under control.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:mt-7 sm:text-lg sm:leading-8">
                Bring every application and opportunity into one calm, organized
                workspace. Stay on top of your next steps and make your job
                search feel manageable again.
              </p>

              <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row">
                <Button
                  nativeButton={false}
                  size="lg"
                  className="h-12 w-full px-6 text-sm font-semibold shadow-lg shadow-primary/20 sm:w-auto"
                  render={<Link href="/sign-up" />}
                >
                  Get started for free
                  <ArrowRight className="ml-2 size-4" />
                </Button>

                <Button
                  nativeButton={false}
                  size="lg"
                  variant="outline"
                  className="h-12 w-full border-border/80 bg-card/70 px-6 text-sm font-semibold sm:w-auto"
                  render={<Link href="/sign-in" />}
                >
                  Sign in to your workspace
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-[11px] font-medium text-muted-foreground sm:mt-7 sm:gap-x-6 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-emerald-500" />
                  Free to get started
                </span>
                <span className="inline-flex items-center gap-2">
                  <Zap className="size-4 shrink-0 text-amber-500" />
                  Simple setup
                </span>
                <span className="inline-flex items-center gap-2">
                  <Target className="size-4 shrink-0 text-primary" />
                  Built for focused progress
                </span>
              </div>
            </div>

            <div className="mx-auto mt-12 w-full max-w-6xl min-w-0 rounded-2xl border border-border/70 bg-card/70 p-1.5 shadow-2xl shadow-slate-950/10 backdrop-blur sm:mt-20 sm:rounded-3xl sm:p-3">
              <div className="w-full min-w-0 overflow-hidden rounded-xl border border-border/60 bg-background sm:rounded-2xl">
                <ImageTabs />
              </div>
            </div>
          </div>
        </section>

        <section className="w-full min-w-0 border-t border-border/70 bg-card/35 py-14 sm:py-28">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-16">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                A more intentional job search
              </p>

              <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Less juggling. More forward motion.
              </h2>

              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Everything you need to keep your search structured, visible, and
                moving in the right direction.
              </p>
            </div>

            <div className="mx-auto grid w-full max-w-6xl min-w-0 gap-4 md:grid-cols-3 sm:gap-5">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className="group min-w-0 rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 sm:p-8"
                  >
                    <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground sm:mb-7">
                      <Icon className="size-5" />
                    </div>

                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      0{index + 1}
                    </p>

                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mx-auto mt-12 flex w-full max-w-5xl min-w-0 flex-col items-start justify-between gap-6 rounded-2xl border border-primary/15 bg-primary/5 p-6 sm:mt-16 sm:flex-row sm:items-center sm:p-9">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <TrendingUp className="size-4 shrink-0" />
                  Make your next move count
                </div>

                <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  Give your job search a place to work from.
                </h3>

                <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                  Start organizing your opportunities with NextRoleHQ.
                </p>
              </div>

              <Button
                nativeButton={false}
                size="lg"
                className="w-full shrink-0 sm:w-auto"
                render={<Link href="/sign-up" />}
              >
                Create your workspace
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
