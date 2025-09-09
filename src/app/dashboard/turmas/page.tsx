export default function TurmasPage() {
    const turmas = [
      { id: 1, nome: "8ª A", turno: "Manhã", qtdAlunos: 30 },
      { id: 2, nome: "9ª B", turno: "Tarde", qtdAlunos: 28 },
      { id: 3, nome: "7ª C", turno: "Manhã", qtdAlunos: 32 },
    ];
  
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Gestão de Turmas</h1>
  
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left border-b">ID</th>
                <th className="px-4 py-2 text-left border-b">Nome</th>
                <th className="px-4 py-2 text-left border-b">Turno</th>
                <th className="px-4 py-2 text-left border-b">Qtd. Alunos</th>
              </tr>
            </thead>
            <tbody>
              {turmas.map((turma) => (
                <tr key={turma.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border-b">{turma.id}</td>
                  <td className="px-4 py-2 border-b">{turma.nome}</td>
                  <td className="px-4 py-2 border-b">{turma.turno}</td>
                  <td className="px-4 py-2 border-b">{turma.qtdAlunos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  