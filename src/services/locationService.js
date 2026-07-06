import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { calcularDistanciaMetros } from "../utils/distance";
import {
  BACKGROUND_LOCATION_TASK,
  RAIO_ALERTA_PADRAO,
  STORAGE_KEYS,
} from "../utils/constants";
import { listarTarefasPendentesComLocal } from "./taskService";
import { notificarTarefaProxima } from "./notificationService";

export async function solicitarPermissaoLocalizacaoForeground() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

export async function solicitarPermissaoLocalizacaoBackground() {
  const { status } = await Location.requestBackgroundPermissionsAsync();
  return status === "granted";
}

export async function obterLocalizacaoAtual() {
  const { status } = await Location.getForegroundPermissionsAsync();
  if (status !== "granted") {
    const concedida = await solicitarPermissaoLocalizacaoForeground();
    if (!concedida) return null;
  }
  const posicao = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return posicao.coords;
}

export async function obterRaioAlerta() {
  const valor = await AsyncStorage.getItem(STORAGE_KEYS.RAIO_ALERTA);
  return valor ? Number(valor) : RAIO_ALERTA_PADRAO;
}

export async function salvarRaioAlerta(metros) {
  await AsyncStorage.setItem(STORAGE_KEYS.RAIO_ALERTA, String(metros));
}

async function obterTarefasJaNotificadas() {
  const valor = await AsyncStorage.getItem(STORAGE_KEYS.TAREFAS_NOTIFICADAS);
  return valor ? JSON.parse(valor) : [];
}

async function marcarTarefaComoNotificada(id) {
  const atuais = await obterTarefasJaNotificadas();
  if (!atuais.includes(id)) {
    atuais.push(id);
    await AsyncStorage.setItem(
      STORAGE_KEYS.TAREFAS_NOTIFICADAS,
      JSON.stringify(atuais)
    );
  }
}

/**
 * Limpa o registro de "já notificado" para uma tarefa. Chame isso quando
 * a tarefa for editada, concluída ou tiver sua localização alterada,
 * para que ela possa notificar novamente se necessário.
 */
export async function limparNotificacaoDaTarefa(id) {
  const atuais = await obterTarefasJaNotificadas();
  const filtradas = atuais.filter((t) => t !== id);
  await AsyncStorage.setItem(
    STORAGE_KEYS.TAREFAS_NOTIFICADAS,
    JSON.stringify(filtradas)
  );
}

/**
 * Compara a posição atual com as tarefas pendentes que têm local
 * cadastrado e dispara notificação para as que estão dentro do raio
 * configurado, evitando notificar a mesma tarefa repetidamente.
 */
export async function verificarProximidadeEEnotificar(latitude, longitude) {
  try {
    const [tarefas, raio, jaNotificadas] = await Promise.all([
      listarTarefasPendentesComLocal(),
      obterRaioAlerta(),
      obterTarefasJaNotificadas(),
    ]);

    for (const tarefa of tarefas) {
      if (jaNotificadas.includes(tarefa.id)) continue;

      const distancia = calcularDistanciaMetros(
        latitude,
        longitude,
        tarefa.latitude,
        tarefa.longitude
      );

      if (distancia <= raio) {
        await notificarTarefaProxima(tarefa);
        await marcarTarefaComoNotificada(tarefa.id);
      }
    }
  } catch (erro) {
    console.error("[locationService] Erro ao verificar proximidade:", erro);
  }
}

/**
 * Inicia a verificação periódica de proximidade EM PRIMEIRO PLANO
 * (funciona no Expo Go). Retorna uma função para parar a verificação.
 */
export function iniciarVerificacaoPeriodicaForeground(intervaloMs) {
  const id = setInterval(async () => {
    const coords = await obterLocalizacaoAtual();
    if (coords) {
      await verificarProximidadeEEnotificar(coords.latitude, coords.longitude);
    }
  }, intervaloMs);

  return () => clearInterval(id);
}

/**
 * Inicia o monitoramento de localização em SEGUNDO PLANO usando
 * expo-location + expo-task-manager.
 *
 * ATENÇÃO: só funciona em um development build (EAS Build), não
 * funciona dentro do Expo Go. Ao rodar no Expo Go, esta função
 * detecta o ambiente e não faz nada (evita crash), e o app continua
 * funcionando com a verificação em primeiro plano.
 */
export async function iniciarMonitoramentoBackground() {
  const isExpoGo = globalThis.expo?.modules?.ExpoGo != null;
  if (isExpoGo) {
    console.warn(
      "[locationService] Localização em segundo plano não é suportada no Expo Go. " +
        "Use a verificação em primeiro plano ou gere um development build."
    );
    return false;
  }

  const foregroundOk = await solicitarPermissaoLocalizacaoForeground();
  if (!foregroundOk) return false;

  const backgroundOk = await solicitarPermissaoLocalizacaoBackground();
  if (!backgroundOk) return false;

  const jaRegistrado = await Location.hasStartedLocationUpdatesAsync(
    BACKGROUND_LOCATION_TASK
  ).catch(() => false);

  if (!jaRegistrado) {
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 60000, // 1 min
      distanceInterval: 50, // metros
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "RotinaApp",
        notificationBody: "Monitorando proximidade de tarefas pendentes",
      },
    });
  }
  return true;
}

export async function pararMonitoramentoBackground() {
  const jaRegistrado = await Location.hasStartedLocationUpdatesAsync(
    BACKGROUND_LOCATION_TASK
  ).catch(() => false);
  if (jaRegistrado) {
    await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
  }
}
