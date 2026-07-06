import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Define como as notificações são exibidas quando o app está em primeiro plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function solicitarPermissaoNotificacao() {
  const { status: statusAtual } = await Notifications.getPermissionsAsync();
  let status = statusAtual;

  if (statusAtual !== "granted") {
    const resposta = await Notifications.requestPermissionsAsync();
    status = resposta.status;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("proximidade", {
      name: "Alertas de proximidade",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return status === "granted";
}

/**
 * Dispara uma notificação local imediata avisando sobre uma tarefa
 * próxima ao usuário.
 */
export async function notificarTarefaProxima(tarefa) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Você está perto de um local com tarefa pendente!",
      body: tarefa.nome_local
        ? `${tarefa.titulo} — ${tarefa.nome_local}`
        : tarefa.titulo,
      data: { tarefaId: tarefa.id },
    },
    trigger: null, // dispara imediatamente
  });
}
