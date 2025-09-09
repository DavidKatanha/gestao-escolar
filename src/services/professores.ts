import { supabase } from "@/lib/supabaseClient";

export type ProfessorRow = {
  id: number;
  profile_id: string; // uuid
  disciplina: string | null;
  salario: number | null;
  profile?: { nome: string; email: string; role: string };
};

const SELECT = `
  id, profile_id, disciplina, salario,
  profile:profile_id ( nome, email, role )
` as const;

// LISTAR professores (com dados do perfil)
export async function getProfessores(): Promise<ProfessorRow[]> {
  const { data, error } = await supabase
    .from("professores")
    .select(SELECT)
    .order("id", { ascending: true });

  if (error) throw error;
  // data já é ProfessorRow[] de fato (pela forma do SELECT), mas o SDK tipa como any
  return data as unknown as ProfessorRow[];
}

// CRIAR professor (para o usuário logado)
export async function createProfessor(
  disciplina: string,
  salario: number
): Promise<ProfessorRow> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const { data, error } = await supabase
    .from("professores")
    .insert([{ profile_id: user.id, disciplina, salario }])
    .select(SELECT)
    .single();

  if (error) throw error;
  return data as unknown as ProfessorRow;
}

// ATUALIZAR professor (do próprio usuário)
export async function updateProfessor(
  id: number,
  fields: Partial<{ disciplina: string; salario: number }>
): Promise<ProfessorRow> {
  const { data, error } = await supabase
    .from("professores")
    .update(fields)
    .eq("id", id)
    .select(SELECT)
    .single();

  if (error) throw error;
  return data as unknown as ProfessorRow;
}

// EXCLUIR professor (do próprio usuário)
export async function deleteProfessor(id: number): Promise<void> {
  const { error } = await supabase.from("professores").delete().eq("id", id);
  if (error) throw error;
}