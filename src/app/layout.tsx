import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Asher CRM — Prospecção B2B Indústria",
  description: "CRM de prospecção B2B para indústria",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-border bg-panel">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
              <Link href="/" className="text-lg font-bold tracking-tight">
                Asher <span className="text-accent">CRM</span>
              </Link>
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/" className="hover:text-accent">
                  Dashboard
                </Link>
                <Link href="/leads" className="hover:text-accent">
                  Leads
                </Link>
                <Link href="/leads/new" className="btn btn-primary">
                  + Novo lead
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
