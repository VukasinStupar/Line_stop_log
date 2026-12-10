import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { APP_NAME } from "@/components/layout/appName";
import { FilterParamsResetOnReturn } from "@/components/layout/FilterParamsResetOnReturn";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./globals.css";
import styles from "./layout.module.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Machine downtime tracking for production lines",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className={styles.rootLayoutPage}>
        <SiteHeader />
        <div className={styles.rootLayoutContentArea}>{children}</div>
        <SiteFooter />
        <Suspense fallback={null}>
          <FilterParamsResetOnReturn />
        </Suspense>
      </body>
    </html>
  );
}
