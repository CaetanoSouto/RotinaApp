import { supabase } from "../lib/supabase";

/**
 * Busca as tarefas do usuário logado, com filtros opcionais
 * de prioridade e status (concluída ou não).
 *
 * @param {Object} filtros
 * @param {"alta"|"media"|"baixa"|null} filtros.prioridade
 * @param {"pendente"|"concluida"|null} filtros.status
 */
export async function listarTarefas({ prioridade, status } = {}) {
  let query = supabase
    .from("tarefas")
    .select("*")
    .order("created_at", { ascending: false });

  if (prioridade) {
    query = query.eq("prioridade", prioridade);
  }
  if (status === "concluida") {
    query = query.eq("concluida", true);
  } else if (status === "pendente") {
    query = query.eq("concluida", false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function buscarTarefaPorId(id) {
  const { data, error } = await supabase
    .from("tarefas")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function criarTarefa(tarefa) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;

  const { data, error } = await supabase
    .from("tarefas")
    .insert({
      user_id: userData.user.id,
      titulo: tarefa.titulo,
      descricao: tarefa.descricao ?? null,
      prioridade: tarefa.prioridade,
      concluida: false,
      latitude: tarefa.latitude ?? null,
      longitude: tarefa.longitude ?? null,
      nome_local: tarefa.nome_local ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function atualizarTarefa(id, alteracoes) {
  const { data, error } = await supabase
    .from("tarefas")
    .update(alteracoes)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function excluirTarefa(id) {
  const { error } = await supabase.from("tarefas").delete().eq("id", id);
  if (error) throw error;
}

export async function marcarComoConcluida(id, concluida = true) {
  return atualizarTarefa(id, { concluida });
}

/**
 * Retorna apenas as tarefas pendentes que possuem localização cadastrada.
 * Usado pela verificação de proximidade e pelo mapa.
 */
export async function listarTarefasPendentesComLocal() {
  const { data, error } = await supabase
    .from("tarefas")
    .select("*")
    .eq("concluida", false)
    .not("latitude", "is", null)
    .not("longitude", "is", null);
  if (error) throw error;
  return data;
}
