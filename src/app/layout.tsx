import type { Metadata } from "next";
import { Figtree, Sora } from "next/font/google";
import AppShell from "@/components/layout/AppShell";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Sora({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: { default: "ASRON SpaceWatch", template: "%s | ASRON SpaceWatch" },
  description: "Space news, launches, events and African space intelligence from ASRON.",
};

// Runs before paint so the saved theme applies without a flash. Dark is the default.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t!=='light')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-sans antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
