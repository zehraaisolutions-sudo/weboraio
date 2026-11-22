import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/webora-shell";

export const Route = createFileRoute("/templates")({
  head: () => ({ meta: [
    { title: "Website templates — Webora AI" },
    { name: "description", content: "Starting points for cafés, studios, wellness and service businesses." },
    { property: "og:title", content: "Website templates — Webora AI" },
    { property: "og:description", content: "Pick a starting point and let AI tailor it to your business." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Templates,
});

const items = [
  ["Café & food", "Menus, opening story and a warm welcome."],
  ["Studio & creative", "Portfolio-led pages for makers and designers."],
  ["Health & wellness", "Calm, trustworthy pages for practitioners."],
  ["Professional services", "Clear services, process and enquiries."],
];

function Templates() {
  return <div className="app-layout"><header className="app-nav"><Brand /></header><main className="page-container">
    <div className="page-eyebrow">TEMPLATES</div><h1 className="page-heading">Start from a direction</h1>
    <p className="muted-copy mb-8">Every template is rewritten by AI around your own business description.</p>
    <div className="grid gap-4 sm:grid-cols-2">{items.map(([t, d]) => <div key={t} className="rounded-lg border border-border bg-card p-6"><h2 className="text-xl font-semibold">{t}</h2><p className="muted-copy my-2">{d}</p><Button asChild size="sm"><Link to="/generator">Use this direction</Link></Button></div>)}</div>
  </main></div>;
}
