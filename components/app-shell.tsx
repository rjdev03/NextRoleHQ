
"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  Command,
  LayoutDashboard,
  Menu,
  Settings,
  X,
} from "lucide-react";

import { useSession } from "@/lib/auth/auth-client";
import SignOutButton from "@/components/sign-out-btn";
import ThemeToggle from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigationItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Applications",
    href: "/dashboard/applications",
    icon: BriefcaseBusiness,
    exact: false,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    exact: false,
  },
];

const secondaryItems = [
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

function Brand() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
        <Command className="size-5" strokeWidth={2.5} />
      </span>

      <span className="flex min-w-0 flex-col">
        <span className="text-[15px] font-bold tracking-tight text-foreground">
          NextRoleHQ
        </span>
        <span className="text-[10px] font-medium tracking-[0.13em] text-muted-foreground uppercase">
          Career workspace
        </span>
      </span>
    </Link>
  );
}

function NavigationLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="space-y-1">
        <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
          Workspace
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon;

          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon
                className={`size-4.25 shrink-0 ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground"
                }`}
                strokeWidth={isActive ? 2.3 : 1.8}
              />

              <span>{item.label}</span>

              {isActive && (
                <span className="ml-auto size-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 space-y-1">
        <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
          Preferences
        </p>

        {secondaryItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className="size-4.25" strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Keep the server and initial client render identical.
  const userName = isMounted
    ? session?.user?.name || "Account"
    : "Account";

  const userEmail = isMounted
    ? session?.user?.email || ""
    : "";

  const initials = userName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentPage =
    [...navigationItems, ...secondaryItems].find((item) =>
      item.href === "/dashboard"
        ? pathname === item.href
        : pathname === item.href ||
          pathname.startsWith(`${item.href}/`)
    )?.label || "Workspace";

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const menuButton = menuButtonRef.current;
    const previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;

      if (!dialog) return;

      const focusableElements = dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (!firstElement || !lastElement) {
        event.preventDefault();
        return;
      }

      if (
        event.shiftKey &&
        (activeElement === firstElement || !dialog.contains(activeElement))
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === lastElement || !dialog.contains(activeElement))
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = previousBodyOverflow;

      if (menuButton?.isConnected) {
        menuButton.focus();
      }
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-63 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-19 items-center border-b border-sidebar-border px-6">
          <Brand />
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-7">
          <NavigationLinks pathname={pathname} />

          <div className="mt-auto pt-8">
            <div className="overflow-hidden rounded-2xl border border-sidebar-border bg-accent/50 p-4">
              <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BriefcaseBusiness className="size-4" />
              </div>

              <p className="text-xs font-semibold text-foreground">
                Your next opportunity starts here.
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Keep your career search organized and moving forward.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar className="size-9">
              <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                {initials || "NR"}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {userName}
              </p>
              <p className="truncate text-[10px] text-muted-foreground">
                {userEmail}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main application area */}
      <div className="min-h-screen lg:pl-63">
        <header className="sticky top-0 z-30 flex h-19 items-center justify-between border-b border-border/80 bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              ref={menuButtonRef}
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-dialog"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="size-5" />
            </Button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Workspace
              </p>
              <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {currentPage}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-10 gap-2 rounded-xl px-2 sm:px-3"
                    aria-label="Open account menu"
                  >
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                        {initials || "NR"}
                      </AvatarFallback>
                    </Avatar>

                    <span className="hidden max-w-28 truncate text-xs font-semibold sm:block">
                      {userName}
                    </span>

                    <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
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
                        {userEmail}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />
                <SignOutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9 lg:py-9">
          {children}
        </main>
      </div>

      {/* Accessible mobile navigation dialog */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0 cursor-default bg-slate-950/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />

          <aside
            ref={dialogRef}
            id="mobile-navigation-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute inset-y-0 left-0 flex w-[min(300px,85vw)] flex-col border-r border-sidebar-border bg-sidebar shadow-2xl"
          >
            <div className="flex h-19 items-center justify-between border-b border-sidebar-border px-5">
              <Brand />

              <Button
                ref={closeButtonRef}
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-7">
              <NavigationLinks
                pathname={pathname}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>

            <div className="border-t border-sidebar-border p-4">
              <div className="flex items-center gap-3 px-2 py-2">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                    {initials || "NR"}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {userName}
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {userEmail}
                  </p>
                </div>

                <div className="ml-auto">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
