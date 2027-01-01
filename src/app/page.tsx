import type { Metadata } from "next";
import Home from "@/components/Home";
import { pageMetadata, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

export default function HomePage() {
  return <Home />;
}
