import type { Metadata } from "next";
import "./globals.css";
import Nav from "../components/Nav";

export const metadata: Metadata = {
  title: "AIConsult | AI Tools Assessment",
  description:
    "A 45-minute call that finds 3 to 7 ready-made AI tools for your business. If we cannot find you 5 hours a week, you get your money back.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
