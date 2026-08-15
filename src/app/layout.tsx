import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import Toaster from "@/components/ui/Toaster";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "عصف ذهني | جلسات عصف ذهني جماعية بدون تسجيل",
  description:
    "منصة عصف ذهني جماعية بالعربية: أنشئ جلسة، شارك الرابط، أضف مواضيع وأفكار، صوّت وناقش — بدون تسجيل.",
  applicationName: "عصف ذهني",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
