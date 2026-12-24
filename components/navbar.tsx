"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import SignOutButton from "@/components/sign-out-btn";
import ThemeToggle from "@/components/theme-toggle";
import { useSession } from "@/lib/auth/auth-client";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Dashboard routes have their own authenticated application shell.
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const userName = session?.user?.name || "Account";
  const initials = userName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <nav className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-360 items-center justify-between px-4 sm:px-6 lg:px-9">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20 transition-transform group-hover:scale-105">
            <BriefcaseBusiness className="size-4.5" strokeWidth={2.3} />
          </span>

          <span className="text-lg font-bold tracking-tight text-foreground">
            NextRole<span className="text-primary">HQ</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {session?.user ? (
            <>
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="hidden rounded-xl px-4 sm:inline-flex"
                >
                  Open workspace
                  <ArrowRight className="ml-1 size-4" />
                </Button>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Open account menu"
                      className="rounded-full"
                    >
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                          {initials || "NR"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />

                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-foreground">
                          {userName}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {session.user.email}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>

                  <SignOutButton />
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-xl px-3 font-semibold"
                >
                  Sign in
                </Button>
              </Link>

              <Link href="/sign-up">
                <Button
                  type="button"
                  className="rounded-xl px-4 font-semibold shadow-sm shadow-primary/15"
                >
                  Get started
                  <ArrowRight className="ml-1 size-4" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
