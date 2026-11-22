import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageIntro } from "@/components/webora-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [
    { title: "Account — Webora AI" },
    { name: "description", content: "Your Webora AI account details." },
    { property: "og:title", content: "Account — Webora AI" },
    { property: "og:description", content: "Your Webora AI account details." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Settings,
});

function Settings() {
  const [email, setEmail] = useState("");
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  return <AppShell title="Account"><main className="page-container"><PageIntro eyebrow="ACCOUNT" title="Your account">Signed in as {email || "…"}</PageIntro></main></AppShell>;
}
