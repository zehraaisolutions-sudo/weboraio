import type { Json } from "@/integrations/supabase/types";

export type WebsiteSection = {
  id: string;
  type: "hero" | "text" | "services" | "gallery" | "quote" | "contact";
  eyebrow?: string | undefined;
  title: string;
  text: string;
  image?: string | undefined;
  bullets?: string[] | undefined;
  button?: string | undefined;
};

export type WebsiteDocument = {
  version: 1;
  title: string;
  description: string;
  category: string;
  palette: "forest" | "ocean" | "rose";
  sections: WebsiteSection[];
};

type Raw = { [K in "sections" | "type" | "eyebrow" | "title" | "text" | "image" | "bullets" | "button" | "palette" | "description" | "category"]?: unknown };

const safeImage = (value: unknown) =>
  typeof value === "string" && /^https:\/\//.test(value) ? value : undefined;

export function parseWebsiteDocument(value: unknown, prompt: string): WebsiteDocument {
  if (typeof value !== "object" || value === null || !("sections" in value)) {
    throw new Error("The generated website did not have a valid page structure.");
  }
  const source = value as Raw;
  if (!Array.isArray(source.sections)) throw new Error("The generated sections were invalid.");
  const sections: WebsiteSection[] = source.sections.slice(0, 8).map((entry, index) => {
    if (typeof entry !== "object" || entry === null) throw new Error("A generated page section was invalid.");
    const section = entry as Raw;
    const allowed = ["hero", "text", "services", "gallery", "quote", "contact"] as const;
    const type = allowed.find((kind) => kind === section.type) ?? "text";
    return {
      id: `section-${index + 1}`,
      type,
      eyebrow: typeof section.eyebrow === "string" ? section.eyebrow.slice(0, 80) : undefined,
      title: typeof section.title === "string" ? section.title.slice(0, 160) : "A considered first impression",
      text: typeof section.text === "string" ? section.text.slice(0, 700) : "A thoughtful experience, made with care.",
      image: safeImage(section.image),
      bullets: Array.isArray(section.bullets)
        ? section.bullets.filter((item): item is string => typeof item === "string").slice(0, 5)
        : undefined,
      button: typeof section.button === "string" ? section.button.slice(0, 60) : undefined,
    };
  });
  if (!sections.length) throw new Error("No website sections were generated. Try a more specific brief.");
  const palette = source.palette === "ocean" || source.palette === "rose" ? source.palette : "forest";
  return {
    version: 1,
    title: typeof source.title === "string" ? source.title.slice(0, 100) : prompt.slice(0, 60),
    description: typeof source.description === "string" ? source.description.slice(0, 200) : prompt.slice(0, 180),
    category: typeof source.category === "string" ? source.category.slice(0, 40) : "business",
    palette,
    sections,
  };
}

export function readWebsiteDocument(value: Json | unknown, fallback: string): WebsiteDocument {
  return parseWebsiteDocument(value, fallback);
}