import { createFileRoute } from "@tanstack/react-router";
import { Brand } from "@/components/webora-shell";

export const Route = createFileRoute("/support")({
  head: () => ({ meta: [
    { title: "Support — Webora AI" },
    { name: "description", content: "Need help? Reach out to the Zehra AI Solutions team through your account contact channel." },
    { property: "og:title", content: "Support — Webora AI" },
    { property: "og:description", content: "Need help? Reach out to the Zehra AI Solutions team through your account contact channel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <div className="app-layout"><header className="app-nav"><Brand /></header><main className="page-container max-w-2xl"><h1 className="page-heading">Support</h1><p className="muted-copy">Need help? Reach out to the Zehra AI Solutions team through your account contact channel.</p></main></div>,
});
