import { useEffect, useState } from "react";
import { Cloud } from "lucide-react";
import { useLanguage } from "../lib/i18n";
import { cloudSignedIn } from "../lib/cloud";
import type { CloudState } from "../lib/cloudSync";
import { demoActive, SAMPLE_PERSON } from "../lib/demo";

// The quiet line above the wardrobe that offers to keep it on every device.
// Shown only when accounts are switched on (see lib/cloud.ts).

const COPY = {
  en: {
    title: "Keep your wardrobe on every device",
    body: "Sign in with your email. We send a link, no password needed.",
    open: "Sign in", email: "Email address", send: "Email me a link", sending: "Sending…",
    sent: (e: string) => `Check ${e} for your sign-in link. You can close this page.`,
    signedIn: (e: string) => `Signed in as ${e}`,
    synced: "Your wardrobe is saved to your account.", syncing: "Syncing…",
    out: "Sign out", retry: "Try again", error: "Couldn't sync just now.",
    note: "Your email and wardrobe are kept with our database provider, Supabase. Write to hello@wornwith.care to delete them.",
  },
  fr: {
    title: "Votre garde-robe sur tous vos appareils",
    body: "Connectez-vous avec votre e-mail. Nous envoyons un lien, sans mot de passe.",
    open: "Se connecter", email: "Adresse e-mail", send: "Recevoir un lien", sending: "Envoi…",
    sent: (e: string) => `Consultez ${e} pour votre lien de connexion. Vous pouvez fermer cette page.`,
    signedIn: (e: string) => `Connecté·e : ${e}`,
    synced: "Votre garde-robe est enregistrée sur votre compte.", syncing: "Synchronisation…",
    out: "Se déconnecter", retry: "Réessayer", error: "Synchronisation impossible pour le moment.",
    note: "Votre e-mail et votre garde-robe sont conservés chez notre hébergeur de données, Supabase. Écrivez à hello@wornwith.care pour les supprimer.",
  },
  pt: {
    title: "O seu guarda-roupa em todos os dispositivos",
    body: "Inicie sessão com o seu e-mail. Enviamos uma ligação, sem palavra-passe.",
    open: "Iniciar sessão", email: "Endereço de e-mail", send: "Enviar ligação", sending: "A enviar…",
    sent: (e: string) => `Consulte ${e} para abrir a ligação de acesso. Pode fechar esta página.`,
    signedIn: (e: string) => `Sessão iniciada como ${e}`,
    synced: "O seu guarda-roupa está guardado na sua conta.", syncing: "A sincronizar…",
    out: "Terminar sessão", retry: "Tentar de novo", error: "Não foi possível sincronizar agora.",
    note: "O seu e-mail e guarda-roupa ficam guardados no nosso fornecedor de base de dados, a Supabase. Escreva para hello@wornwith.care para os apagar.",
  },
} as const;

type Sync = typeof import("../lib/cloudSync");

export default function CloudRow() {
  const { lang } = useLanguage();
  const c = COPY[(lang as keyof typeof COPY)] ?? COPY.en;
  const [mod, setMod] = useState<Sync | null>(null);
  const demo = demoActive();
  const [st, setSt] = useState<CloudState>(demo ? { status: "signed_in", email: SAMPLE_PERSON.email } : { status: cloudSignedIn() ? "syncing" : "signed_out" });
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  // Load the sync code only for a signed-in visitor or once the form opens.
  useEffect(() => {
    if (demo || (!cloudSignedIn() && !open)) return;
    let off = () => {};
    void import("../lib/cloudSync").then(async (m) => {
      setMod(m);
      off = m.onCloudState(setSt);
      await m.initCloud();
      setSt(m.getCloudState());
    });
    return () => off();
  }, [open, demo]);

  const signedIn = st.status === "signed_in" || st.status === "syncing" || (st.status === "error" && !!st.email);

  return (
    <div className="mt-3 mb-6 rounded-card border border-line p-4 md:p-5 flex items-start gap-3.5">
      <span className="shrink-0 w-10 h-10 rounded-full bg-ink/[0.05] flex items-center justify-center text-ink" aria-hidden="true"><Cloud size={17} strokeWidth={1.3} /></span>
      <div className="min-w-0 flex-1" aria-live="polite">
        {signedIn ? (
          <>
            <p className="font-display italic text-[18px] leading-tight text-ink">{st.email ? c.signedIn(st.email) : c.syncing}</p>
            <p className="mt-1 font-sans text-[12px] text-clay">{st.status === "syncing" ? c.syncing : st.status === "error" ? c.error : c.synced}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {st.status === "error" && <button type="button" onClick={() => mod?.syncNow()} className="btn-primary !min-h-[38px] !py-2 !px-4">{c.retry}</button>}
              {!demo && <button type="button" onClick={() => mod?.signOut()} className="btn-secondary !min-h-[38px] !py-2 !px-4">{c.out}</button>}
            </div>
          </>
        ) : st.status === "sent" ? (
          <p className="font-sans text-[13px] text-ink leading-relaxed">{c.sent(st.email ?? email)}</p>
        ) : (
          <>
            <p className="font-display italic text-[18px] leading-tight text-ink">{c.title}</p>
            <p className="mt-1 font-sans text-[12px] text-clay leading-relaxed">{c.body}</p>
            {!open ? (
              <button type="button" onClick={() => setOpen(true)} className="btn-secondary mt-3 !min-h-[38px] !py-2 !px-4">{c.open}</button>
            ) : (
              <form
                className="mt-3 flex flex-wrap gap-2"
                onSubmit={(e) => { e.preventDefault(); if (mod && email.includes("@")) void mod.sendSignInLink(email.trim()); }}
              >
                <label className="sr-only" htmlFor="cloud-email">{c.email}</label>
                <input
                  id="cloud-email" type="email" required autoComplete="email" inputMode="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} placeholder={c.email}
                  className="flex-1 min-w-[200px] min-h-[44px] rounded-full border border-line bg-paper px-4 font-sans text-[14px] text-ink placeholder:text-clay focus:outline-none focus:border-ink"
                />
                <button type="submit" disabled={!mod || st.status === "sending"} className="btn-primary !min-h-[44px] disabled:opacity-60">{st.status === "sending" ? c.sending : c.send}</button>
                {st.status === "error" && <p className="w-full font-sans text-[12px] text-[#8E3D52]">{st.error ?? c.error}</p>}
              </form>
            )}
            <p className="mt-3 font-sans text-[11px] text-clay leading-relaxed">{c.note}</p>
          </>
        )}
      </div>
    </div>
  );
}
