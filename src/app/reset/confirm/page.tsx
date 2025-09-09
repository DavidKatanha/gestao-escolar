"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function ResetConfirmPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "/dashboard";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [type, setType] = useState<"success" | "error" | null>(null);
  const [checking, setChecking] = useState(true);

  // quando chega por e-mail, a sessão temporária é criada; garantimos que existe usuário antes de permitir update
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMsg("Link inválido ou expirado. Solicite novamente."); setType("error");
      }
      setChecking(false);
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null); setType(null);

    if (!password || !confirm) { setMsg("Preencha a nova senha."); setType("error"); return; }
    if (password !== confirm) { setMsg("As senhas não conferem."); setType("error"); return; }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setMsg(error.message); setType("error"); return; }

    setMsg("Senha alterada com sucesso!"); setType("success");
    setTimeout(() => router.push(`/login?redirect=${encodeURIComponent(redirect)}`), 800);
  }

  if (checking) return <div className="min-h-dvh grid place-items-center">Validando link…</div>;

  return (
    <div className="min-h-dvh grid place-items-center p-6 bg-gray-100">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3 border rounded-2xl p-6 bg-white shadow">
        <h1 className="text-xl font-bold text-center">Definir nova senha</h1>
        {msg && <p className={`p-3 rounded text-center ${type==="error"?"bg-red-100 text-red-700":"bg-green-100 text-green-700"}`}>{msg}</p>}
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Nova senha" value={password} onChange={e=>setPassword(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Confirmar senha" value={confirm} onChange={e=>setConfirm(e.target.value)} />
        <button className="w-full bg-blue-600 text-white rounded py-2">Salvar</button>
      </form>
    </div>
  );
}