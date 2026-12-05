import type { Metadata } from "next";
import { Gloock, Reenie_Beanie, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const gloock = Gloock({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gloock",
});
const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});
const reenie = Reenie_Beanie({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-reenie",
});

export const metadata: Metadata = {
  title: "Amigo Secreto",
  description: "O amigo secreto da família.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${gloock.variable} ${schibsted.variable} ${reenie.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
