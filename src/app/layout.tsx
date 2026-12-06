import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Krishi AI — Multimodal Crop Disease Detection & Advisory System",
  description:
    "GenAI-powered crop leaf visual assessment, Open-Meteo weather context, and ICAR/KVK RAG agricultural advisory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
          Krishi AI • Decision-Support Prototype • Always verify chemical treatments with local
          KVK / Agriculture Officers.
        </footer>
      </body>
    </html>
  );
}
