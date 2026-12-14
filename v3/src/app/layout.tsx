import type { Metadata } from "next";
import localFont from "next/font/local";
import "./style.css";

const figtree = localFont({ src: "./figtree-latin.woff2", weight: "300 900", display: "swap" });

export const metadata: Metadata = {
  icons: { icon: "/favicon.ico?v=frog2" },
  title: { default: "Jaimin Jariwala", template: "%s — Jaimin Jariwala" },
  description: "Software engineer in Washington, DC. Work, software, education and photographs by Jaimin Mukesh Jariwala.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={figtree.className}>{children}</body>
    </html>
  );
}
