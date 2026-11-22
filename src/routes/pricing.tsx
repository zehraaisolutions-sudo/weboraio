import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/webora-shell";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [
    { title: "Plans — Webora AI" },
    { name: "description", content: "Webora AI plans for creating and publishing websites." },
    { property: "og:title", content: "Plans — Webora AI" },
    { property: "og:description", content: "Start free while paid plans are being prepared." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Pricing,
});

function Pricing() {
  return <div className="app-layout"><header className="app-nav"><Brand /></header><main className="page-container max-w-2xl">
    <div className="page-eyebrow">PLANS</div><h1 className="page-heading">Free while we grow</h1>
    <p className="muted-copy mb-6">Create, edit and publish websites at no cost today. Paid plans with custom domains aren't available yet.</p>
    <Button asChild><Link to="/generator">Create a website</Link></Button>
  </main></div>;
}
