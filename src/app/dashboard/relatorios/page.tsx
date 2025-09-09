export default function RelatoriosPage() {
    const relatorios = [
      { id: 1, titulo: "Frequência Mensal", data: "01/09/2025" },
      { id: 2, titulo: "Notas do 2º Trimestre", data: "15/09/2025" },
      { id: 3, titulo: "Desempenho por Turma", data: "20/09/2025" },
    ];
  
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Relatórios</h1>
  
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left border-b">ID</th>
                <th className="px-4 py-2 text-left border-b">Título</th>
                <th className="px-4 py-2 text-left border-b">Data</th>
              </tr>
            </thead>
            <tbody>
              {relatorios.map((rel) => (
                <tr key={rel.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border-b">{rel.id}</td>
                  <td className="px-4 py-2 border-b">{rel.titulo}</td>
                  <td className="px-4 py-2 border-b">{rel.data}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  