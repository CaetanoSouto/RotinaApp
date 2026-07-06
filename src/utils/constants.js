export const PRIORIDADES = {
  alta: { label: "Alta", cor: "#EF4444" },
  media: { label: "Média", cor: "#F59E0B" },
  baixa: { label: "Baixa", cor: "#10B981" },
};

export const STORAGE_KEYS = {
  RAIO_ALERTA: "@rotinaapp:raio_alerta_metros",
  TAREFAS_NOTIFICADAS: "@rotinaapp:tarefas_notificadas",
};

// Raio padrão (em metros) para disparo de notificação de proximidade
export const RAIO_ALERTA_PADRAO = 200;

// Intervalo (em ms) da verificação periódica de proximidade em primeiro plano
export const INTERVALO_VERIFICACAO_MS = 30000; // 30s

// Nome da tarefa em segundo plano (expo-task-manager)
export const BACKGROUND_LOCATION_TASK = "ROTINAAPP_BACKGROUND_LOCATION_TASK";
