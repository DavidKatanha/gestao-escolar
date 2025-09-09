"use client";

import { useEffect, useState, useMemo } from "react";
import DataTable, { Column } from "@/components/DataTable";
import {
  getProfessores,
  createProfessor,
  updateProfessor,
  deleteProfessor,
  type ProfessorRow,   // ⬅ importa o tipo do serviço
} from "@/services/professores";

type Row = ProfessorRow; // ⬅ evita duplicar tipo


type Sort = { key: keyof Row | "profile.nome" | "profile.email" | "salario"; dir: "asc" | "desc" };

export default function ProfessoresPage() {
  const [data, setData] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  // form
  const [disciplina, setDisciplina] = useState("");
  const [salario, setSalario] = useState<string>("");

  // table controls
  const [q, setQ] = useState(""); // search
  const [sort, setSort] = useState<Sort>({ key: "profile.nome", dir: "asc" });
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    (async () => {
      const res = await getProfessores();
      setData(res);
      setLoading(false);
    })();
  }, []);

  // derived: filtered + sorted
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let rows = [...data];

    if (query) {
      rows = rows.filter((r) => {
        const nome = r.profile?.nome?.toLowerCase() ?? "";
        const email = r.profile?.email?.toLowerCase() ?? "";
        const disc = (r.disciplina ?? "").toLowerCase();
        return nome.includes(query) || email.includes(query) || disc.includes(query);
      });
    }

    rows.sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      const getVal = (r: Row) => {
        if (sort.key === "profile.nome") return r.profile?.nome ?? "";
        if (sort.key === "profile.email") return r.profile?.email ?? "";
        if (sort.key === "salario") return r.salario ?? 0;
        return (r as any)[sort.key] ?? "";
      };
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });

    return rows;
  }, [data, q, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: Sort["key"]) {
    setPage(1);
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!disciplina) return;
    const novo = await createProfessor(disciplina, Number(salario || 0));
    setData((prev) => [...prev, novo]);
    setDisciplina("");
    setSalario("");
  }

  async function handleEdit(row: Row) {
    const nova = prompt("Atualizar disciplina:", row.disciplina ?? "");
    if (nova == null) return;
    const updated = await updateProfessor(row.id, { disciplina: nova });
    setData((prev) => prev.map((p) => (p.id === row.id ? updated : p)));
  }

  async function handleDelete(row: Row) {
    if (!confirm(`Excluir "${row.profile?.nome ?? "Professor"}"?`)) return;
    await deleteProfessor(row.id);
    setData((prev) => prev.filter((p) => p.id !== row.id));
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="h-6 w-40 bg-gray-200 rounded mb-4 animate-pulse" />
        <div className="h-10 w-full bg-gray-200 rounded mb-6 animate-pulse" />
        <div className="h-72 w-full bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Professores</h1>
          <p className="text-sm text-gray-600">Gerencie docentes, disciplinas e salários.</p>
        </div>

        <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col">
            <label className="text-xs text-gray-600">Disciplina</label>
            <input
              className="border rounded px-3 py-2 min-w-48"
              value={disciplina}
              onChange={(e) => setDisciplina(e.target.value)}
              placeholder="Matemática"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-gray-600">Salário</label>
            <input
              className="border rounded px-3 py-2"
              type="number"
              step="0.01"
              value={salario}
              onChange={(e) => setSalario(e.target.value)}
              placeholder="3500.00"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded bg-blue-600 text-white font-medium"
          >
            Adicionar
          </button>
        </form>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <input
            className="border rounded w-full sm:w-80 pl-9 pr-3 py-2"
            placeholder="Buscar por nome, email ou disciplina…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <span className="absolute left-2 top-2.5 text-gray-500">🔎</span>
        </div>

        <div className="text-sm text-gray-600">
          {filtered.length} resultado{filtered.length === 1 ? "" : "s"} • página {page}/{totalPages}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow ring-1 ring-black/5">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <Th
                label="Nome"
                active={sort.key === "profile.nome"}
                dir={sort.dir}
                onClick={() => toggleSort("profile.nome")}
              />
              <Th
                label="Email"
                active={sort.key === "profile.email"}
                dir={sort.dir}
                onClick={() => toggleSort("profile.email")}
              />
              <Th
                label="Disciplina"
                active={sort.key === "disciplina"}
                dir={sort.dir}
                onClick={() => toggleSort("disciplina")}
              />
              <Th
                label="Salário"
                active={sort.key === "salario"}
                dir={sort.dir}
                onClick={() => toggleSort("salario")}
              />
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 && (
              <tr>
                <td className="px-4 py-16 text-center text-gray-500" colSpan={5}>
                  Nenhum professor encontrado.
                </td>
              </tr>
            )}
            {paginated.map((row) => (
              <tr key={row.id} className="border-t">
                <td className="px-4 py-3 font-medium">{row.profile?.nome ?? "—"}</td>
                <td className="px-4 py-3 text-gray-700">{row.profile?.email ?? "—"}</td>
                <td className="px-4 py-3">{row.disciplina ?? "—"}</td>
                <td className="px-4 py-3">
                  {row.salario != null ? row.salario.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleEdit(row)}
                      className="px-3 py-1 rounded bg-amber-500/90 text-white hover:bg-amber-500"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(row)}
                      className="px-3 py-1 rounded bg-red-600/90 text-white hover:bg-red-600"
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-gray-600">
          Mostrando {(page - 1) * pageSize + 1}–
          {Math.min(page * pageSize, filtered.length)} de {filtered.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 border rounded disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Anterior
          </button>
          <button
            className="px-3 py-1 border rounded disabled:opacity-40"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}

/** Table header with sort indicator */
function Th({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active?: boolean;
  dir?: "asc" | "desc";
  onClick?: () => void;
}) {
  return (
    <th
      className="px-4 py-3 select-none cursor-pointer"
      onClick={onClick}
      title="Ordenar"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <span className={`text-xs ${active ? "opacity-100" : "opacity-30"}`}>
          {active ? (dir === "asc" ? "▲" : "▼") : "▲"}
        </span>
      </span>
    </th>
  );
}
