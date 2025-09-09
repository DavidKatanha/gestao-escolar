"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function SignupPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [type, setType] = useState<"success" | "error" | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null); setType(null);

    if (!email || !password || !confirm) {
      setMsg("Preencha todos os campos."); setType("error"); return;
    }
    if (password !== confirm) {
      setMsg("As senhas não conferem."); setType("error"); return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?redirect=${encodeURIComponent(redirect)}`,
        data: { name }, // vai para raw_user_meta_data -> usado no trigger de profiles
      },
    });
    setLoading(false);

    if (error) {
      setMsg(error.message); setType("error"); return;
    }

    setMsg("Cadastro iniciado! Verifique seu e-mail para confirmar a conta.");
    setType("success");
  }

  return (
    <div className="min-h-dvh grid place-items-center p-6 bg-gray-100">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3 border rounded-2xl p-6 bg-white shadow">
        <h1 className="text-xl font-bold text-center">Criar conta</h1>
        {msg && <p className={`p-3 rounded text-center ${type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{msg}</p>}
        <input className="w-full border rounded px-3 py-2" placeholder="Nome" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" type="email" placeholder="E-mail" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Senha" value={password} onChange={e=>setPassword(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Confirmar senha" value={confirm} onChange={e=>setConfirm(e.target.value)} />
        <button disabled={loading} className="w-full bg-blue-600 text-white rounded py-2">{loading ? "Enviando..." : "Cadastrar"}</button>
        <p className="text-center text-sm text-gray-600">
          Já tem conta? <a className="underline" href={`/login?redirect=${encodeURIComponent(redirect)}`}>Entrar</a>
        </p>
      </form>
    </div>
  );
}