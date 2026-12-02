import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import Nav from "@/components/Nav";
export const metadata: Metadata = {
  title: { default: "Recall · Practice library", template: "%s · Recall" },
  description: "A personal geography and chemistry practice library.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
