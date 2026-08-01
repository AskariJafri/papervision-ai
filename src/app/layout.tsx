import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PaperVision AI — Turn papers into interactive intelligence",
  description:
    "Upload a technical PDF and explore it: step-by-step equation intuition, interactive 2D/3D visualizations, an AI tutor, and narrated Paper Movie walkthroughs.",
  applicationName: "PaperVision AI",
  keywords: ["AI", "research papers", "math", "visualization", "3D", "tutor", "machine learning"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <div className="pv-aurora" aria-hidden />
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast:
                "!bg-card !border-border !text-card-foreground !rounded-lg !shadow-lg",
            },
          }}
        />
      </body>
    </html>
  );
}
