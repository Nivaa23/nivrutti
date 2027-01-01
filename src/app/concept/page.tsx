import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Concept from "./Concept";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

// Work in progress: kept out of search until it replaces the homepage.
export const metadata: Metadata = {
  title: "Homepage concept",
  robots: { index: false, follow: false },
};

export default function ConceptPage() {
  return (
    <div className={archivo.variable}>
      <Concept />
    </div>
  );
}
