import type { Metadata } from "next";
import localFont from "next/font/local";
import "../style.css";
import "../typography.css";
import "./globals.css";

const dmSans = localFont({
  src: "../public/fonts/DM_Sans/DMSans-VariableFont.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});

const poppins = localFont({
  src: "../public/fonts/Poppins-Full-Version/Desktop Fonts/Poppins/Poppins-SemiBold.woff2",
  weight: "600",
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JwetCash",
  description: "Espò ak jwèt an mòd demonstrasyon.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ht">
      <body className={`${dmSans.variable} ${poppins.variable}`}>
        {children}
      </body>
    </html>
  );
}
