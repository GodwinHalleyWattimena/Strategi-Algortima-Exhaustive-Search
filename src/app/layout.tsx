import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Partition Solver",
  description: "Dashboard Partition Solver",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-[#F7F9FC] text-gray-800 min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
