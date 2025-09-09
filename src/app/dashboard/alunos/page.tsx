"use client";

import { useEffect, useState } from "react";
import { getAlunos, createAluno } from "@/services/alunos";

export default function AlunosPage() {
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Buscar alunos ao carregar a página
  useEffect(() => {
    (async () => {
      try {
        const data = await getAlunos();
        setAlunos(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Criar aluno de teste
  async function handleAdd() {
    try {
      const novo = await createAluno(14, "8º A");
      setAlunos((prev) => [...prev, novo]);
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) return <p>Carregando alunos...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Gestão de Alunos</h1>

      <button
        onClick={handleAdd}
        className="mb-4 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Adicionar aluno
      </button>

      <ul className="space-y-2">
        {alunos.map((a) => (
          <li key={a.id} className="p-3 bg-gray-100 rounded">
            <strong>{a.profile.nome}</strong> — {a.turma} ({a.idade} anos)
          </li>
        ))}
      </ul>
    </div>
  );
}
