import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Globe2, Save, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AppShell } from "@/components/webora-shell";
import { getWebsite, publishWebsite, rewriteSection, saveWebsite } from "@/lib/webora.functions";
import { readWebsiteDocument, type WebsiteDocument, type WebsiteSection } from "@/lib/webora-site";

export const Route = createFileRoute("/_authenticated/editor/$websiteId")({
  head: () => ({ meta: [
    { title: "Edit website — Webora AI" },
    { name: "description", content: "Edit and refine your AI-written website copy and sections." },
    { property: "og:title", content: "Edit website — Webora AI" },
    { property: "og:description", content: "Refine every section of your site with AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Editor,
});

function Editor() {
  const { websiteId } = Route.useParams();
  const load = useServerFn(getWebsite);
  const save = useServerFn(saveWebsite);
  const publish = useServerFn(publishWebsite);
  const rewrite = useServerFn(rewriteSection);
  const [doc, setDoc] = useState<WebsiteDocument | null>(null);
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("draft");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [asks, setAsks] = useState<Record<string, string>>({});
  const [rewriting, setRewriting] = useState<string | null>(null);

  useEffect(() => {
    load({ data: { id: websiteId } })
      .then((site) => { setDoc(readWebsiteDocument(site.site_data, site.prompt)); setPrompt(site.prompt); setStatus(site.status); })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Couldn't load this website."));
  }, [websiteId]);

  const updateSection = (id: string, patch: Partial<WebsiteSection>) =>
    setDoc((d) => d && { ...d, sections: d.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

  const onSave = async () => {
    if (!doc) return;
    setSaving(true);
    try { await save({ data: { id: websiteId, title: doc.title, prompt, siteData: doc } }); toast.success("Saved."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't save."); }
    finally { setSaving(false); }
  };

  const onPublish = async () => {
    await onSave();
    try { const r = await publish({ data: { id: websiteId } }); setStatus(r.status); toast.success("Your site is live."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't publish."); }
  };

  const onRewrite = async (s: WebsiteSection) => {
    const instruction = asks[s.id] ?? "";
    setRewriting(s.id);
    try {
      const next = await rewrite({ data: { brief: prompt, instruction, section: { type: s.type, eyebrow: s.eyebrow, title: s.title, text: s.text, bullets: s.bullets, button: s.button } } });
      updateSection(s.id, next);
      setAsks((a) => ({ ...a, [s.id]: "" }));
      toast.success("Section rewritten — remember to save.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Rewrite failed."); }
    finally { setRewriting(null); }
  };

  if (error) return <AppShell title="Editor"><main className="page-container"><p className="muted-copy">{error}</p><Button asChild variant="outline"><Link to="/dashboard"><ArrowLeft /> Back to workspace</Link></Button></main></AppShell>;
  if (!doc) return <AppShell title="Editor"><main className="page-container"><p className="muted-copy"><Sparkles className="inline animate-pulse" /> Opening your website…</p></main></AppShell>;

  return <AppShell title="Editor"><main className="page-container">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <Button asChild variant="ghost" size="sm"><Link to="/dashboard"><ArrowLeft /> Workspace</Link></Button>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => void onSave()} disabled={saving}><Save />{saving ? "Saving…" : "Save"}</Button>
        {status !== "published" ? <Button onClick={() => void onPublish()}><Globe2 /> Publish</Button> : <span className="badge-status self-center"><Globe2 size={10} /> Live</span>}
      </div>
    </div>
    <label className="grid gap-2 text-sm font-medium">Website title<Input value={doc.title} maxLength={100} onChange={(e) => setDoc({ ...doc, title: e.target.value })} /></label>
    <label className="mt-4 grid gap-2 text-sm font-medium">Business description (used by AI)<Textarea value={prompt} rows={3} maxLength={1800} onChange={(e) => setPrompt(e.target.value)} /></label>
    <div className="mt-8 grid gap-6">
      {doc.sections.map((s) => <section key={s.id} className="rounded-lg border border-border bg-card p-5">
        <div className="page-eyebrow mb-3">{s.type.toUpperCase()} SECTION</div>
        <div className="grid gap-3">
          <Input aria-label="Small label" value={s.eyebrow ?? ""} maxLength={80} placeholder="Small label" onChange={(e) => updateSection(s.id, { eyebrow: e.target.value })} />
          <Input aria-label="Headline" className="text-lg font-semibold" value={s.title} maxLength={160} onChange={(e) => updateSection(s.id, { title: e.target.value })} />
          <Textarea aria-label="Body text" value={s.text} rows={4} maxLength={700} onChange={(e) => updateSection(s.id, { text: e.target.value })} />
          {s.bullets && s.bullets.length > 0 && <Textarea aria-label="List items, one per line" value={s.bullets.join("\n")} rows={s.bullets.length + 1} onChange={(e) => updateSection(s.id, { bullets: e.target.value.split("\n").slice(0, 5) })} />}
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Input className="min-w-[220px] flex-1" placeholder="Ask AI: e.g. make it shorter and warmer" value={asks[s.id] ?? ""} maxLength={400} onChange={(e) => setAsks((a) => ({ ...a, [s.id]: e.target.value }))} />
            <Button variant="secondary" disabled={rewriting !== null || (asks[s.id] ?? "").trim().length < 3} onClick={() => void onRewrite(s)}><Wand2 className={rewriting === s.id ? "animate-spin" : ""} />{rewriting === s.id ? "Rewriting…" : "Rewrite with AI"}</Button>
          </div>
        </div>
      </section>)}
    </div>
  </main></AppShell>;
}
