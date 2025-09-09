"use client";

import { useMemo, useState } from "react";

export type Column<Row> = {
  key: string;                           // caminho (ex: "profile.nome" ou "turma")
  header: string;                        // rótulo do cabeçalho
  sortable?: boolean;                    // pode ordenar?
  width?: string;                        // opcional (ex: "w-48")
  render?: (row: Row) => React.ReactNode;// render custom por célula
  valueGetter?: (row: Row) => any;       // para sort/busca quando render é custom
};

export type DataTableProps<Row> = {
  rows: Row[];
  columns: Column<Row>[];
  pageSize?: number;
  // Busca simples: informe funções/caminhos para rastrear
  searchable?: ((row: Row) => string[])[];
  // Ações por linha (botões etc.)
  actionsRenderer?: (row: Row) => React.ReactNode;
  // Texto do placeholder da busca
  searchPlaceholder?: string;
};

function getDeep(obj: any, path: string) {
  return path.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);
}

export default function DataTable<Row>({
  rows,
  columns,
  pageSize = 8,
  searchable = [],
  actionsRenderer,
  searchPlaceholder = "Buscar…",
}: DataTableProps<Row>) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    if (!q.trim()) return rows;
    const query = q.toLowerCase();
    return rows.filter((row) => {
      const buckets: string[] = [];
      // coleta valores de colunas básicas
      columns.forEach((c) => {
        const baseVal = c.valueGetter ? c.valueGetter(row) : getDeep(row, c.key);
        if (baseVal != null && (typeof baseVal === "string" || typeof baseVal === "number")) {
          buckets.push(String(baseVal));
        }
      });
      // coleta extras do prop searchable
      searchable.forEach((fn) => {
        buckets.push(...fn(row));
      });
      return buckets.some((b) => String(b).toLowerCase().includes(query));
    });
  }, [q, rows, columns, searchable]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = col?.valueGetter ? col.valueGetter(a) : getDeep(a, sortKey);
      const vb = col?.valueGetter ? col.valueGetter(b) : getDeep(b, sortKey);
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return String(va ?? "").localeCompare(String(vb ?? "")) * dir;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  );

  function toggleSort(key: string, sortable?: boolean) {
    if (!sortable) return;
    setPage(1);
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <input
            className="border rounded w-full sm:w-80 pl-9 pr-3 py-2"
            placeholder={searchPlaceholder}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <span className="absolute left-2 top-2.5 text-gray-500">🔎</span>
        </div>

        <div className="text-sm text-gray-600">
          {sorted.length} resultado{sorted.length === 1 ? "" : "s"} • página {page}/{totalPages}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow ring-1 ring-black/5">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`px-4 py-3 select-none ${c.sortable ? "cursor-pointer" : ""} ${c.width ?? ""}`}
                  onClick={() => toggleSort(c.key, c.sortable)}
                  title={c.sortable ? "Ordenar" : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.header}
                    {c.sortable && (
                      <span className={`text-xs ${sortKey === c.key ? "opacity-100" : "opacity-30"}`}>
                        {sortKey === c.key ? (sortDir === "asc" ? "▲" : "▼") : "▲"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
              {actionsRenderer && <th className="px-4 py-3 text-right">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 && (
              <tr>
                <td className="px-4 py-16 text-center text-gray-500" colSpan={columns.length + (actionsRenderer ? 1 : 0)}>
                  Nenhum registro encontrado.
                </td>
              </tr>
            )}
            {paginated.map((row: any, idx: number) => (
              <tr key={row.id ?? idx} className="border-t">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3">
                    {c.render ? c.render(row) : String(c.valueGetter ? c.valueGetter(row) : getDeep(row, c.key) ?? "—")}
                  </td>
                ))}
                {actionsRenderer && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">{actionsRenderer(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-gray-600">
          Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} de {sorted.length}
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