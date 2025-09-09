"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function ResetRequestPage() {
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "/dashboard";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [type, setType] = useState<"success" | "error" | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null); setType(null);
    if (!email) { setMsg("Informe seu e-mail."); setType("error"); return; }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset/confirm?redirect=${encodeURIComponent(redirect)}`
    });
    setLoading(false);

    if (error) { setMsg(error.message); setType("error"); return; }
    setMsg("Se o e-mail existir, enviaremos um link para redefinir a senha.");
    setType("success");
  }

  return (
    <div className="min-h-dvh grid place-items-center p-6 bg-gray-100">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3 border rounded-2xl p-6 bg-white shadow">
        <h1 className="text-xl font-bold text-center">Recuperar senha</h1>
        {msg && <p className={`p-3 rounded text-center ${type==="error"?"bg-red-100 text-red-700":"bg-green-100 text-green-700"}`}>{msg}</p>}
        <input className="w-full border rounded px-3 py-2" type="email" placeholder="Seu e-mail" value={email} onChange={e=>setEmail(e.target.value)} />
        <button disabled={loading} className="w-full bg-blue-600 text-white rounded py-2">{loading ? "Enviando..." : "Enviar link"}</button>
        <p className="text-center text-sm text-gray-600">
          Lembrou a senha? <a className="underline" href={`/login?redirect=${encodeURIComponent(redirect)}`}>Voltar ao login</a>
        </p>
      </form>
    </div>
  );
}