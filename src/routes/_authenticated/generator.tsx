import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AppShell, PageIntro } from "@/components/webora-shell";
import { generateWebsite } from "@/lib/webora.functions";

export const Route = createFileRoute("/_authenticated/generator")({
  head: () => ({ meta: [
    { title: "Describe your business — Webora AI" },
    { name: "description", content: "Describe your business and let Webora write tailored website copy and sections." },
    { property: "og:title", content: "Describe your business — Webora AI" },
    { property: "og:description", content: "Tailored website copy and page sections, written by AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Generator,
});

const categories = ["Café & food", "Studio & creative", "Health & wellness", "Professional services", "Retail shop", "Personal brand"];
const tones = ["Warm and friendly", "Calm and premium", "Bold and energetic", "Clear and professional"];

function Generator() {
  const generate = useServerFn(generateWebsite);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [about, setAbout] = useState("");
  const [audience, setAudience] = useState("");
  const [offerings, setOfferings] = useState("");
  const [tone, setTone] = useState(tones[0]);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || about.trim().length < 12) { toast.error("Add your business name and a sentence about what you do."); return; }
    const prompt = [`Business name: ${name}`, `What we do: ${about}`, audience && `Who we serve: ${audience}`, offerings && `Main offerings: ${offerings}`, `Tone of voice: ${tone}`].filter(Boolean).join("\n");
    setBusy(true);
    try {
      const site = await generate({ data: { prompt, category } });
      toast.success("Your website draft is ready.");
      void navigate({ to: "/editor/$websiteId", params: { websiteId: site.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Generation failed. Your answers are still here — try again.");
    } finally { setBusy(false); }
  };

  return <AppShell title="New website"><main className="page-container max-w-2xl">
    <PageIntro eyebrow="NEW WEBSITE" title="Tell us about your business">Webora writes the headlines, copy and page sections for you. You can edit everything afterwards.</PageIntro>
    <form onSubmit={submit} className="grid gap-5">
      <label className="grid gap-2 text-sm font-medium">Business name<Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Juniper & Rye Bakery" /></label>
      <label className="grid gap-2 text-sm font-medium">Type of business
        <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label className="grid gap-2 text-sm font-medium">What do you do?<Textarea value={about} onChange={(e) => setAbout(e.target.value)} maxLength={600} rows={4} placeholder="A neighbourhood bakery baking sourdough and seasonal pastries every morning." /></label>
      <label className="grid gap-2 text-sm font-medium">Who are your customers?<Input value={audience} onChange={(e) => setAudience(e.target.value)} maxLength={200} placeholder="Local families and remote workers" /></label>
      <label className="grid gap-2 text-sm font-medium">Main products or services<Textarea value={offerings} onChange={(e) => setOfferings(e.target.value)} maxLength={500} rows={3} placeholder="Sourdough loaves, morning pastries, custom celebration cakes" /></label>
      <label className="grid gap-2 text-sm font-medium">Tone of voice
        <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={tone} onChange={(e) => setTone(e.target.value)}>{tones.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <Button type="submit" size="lg" disabled={busy}><Sparkles className={busy ? "animate-spin" : ""} />{busy ? "Writing your website…" : "Generate my website"}</Button>
    </form>
  </main></AppShell>;
}
