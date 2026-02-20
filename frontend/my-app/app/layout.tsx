import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Auditor Fiscal IA | Gestión de gastos y auditoría contable",
  description:
    "Plataforma SaaS de gestión de gastos y auditoría contable para PyMEs y contadores en Argentina.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background antialiased`}
      >
        <div className="min-h-screen">
          <AppSidebar />
          <div className="pl-64">
            <AppHeader />
            <main className="p-8">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
