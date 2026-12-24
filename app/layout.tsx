
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans } from "next/font/google";

import "./globals.css";

import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/navbar";

const notoSansHeading = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NextRoleHQ | Your Career Search, Under Control",
    template: "%s | NextRoleHQ",
  },
  description:
    "NextRoleHQ is your personal career management workspace. Organize job applications, track interviews, manage follow-ups, and stay on top of your career opportunities.",
  applicationName: "NextRoleHQ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#1b2233" },
  ],
};

const themeInitializationScript = `
  (function () {
    try {
      var storedTheme = localStorage.getItem("nextrolehq-theme");
      var systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      var theme = storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : systemPrefersDark ? "dark" : "light";

      document.documentElement.classList.toggle("dark", theme === "dark");
    } catch (error) {
      document.documentElement.classList.remove("dark");
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        notoSansHeading.variable
      )}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: themeInitializationScript,
          }}
        />
      </head>

      <body className="min-h-full overflow-x-hidden bg-background font-sans text-foreground">
        <ThemeProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              className:
                "border border-border bg-card text-card-foreground shadow-lg",
            }}
          />

          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
