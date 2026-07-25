"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setMessage("");
    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    setMessage(error ? "No fue posible enviar el acceso. Revisa el correo e inténtalo nuevamente." : "Revisa tu correo: te enviamos un enlace seguro para ingresar.");
    setLoading(false);
  }
  return <form onSubmit={submit}><label>Correo autorizado<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@correo.cl" /></label><button disabled={loading}>{loading ? "Enviando…" : "Enviar enlace de acceso"}</button>{message && <p className="formMessage">{message}</p>}</form>;
}
