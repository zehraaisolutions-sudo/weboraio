import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, FilePlus2, LayoutTemplate, LogOut, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function Brand() {
  return <Link to="/" className="webora-wordmark" aria-label="Webora home"><span className="webora-mark"><Sparkles size={16} /></span>webora<span>®</span></Link>;
}

export function AppShell({ children, title }: { children: ReactNode; title?: string }) {
  const navigate = useNavigate();
  const signOut = async () => {
    await supabase.auth.signOut();
    sessionStorage.clear();
    void navigate({ to: "/auth", replace: true });
  };
  return (
    <div className="app-layout">
      <header className="app-nav">
        <div className="flex items-center gap-4"><Brand />{title && <span className="hidden text-xs text-muted-foreground sm:inline">/ {title}</span>}</div>
        <nav className="app-nav-links" aria-label="Workspace navigation">
          <Link to="/dashboard">Workspace</Link>
          <Link to="/templates">Templates</Link>
          <Link to="/pricing">Plans</Link>
        </nav>
        <div className="app-nav-account">
          <Link to="/settings" aria-label="Account settings" className="hidden sm:inline">Account</Link>
          <Button type="button" size="sm" variant="ghost" onClick={() => void signOut()} aria-label="Sign out"><LogOut size={15} /><span className="hidden sm:inline">Sign out</span></Button>
        </div>
      </header>
      {children}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children, action }: { eyebrow: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="page-eyebrow">{eyebrow}</div><h1 className="page-heading">{title}</h1>{children && <p className="muted-copy max-w-xl">{children}</p>}</div>{action}</div>;
}

export function CreateProjectButton({ label = "Create a website" }: { label?: string }) {
  return <Button asChild><Link to="/generator"><FilePlus2 />{label}</Link></Button>;
}

export function BackHome() {
  return <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft /> Back home</Link></Button>;
}

export function TemplateLink() {
  return <Button asChild variant="outline" size="sm"><Link to="/templates"><LayoutTemplate /> Browse templates</Link></Button>;
}