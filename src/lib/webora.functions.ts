import { createServerFn } from "@tanstack/react-start";
import { generateResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { parseWebsiteDocument } from "@/lib/webora-site";

const draftSchema = z.object({
  prompt: z.string().trim().min(12, "Add a little more detail so Webora can shape the right site.").max(1800),
  category: z.string().trim().min(1).max(40),
});

const editSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(100),
  prompt: z.string().max(1800),
  siteData: z.unknown(),
});

export const generateWebsite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => draftSchema.parse(value))
  .handler(async ({ data, context }) => {
    const response = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You create exceptional, polished, original, responsive small-business websites. Return only the requested JSON object. Use plain, useful, specific copy from the user's actual brief. Use https://images.unsplash.com/ URLs only for requested photography. Never invent contact details or unverifiable claims.",
      input: `Create a website for this ${data.category} brief: ${data.prompt}. Return a JSON object with title, description, category, palette (forest, ocean, or rose), and sections: an array of 4 to 6 objects with type (hero, text, services, gallery, quote, contact), eyebrow, title, text, optional image, optional bullets, and optional button. Make the first section type hero. Include a contact section but don't invent contact information. Use a gallery section only when the brief fits imagery.`,
      text: { format: { type: "json_object" } },
    });
    const outputText = response.output
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content)
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("");
    if (!outputText) throw new Error("The AI returned no website content. Your prompt is saved; try again in a moment.");
    let generated: unknown;
    try {
      generated = JSON.parse(outputText);
    } catch {
      throw new Error("The AI response could not be turned into a website. Please generate again.");
    }
    const site = parseWebsiteDocument(generated, data.prompt);
    const { data: saved, error } = await context.supabase
      .from("websites")
      .insert({
        owner_id: context.userId,
        title: site.title,
        prompt: data.prompt,
        category: data.category,
        site_data: site,
      })
      .select("id, title, prompt, category, status, slug, site_data, created_at, updated_at")
      .single();
    if (error) throw new Error("The website was generated, but it could not be saved. Please retry saving from your projects.");
    return saved;
  });

export const listMyWebsites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("websites")
      .select("id, title, prompt, category, status, slug, site_data, created_at, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Your websites couldn't be loaded. Refresh and try again.");
    return data;
  });

export const saveWebsite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => editSchema.parse(value))
  .handler(async ({ data, context }) => {
    const { data: website, error } = await context.supabase
      .from("websites")
      .update({ title: data.title, prompt: data.prompt, site_data: parseWebsiteDocument(data.siteData, data.prompt), updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select("id, title, prompt, category, status, slug, site_data, created_at, updated_at")
      .single();
    if (error) throw new Error("This edit couldn't be saved. Your latest changes are still in the editor.");
    return website;
  });

export const publishWebsite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const slug = `site-${crypto.randomUUID().slice(0, 12)}`;
    const { data: website, error } = await context.supabase
      .from("websites")
      .update({ status: "published", slug, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("status", "draft")
      .select("id, slug, status")
      .single();
    if (error) throw new Error("Your site couldn't be published. Please save your changes and try again.");
    return website;
  });

export const deleteWebsite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("websites").delete().eq("id", data.id);
    if (error) throw new Error("This website couldn't be deleted. Please try again.");
    return { success: true };
  });
export const getWebsite = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const { data: website, error } = await context.supabase
      .from("websites")
      .select("id, title, prompt, category, status, slug, site_data, created_at, updated_at")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("This website couldn't be loaded. Please refresh.");
    if (!website) throw new Error("This website wasn't found in your workspace.");
    return website;
  });

const rewriteSchema = z.object({
  brief: z.string().max(1800),
  instruction: z.string().trim().min(3, "Tell Webora how to change this section.").max(400),
  section: z.object({
    type: z.string().max(20),
    eyebrow: z.string().max(80).optional(),
    title: z.string().max(160),
    text: z.string().max(700),
    bullets: z.array(z.string().max(200)).max(5).optional(),
    button: z.string().max(60).optional(),
  }),
});

export const rewriteSection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => rewriteSchema.parse(value))
  .handler(async ({ data }) => {
    const response = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You rewrite one section of a small-business website. Return only a JSON object with keys eyebrow, title, text, bullets (array, optional), button (optional). Keep copy specific to the business brief. Never invent contact details, prices, or unverifiable claims.",
      input: `Business brief: ${data.brief}\n\nCurrent ${data.section.type} section: ${JSON.stringify(data.section)}\n\nRequested change: ${data.instruction}`,
      text: { format: { type: "json_object" } },
    });
    const outputText = response.output
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content)
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("");
    let parsed: { eyebrow?: unknown; title?: unknown; text?: unknown; bullets?: unknown; button?: unknown };
    try {
      parsed = JSON.parse(outputText) as typeof parsed;
    } catch {
      throw new Error("The AI rewrite couldn't be read. Please try again.");
    }
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
    return {
      eyebrow: str(parsed.eyebrow, 80),
      title: str(parsed.title, 160) ?? data.section.title,
      text: str(parsed.text, 700) ?? data.section.text,
      bullets: Array.isArray(parsed.bullets)
        ? parsed.bullets.filter((b): b is string => typeof b === "string").slice(0, 5)
        : undefined,
      button: str(parsed.button, 60),
    };
  });
