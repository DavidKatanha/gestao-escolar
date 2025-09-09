import { supabase } from "@/lib/supabaseClient";

// Buscar alunos com dados do perfil
export async function getAlunos() {
  const { data, error } = await supabase
    .from("alunos")
    .select(`
      id, idade, turma,
      profile:profile_id ( nome, email, role )
    `);
  if (error) throw error;
  return data;
}

// Criar aluno para o usuário logado
export async function createAluno(idade: number, turma: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const { data, error } = await supabase
    .from("alunos")
    .insert([{ profile_id: user.id, idade, turma }])
    .select()
    .single();

  if (error) throw error;
  return data;
}
