import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Home from "@/components/Home";
import { pageMetadata, site } from "@/lib/site";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

export default function HomePage() {
  return (
    <div className={archivo.variable}>
      <Home />
    </div>
  );
}
