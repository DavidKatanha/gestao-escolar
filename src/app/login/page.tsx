"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const redirect = sp.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [type, setType] = useState<"success" | "error" | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setType(null);

    if (!email || !password) {
      setMsg("Por favor, preencha todos os campos.");
      setType("error");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setMsg(error.message);
      setType("error");
      return;
    }

    setMsg("Login realizado com sucesso!");
    setType("success");
    router.push(redirect); // ✅ volta para a rota protegida original
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleLogin} className="flex flex-col gap-6 p-8 border rounded-2xl bg-white w-full max-w-sm shadow">
        <h2 className="text-2xl font-bold text-center">Entrar</h2>

        {msg && (
          <div className={`p-3 rounded text-center ${type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
            {msg}
          </div>
        )}

        <input
          className="p-3 border rounded"
          type="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          autoComplete="email"
        />
        <input
          className="p-3 border rounded"
          type="password"
          placeholder="Sua senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          autoComplete="current-password"
        />

        <button className={`bg-blue-600 text-white p-3 rounded ${loading ? "opacity-60 cursor-not-allowed" : ""}`} disabled={loading}>
          {loading ? "Aguarde..." : "Entrar"}
        </button>

        <div className="text-sm text-center text-gray-600">
          <a href="/reset" className="underline">Esqueci minha senha</a>
        </div>
      </form>
    </div>
  );
}