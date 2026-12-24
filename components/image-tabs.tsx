"use client";

import { useState } from "react";
import Image from "next/image";
import {
  LayoutGrid,
  Target,
  Kanban,
} from "lucide-react";

import { useTheme } from "@/components/theme-provider";

const tabs = [
  {
    id: "organize",
    label: "Organize Applications",
    icon: LayoutGrid,
    lightImage: "/hero-images/hero1-light.png",
    darkImage: "/hero-images/hero1-dark.png",
    alt: "NextRoleHQ applications overview",
  },
  {
    id: "hired",
    label: "Get Hired Faster",
    icon: Target,
    lightImage: "/hero-images/hero2-light.png",
    darkImage: "/hero-images/hero2-dark.png",
    alt: "NextRoleHQ career analytics dashboard",
  },
  {
    id: "boards",
    label: "Visual Kanban Boards",
    icon: Kanban,
    lightImage: "/hero-images/hero3-light.png",
    darkImage: "/hero-images/hero3-dark.png",
    alt: "NextRoleHQ visual Kanban application board",
  },
] as const;

export default function ImageTabs() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>(
    "organize"
  );

  const { theme } = useTheme();

  const activeImage = tabs.find((tab) => tab.id === activeTab)!;
  const Icon = activeImage.icon;

  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex justify-start overflow-x-auto px-2 pb-2 sm:justify-center sm:pb-0">
          <div
            role="tablist"
            aria-label="NextRoleHQ features"
            className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/70 p-1.5 shadow-inner"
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
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 sm:px-5 sm:text-sm ${
                    isActive
                      ? "bg-background text-foreground shadow-sm ring-1 ring-border/70"
                      : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                  }`}
                >
                  <TabIcon
                    className={`h-4 w-4 ${
                      isActive ? "text-primary" : ""
                    }`}
                  />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="hero-tab-panel"
          role="tabpanel"
          aria-labelledby={`hero-tab-${activeTab}`}
          className="overflow-hidden rounded-xl border border-border/80 bg-background shadow-2xl shadow-slate-950/10 sm:rounded-2xl"
        >
          <div className="flex items-center gap-3 border-b border-border/70 bg-muted/50 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>

            <div className="mx-auto flex items-center gap-2 rounded-md border border-border/60 bg-background/80 px-3 py-1 text-[10px] font-medium text-muted-foreground sm:text-xs">
              <Icon className="h-3.5 w-3.5 text-primary" />
              NextRoleHQ
            </div>

            <div className="w-10" />
          </div>

          <div className="relative aspect-12/9 w-full overflow-hidden bg-muted sm:aspect-16/10">
            <Image
              key={`${activeTab}-${theme}`}
              src={theme === "dark" ? activeImage.darkImage : activeImage.lightImage}
              alt={activeImage.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1152px"
              className="object-cover object-top"
            />
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          A clearer view of your career search, all in one workspace.
        </p>
      </div>
    </section>
  );
}
