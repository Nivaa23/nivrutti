import type { Metadata } from "next";

export const site = {
  url: "https://nivruttidandekar.vercel.app",
  name: "Nivrutti Dandekar",
  title: "Nivrutti Dandekar | UI/UX Designer & Product Designer",
  description:
    "I craft meaningful, intuitive and beautiful digital experiences that connect people with technology. Turning complex problems into elegant, user-centered solutions.",
};

const defaultImage = { url: "/social-card", alt: site.title, width: 1200, height: 630 };

/** Title, description, canonical URL and social preview for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image = defaultImage,
}: {
  title?: string;
  description: string;
  path: string;
  image?: { url: string; alt: string; width?: number; height?: number };
}): Metadata {
  const socialTitle = title ? `${title} | ${site.name}` : site.title;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: socialTitle,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}
