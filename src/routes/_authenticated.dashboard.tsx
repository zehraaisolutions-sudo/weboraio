import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Clock3, FilePlus2, LayoutTemplate, Sparkles, Trash2, Globe2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell, CreateProjectButton, PageIntro, TemplateLink } from "@/components/webora-shell";
import { supabase } from "@/integrations/supabase/client";
import { deleteWebsite, listMyWebsites } from "@/lib/webora.functions";
import type { Tables } from "@/integrations/supabase/types";
import { readWebsiteDocument } from "@/lib/webora-site";

type Website = Omit<Tables<"websites">, "owner_id">;

export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const list = useServerFn(listMyWebsites);
  const remove = useServerFn(deleteWebsite);
  const [sites, setSites] = useState<Website[]>([]);
  const [profile, setProfile] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try { setSites(await list()); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Your websites couldn't be loaded."); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return;
      setProfile(data.user.email ?? "");
      const name = data.user.user_metadata["full_name"] ?? data.user.user_metadata["name"];
      if (typeof name === "string") setDisplayName(name.split(" ")[0] ?? name);
      void refresh();
    });
    return () => { active = false; };
  }, []);

  const removeSite = async (id: string) => {
    if (!window.confirm("Delete this website and its saved draft? This can’t be undone.")) return;
    try { await remove({ data: { id } }); setSites((current) => current.filter((site) => site.id !== id)); toast.success("Website deleted."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't delete this website."); }
  };

  return <AppShell title="Workspace"><main className="page-container">
    <div className="dashboard-welcome"><div><div className="page-eyebrow">YOUR LITTLE CORNER OF THE INTERNET</div><h1 className="page-heading">{displayName ? `Good to see you, ${displayName}.` : "Good to see you."}</h1><p className="muted-copy">A space for all the things you’re bringing to life.</p></div><CreateProjectButton /></div>
    <div className="workspace-summary"><div><span>YOUR WEBSITES</span><strong>{sites.length.toString().padStart(2, "0")}</strong></div><div><span>IN THE WORKS</span><strong>{sites.filter((site) => site.status === "draft").length.toString().padStart(2, "0")}</strong></div><div><span>OUT IN THE WORLD</span><strong>{sites.filter((site) => site.status === "published").length.toString().padStart(2, "0")}</strong></div><div className="summary-last"><span>ACCOUNT</span><strong className="account-email">{profile}</strong></div></div>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="dashboard-section-title">Your websites <span>{sites.length}</span></h2><p className="muted-copy text-xs">The big things, the little things, and everything in between.</p></div><TemplateLink /></div>
    {loading ? <div className="dashboard-empty"><Sparkles className="animate-pulse text-primary" /><span>Opening your workspace…</span></div> : sites.length === 0 ? <div className="dashboard-empty"><span className="empty-mark"><Sparkles /></span><h3>Your next idea goes here.</h3><p>Your workspace is ready when you are. Tell Webora what’s on your mind.</p><CreateProjectButton label="Create your first website" /><Link to="/templates" className="empty-template-link"><LayoutTemplate /> Have a look around first</Link></div> : <div className="project-grid">{sites.map((site) => { const document = readWebsiteDocument(site.site_data, site.prompt); return <article className="project-card" key={site.id}><Link to="/editor/$websiteId" params={{ websiteId: site.id }} className="block"><div className="project-card-image"><div className="site-thumb" data-palette={document.palette}><span>{document.title}</span><small>{document.description}</small><i /></div></div></Link><div className="project-card-body"><div className="flex items-center justify-between gap-2"><h3 className="project-card-title">{site.title}</h3><span className="badge-status">{site.status === "published" ? <><Globe2 size={10} /> Live</> : "Draft"}</span></div><p className="project-meta">{site.category} · <Clock3 size={11} className="inline" /> Updated {new Date(site.updated_at).toLocaleDateString()}</p><div className="project-actions"><Button asChild size="sm" className="flex-1"><Link to="/editor/$websiteId" params={{ websiteId: site.id }}>Open website <ArrowUpRight /></Link></Button><Button variant="outline" size="icon" aria-label={`Delete ${site.title}`} onClick={() => void removeSite(site.id)}><Trash2 /></Button></div>{site.slug && site.status === "published" && <p className="project-share">Share: <a href={`/sites/${site.slug}`}>{window.location.origin}/sites/{site.slug}</a></p>}</div></article>; })}</div>}
    <section className="studio-tips"><div><div className="page-eyebrow">A FEW GOOD PLACES TO START</div><h2>Not sure where to begin?</h2><p>Small businesses, creative studios, thoughtful shops and all the things you haven’t named yet.</p></div><div className="flex flex-wrap gap-2"><TemplateLink /><Button asChild variant="outline"><Link to="/pricing">See what’s included</Link></Button></div></section>
    <div className="sr-only"><Input value={displayName} readOnly aria-label="Your profile display name" /></div>
  </main></AppShell>;
}
