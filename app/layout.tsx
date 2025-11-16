import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/app/components/theme-provider";
import Header from "@/app/components/Header";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GST 112 Course Management Portal",
  description:
    "A modern academic management platform for MOUAU GST 112 students.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} antialiased`}>
      <body
        className="bg-background text-foreground min-h-screen"
        style={{ fontFamily: "var(--font-poppins)" }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="mouau-cm-theme"
          disableTransitionOnChange={false}
        >
          <Header /> {/* Client Component */}
          <main>{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
