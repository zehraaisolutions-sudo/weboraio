import { useEffect, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, ExternalLink, LoaderCircle, LockKeyhole, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { generateWebsite } from "@/lib/webora.functions";
import studioImage from "@/assets/studio-editorial.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Webora AI — Your ideas, brought to life" },
      { name: "description", content: "Create a considered, custom website in minutes. Describe what you have in mind and watch your ideas take shape." },
      { property: "og:title", content: "Webora AI — Your ideas, brought to life" },
      { property: "og:description", content: "A beautiful first draft, made from a few words." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const generate = useServerFn(generateWebsite);
  const [sessionReady, setSessionReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSignedIn(Boolean(data.session));
        setSessionReady(true);
      }
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const createSite = async () => {
    if (prompt.trim().length < 12) {
      toast.error("Add a few more details so the first draft feels like yours.");
      return;
    }
    if (!signedIn) {
      sessionStorage.setItem("webora.pending-prompt", prompt.trim());
      void navigate({ to: "/auth" });
      return;
    }
    setBusy(true);
    try {
      const site = await generate({ data: { prompt: prompt.trim(), category: inferCategory(prompt) } });
      void navigate({ to: "/editor/$websiteId", params: { websiteId: site.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The site couldn't be created just now. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="webora-nav">
        <Link to="/" className="webora-wordmark" aria-label="Webora AI home"><span className="webora-mark"><Sparkles size={17} /></span>webora<span>®</span></Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <Link to="/templates" className="nav-link">Explore templates</Link>
          <a href="#how-it-works" className="nav-link">How it works</a>
          <Link to="/pricing" className="nav-link">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2">
          {sessionReady && signedIn ? <Button asChild variant="outline" size="sm"><Link to="/dashboard">My workspace <ExternalLink size={14} /></Link></Button> : <Button asChild variant="ghost" size="sm"><Link to="/auth">Log in</Link></Button>}
          {!signedIn && <Button asChild size="sm" className="rounded-full px-5"><Link to="/auth">Get started</Link></Button>}
        </div>
      </header>

      <section className="home-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Good ideas<br />deserve a <span>beautiful</span><br />place to live.</h1>
          <p className="hero-description">A website that feels unmistakably yours, shaped from a few words. No blank pages. No code. Just your next big thing, brought to life.</p>
          <div className="hero-proof"><span><Check size={14} /> Thoughtfully designed</span><i /><span>Made for real businesses</span></div>
        </div>

        <div className="creation-card" id="create">
          <div className="creation-label"><span className="sparkle-chip"><Sparkles size={16} /></span><span>YOUR IDEA, IN YOUR WORDS</span></div>
          <label htmlFor="site-idea" className="sr-only">Describe the website you want to create</label>
          <Textarea id="site-idea" maxLength={1800} value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === "Enter") void createSite(); }} placeholder="A small plant-filled café with handmade pastries, quiet mornings, and the best coffee on the block…" className="creation-textarea" />
          <div className="creation-footer"><span>{prompt.length}/1800</span><Button onClick={() => void createSite()} disabled={busy || !sessionReady} className="rounded-full px-5">{busy ? <><LoaderCircle className="animate-spin" /> Finding your first draft…</> : <><Sparkles /> Make it real <span className="button-arrow">↗</span></>}</Button></div>
          <div className="privacy-note"><LockKeyhole size={13} /> Your ideas stay yours. Always.</div>
        </div>
      </section>

      <section className="studio-showcase" aria-label="A website idea, brought to life">
        <div className="showcase-caption"><span>01 / A LITTLE INSPIRATION</span><span>YOUR IDEA, IMAGINED</span></div>
        <div className="showcase-image-frame"><img src={studioImage} width={1504} height={1104} alt="A sunlit garden café with natural wood, leafy plants, and thoughtful details" /></div>
        <div className="showcase-overlay"><span className="showcase-kicker">A GOOD PLACE TO BEGIN</span><h2>A little corner<br />of calm.</h2><p>Small-batch coffee, garden mornings<br />and room to stay awhile.</p><span className="showcase-cta">Come on in <span>↗</span></span></div>
        <div className="showcase-controls"><span><span className="control-dot" /> BUSINESS · CAFÉ</span><button type="button" onClick={() => document.getElementById("create")?.scrollIntoView({ behavior: "smooth" })}>YOUR TURN <span>↗</span></button></div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-overline">MADE FOR THE WAY YOU THINK</div>
        <div className="how-heading-row"><h2>From “what if”<br />to <span>here it is.</span></h2><p>The best part? You already have everything you need to start. Just tell Webora what you’re dreaming up.</p></div>
        <div className="steps-row"><article><span className="step-number">01</span><Sparkles className="step-icon" size={19} /><h3>Tell us your idea</h3><p>Say it simply. Who you are, what you do, and the feeling you’re after.</p></article><span className="step-connector"><span>→</span></span><article><span className="step-number">02</span><span className="step-orbit"><span /></span><h3>See it take shape</h3><p>Your words become a thoughtful, tailored first draft — not just another template.</p></article><span className="step-connector"><span>→</span></span><article><span className="step-number">03</span><Check className="step-icon" size={19} /><h3>Make it yours</h3><p>Fine-tune every detail, save it to your workspace, and share when you’re ready.</p></article></div>
      </section>

      <section className="closing-band"><p>A more thoughtful way to get online.</p><Button asChild variant="outline" className="rounded-full px-5"><Link to="/templates">Find your starting point <span>↗</span></Link></Button></section>
      <footer className="site-footer"><Link to="/" className="webora-wordmark"><span className="webora-mark"><Sparkles size={15} /></span>webora<span>®</span></Link><span>Good things start somewhere. © 2025 Webora AI</span><nav aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/support">Support</Link></nav></footer>
    </main>
  );
}

function inferCategory(prompt: string) {
  const match = prompt.toLowerCase();
  if (match.includes("portfolio") || match.includes("photograph") || match.includes("designer")) return "portfolio";
  if (match.includes("cafe") || match.includes("café") || match.includes("restaurant")) return "restaurant";
  if (match.includes("shop") || match.includes("store") || match.includes("product")) return "e-commerce";
  return "business";
}