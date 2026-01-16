import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";
import { Header } from "@/components/layout/Header";
import { ClerkProvider } from "@clerk/nextjs";
import { ConditionalHeader } from "@/components/layout/ConditionalHeader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SAT Royale - Competitive SAT Battles",
  description:
    "Battle other students in real-time SAT question duels. Gamified test prep that actually works.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} min-h-screen`}>
          <Providers>
            <div className="flex flex-col min-h-screen">
              {/* Replace Header with ConditionalHeader */}
              <ConditionalHeader />
              <main className="flex-1 container mx-auto px-4 py-8">
                {children}
              </main>
              <footer className="bg-white border-t py-6 text-center text-gray-600">
                <p>
                  SAT Royale © {new Date().getFullYear()} - Gamified SAT
                  Preparation
                </p>
                <p className="text-sm mt-2">
                  Not affiliated with the College Board
                </p>
              </footer>
            </div>
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
