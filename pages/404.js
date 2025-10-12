import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Page() {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-cream`}>
      <Navbar />
      
      <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-[calc(100vh-64px)] p-8 pb-20 gap-16 sm:p-20">
        <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
          <h1 className="text-5xl font-bold text-red">
            Sorry this page is currently not in use and is being updated
          </h1>
          <p className="text-lg text-light-blue max-w-2xl">
            <Link href="/" className="text-blue font-semibold hover:underline">
              Click Here
            </Link> to go back to our Home Page
          </p>
        </main>
      </div>
    </div>
  );
}