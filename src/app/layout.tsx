import type { Metadata } from "next";
import { Shippori_Mincho, Manrope } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const shippori = Shippori_Mincho({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  variable: "--font-shippori",
});
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Bodhisara — a quiet place to breathe",
  description:
    "Bodhisara is a calm space for stillness, reflection and shared practice.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${shippori.variable} ${manrope.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
