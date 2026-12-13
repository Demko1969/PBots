import type { Metadata } from "next";
import "./globals.css";

const description = "A workspace that assigns questions to independent AI experts and combines their findings into one answer.";

export const metadata: Metadata = {
  title: "PBots — Multi-Expert Workspace",
  description,
  icons: { icon: "/pbots-lens.svg", shortcut: "/pbots-lens.svg" },
  openGraph: {
    title: "PBots",
    description,
    type: "website",
  },
  twitter: { card: "summary", title: "PBots", description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
