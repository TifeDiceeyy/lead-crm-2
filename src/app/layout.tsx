import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MBA Academy — Student CRM",
  description: "Student onboarding dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-white antialiased">{children}</body>
    </html>
  );
}
