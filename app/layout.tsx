import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kept Recipes",
  description: "Pull a clean recipe out of any link — no life story, no ads.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${sourceSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-paper font-sans text-ink antialiased">
        <header className="border-b border-line">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 sm:px-0">
            <Link
              href="/"
              className="font-display text-lg font-semibold tracking-tight text-ink"
            >
              Kept Recipes
            </Link>
            <nav className="flex items-center gap-5 text-sm">
              <Link href="/" className="text-ink-muted transition hover:text-ink">
                Import
              </Link>
              <Link
                href="/saved"
                className="text-ink-muted transition hover:text-ink"
              >
                Saved
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
