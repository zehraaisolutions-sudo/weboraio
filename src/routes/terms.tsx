import { createFileRoute } from "@tanstack/react-router";
import { Brand } from "@/components/webora-shell";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [
    { title: "Terms — Webora AI" },
    { name: "description", content: "Use Webora to create lawful websites for your own business. You are responsible for the content you publish." },
    { property: "og:title", content: "Terms — Webora AI" },
    { property: "og:description", content: "Use Webora to create lawful websites for your own business. You are responsible for the content you publish." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <div className="app-layout"><header className="app-nav"><Brand /></header><main className="page-container max-w-2xl"><h1 className="page-heading">Terms</h1><p className="muted-copy">Use Webora to create lawful websites for your own business. You are responsible for the content you publish.</p></main></div>,
});
