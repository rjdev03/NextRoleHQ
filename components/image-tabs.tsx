"use client";

import { useState } from "react";
import Image from "next/image";
import { LayoutGrid, Target, Kanban } from "lucide-react";

import { useTheme } from "@/components/theme-provider";

const tabs = [
  {
    id: "organize",
    label: "Organize Applications",
    mobileLabel: "Organize",
    icon: LayoutGrid,
    lightImage: "/hero-images/hero1-light.png",
    darkImage: "/hero-images/hero1-dark.png",
    alt: "NextRoleHQ applications overview",
  },
  {
    id: "hired",
    label: "Get Hired Faster",
    mobileLabel: "Analytics",
    icon: Target,
    lightImage: "/hero-images/hero2-light.png",
    darkImage: "/hero-images/hero2-dark.png",
    alt: "NextRoleHQ career analytics dashboard",
  },
  {
    id: "boards",
    label: "Visual Kanban Boards",
    mobileLabel: "Boards",
    icon: Kanban,
    lightImage: "/hero-images/hero3-light.png",
    darkImage: "/hero-images/hero3-dark.png",
    alt: "NextRoleHQ visual Kanban application board",
  },
] as const;

export default function ImageTabs() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>(
    "organize",
  );

  const { theme } = useTheme();

  const activeImage = tabs.find((tab) => tab.id === activeTab)!;
  const Icon = activeImage.icon;

  return (
    <section className="w-full min-w-0 py-4 sm:py-10">
      <div className="mx-auto w-full min-w-0 max-w-5xl">
        <div className="mb-5 w-full px-2 sm:mb-7 sm:px-0">
          <div
            role="tablist"
            aria-label="NextRoleHQ features"
            className="grid w-full grid-cols-3 items-center gap-1 rounded-xl border border-border/80 bg-muted/70 p-1 shadow-inner sm:mx-auto sm:flex sm:w-fit sm:gap-1.5 sm:p-1.5"
          >
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`hero-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls="hero-tab-panel"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 py-2.5 text-[11px] font-semibold transition-all duration-200 sm:gap-2 sm:whitespace-nowrap sm:px-5 sm:text-sm ${
                    isActive
                      ? "bg-background text-foreground shadow-sm ring-1 ring-border/70"
                      : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                  }`}
                >
                  <TabIcon
                    className={`size-3.5 shrink-0 sm:size-4 ${
                      isActive ? "text-primary" : ""
                    }`}
                  />
                  <span className="truncate sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="hero-tab-panel"
          role="tabpanel"
          aria-labelledby={`hero-tab-${activeTab}`}
          className="w-full min-w-0 overflow-hidden rounded-xl border border-border/80 bg-background shadow-2xl shadow-slate-950/10 sm:rounded-2xl"
        >
          <div className="flex items-center gap-2 border-b border-border/70 bg-muted/50 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-400 sm:size-2.5" />
              <span className="size-2 rounded-full bg-amber-400 sm:size-2.5" />
              <span className="size-2 rounded-full bg-emerald-400 sm:size-2.5" />
            </div>

            <div className="mx-auto flex min-w-0 items-center gap-2 rounded-md border border-border/60 bg-background/80 px-2.5 py-1 text-[10px] font-medium text-muted-foreground sm:px-3 sm:text-xs">
              <Icon className="size-3.5 shrink-0 text-primary" />
              <span>NextRoleHQ</span>
            </div>

            <div className="w-8 shrink-0 sm:w-10" />
          </div>

          <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
            <Image
              key={`${activeTab}-${theme}`}
              src={
                theme === "dark"
                  ? activeImage.darkImage
                  : activeImage.lightImage
              }
              alt={activeImage.alt}
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1152px) 90vw, 1152px"
              className="object-cover object-top"
            />
          </div>
        </div>

        <p className="mt-3 px-2 text-center text-[11px] text-muted-foreground sm:mt-4 sm:text-xs">
          A clearer view of your career search, all in one workspace.
        </p>
      </div>
    </section>
  );
}
