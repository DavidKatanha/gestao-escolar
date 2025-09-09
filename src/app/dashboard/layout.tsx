'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient"; // ✅ import absoluto
import { useEffect, useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
      } else {
        setUser(data.user);
      }
    };
    getUser();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-700 text-white flex flex-col p-4">
        <h2 className="text-2xl font-bold mb-6">Gestão Escolar</h2>

        <nav className="flex flex-col gap-2">
          <Link
            href="/dashboard"
            className={`px-3 py-2 rounded-lg hover:bg-blue-600 ${
              pathname === "/dashboard" ? "bg-blue-800" : ""
            }`}
          >
            Início
          </Link>
          <Link
            href="/dashboard/alunos"
            className={`px-3 py-2 rounded-lg hover:bg-blue-600 ${
              pathname === "/dashboard/alunos" ? "bg-blue-800" : ""
            }`}
          >
            Alunos
          </Link>
          <Link
            href="/dashboard/professores"
            className={`px-3 py-2 rounded-lg hover:bg-blue-600 ${
              pathname === "/dashboard/professores" ? "bg-blue-800" : ""
            }`}
          >
            Professores
          </Link>
          <Link
            href="/dashboard/turmas"
            className={`px-3 py-2 rounded-lg hover:bg-blue-600 ${
              pathname === "/dashboard/turmas" ? "bg-blue-800" : ""
            }`}
          >
            Turmas
          </Link>
          <Link
            href="/dashboard/relatorios"
            className={`px-3 py-2 rounded-lg hover:bg-blue-600 ${
              pathname === "/dashboard/relatorios" ? "bg-blue-800" : ""
            }`}
          >
            Relatórios
          </Link>
        </nav>

        <div className="mt-auto">
          <button
            onClick={handleLogout}
            className="w-full mt-6 bg-red-500 px-3 py-2 rounded-lg hover:bg-red-600"
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 p-6 overflow-y-auto">{children}</main>
    </div>
  );
}
