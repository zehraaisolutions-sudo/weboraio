import { useState } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/webora-shell";
import { createProfile } from "@/lib/profile.functions";
import { toast } from "sonner";

const searchSchema = z.object({ next: z.string().optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({ meta: [
    { title: "Sign in or create an account — Webora AI" },
    { name: "description", content: "Create your Webora AI account and bring your website idea to life." },
    { property: "og:title", content: "Get started with Webora AI" },
    { property: "og:description", content: "Your website ideas, safely saved in your own workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { next } = useSearch({ from: "/auth" });
  const saveProfile = useServerFn(createProfile);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const safeNext = next?.startsWith("/") && !next.startsWith("//") && !next.startsWith("/auth") ? next : "/dashboard";

  const finish = async () => {
    const pendingPrompt = sessionStorage.getItem("webora.pending-prompt");
    if (pendingPrompt) {
      void navigate({ to: "/generator" });
    } else {
      void navigate({ to: safeNext });
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "signup" && name.trim().length < 2) { toast.error("Please enter your name."); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (!data.session) { setConfirmationSent(true); return; }
        await saveProfile({ data: { displayName: name.trim() } });
        await finish();
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        const profile = data.user.user_metadata["full_name"] ?? data.user.user_metadata["name"];
        if (typeof profile === "string") await saveProfile({ data: { displayName: profile } });
        await finish();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't sign you in. Please try again.");
    } finally { setBusy(false); }
  };

  const signInWith = async (provider: "google" | "lovable") => {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (result.redirected) return;
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw error ?? new Error("Sign-in did not finish. Please try again.");
      const profile = data.user.user_metadata["full_name"] ?? data.user.user_metadata["name"];
      if (typeof profile === "string") await saveProfile({ data: { displayName: profile } });
      await finish();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "That sign-in method isn't available at the moment.");
      setBusy(false);
    }
  };

  if (confirmationSent) return <main className="auth-wrap"><section className="auth-panel"><div className="auth-brand"><Brand /></div><div className="eyebrow">ONE LAST THING</div><h1 className="auth-title">Check your inbox.</h1><p className="auth-subtitle">We’ve sent a confirmation link to <strong>{email}</strong>. Follow it to open your Webora workspace.</p><Button className="mt-6 w-full" variant="outline" onClick={() => { setConfirmationSent(false); setMode("signin"); }}>Return to sign in</Button></section></main>;

  return <main className="auth-wrap"><section className="auth-panel"><div className="auth-brand"><Brand /><span>Your own little corner of the internet.</span></div><div className="eyebrow">MADE FOR YOUR NEXT CHAPTER</div><h1 className="auth-title">{mode === "signup" ? "Let’s make it real." : "Good to have you back."}</h1><p className="auth-subtitle">{mode === "signup" ? "A little space to make something yours." : "Your ideas are right where you left them."}</p><form className="auth-form" onSubmit={(event) => void submit(event)}>{mode === "signup" && <label>Your name<Input autoComplete="name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" /></label>}<label>Email address<Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><label>Password<span className="relative block"><Input type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="pr-11" /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((current) => !current)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>{mode === "signin" && <div className="text-right"><a className="text-xs text-primary underline-offset-4 hover:underline" href="/forgot-password">Forgot password?</a></div>}<Button type="submit" disabled={busy} className="w-full">{busy ? "One moment…" : mode === "signup" ? "Create my account" : "Sign in"}</Button></form><div className="auth-divider">or continue with</div><div className="grid gap-2"><Button type="button" variant="outline" disabled={busy} className="google-button w-full" onClick={() => void signInWith("google")}><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button><Button type="button" variant="outline" disabled={busy} className="w-full" onClick={() => void signInWith("lovable")}><LovableMark />Continue with Lovable</Button></div><p className="mt-5 text-center text-xs text-muted-foreground">{mode === "signup" ? "Already have an account?" : "New to Webora?"} <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Sign in" : "Create your account"}</button></p><p className="mt-4 text-center text-xs text-muted-foreground">By continuing, you agree to our <a className="text-primary underline-offset-4 hover:underline" href="/terms">Terms</a> and <a className="text-primary underline-offset-4 hover:underline" href="/privacy">Privacy Policy</a>.</p></section></main>;
}