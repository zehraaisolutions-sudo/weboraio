import { createFileRoute } from "@tanstack/react-router";
import { Brand } from "@/components/webora-shell";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy — Webora AI" },
    { name: "description", content: "Webora stores your account email and the websites you create so you can edit and publish them. We never sell your data." },
    { property: "og:title", content: "Privacy — Webora AI" },
    { property: "og:description", content: "Webora stores your account email and the websites you create so you can edit and publish them. We never sell your data." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <div className="app-layout"><header className="app-nav"><Brand /></header><main className="page-container max-w-2xl"><h1 className="page-heading">Privacy</h1><p className="muted-copy">Webora stores your account email and the websites you create so you can edit and publish them. We never sell your data.</p></main></div>,
});
