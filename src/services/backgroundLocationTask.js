import * as TaskManager from "expo-task-manager";
import { BACKGROUND_LOCATION_TASK } from "../utils/constants";
import { verificarProximidadeEEnotificar } from "./locationService";

/**
 * IMPORTANTE:
 * Atualizações de localização em segundo plano (background) exigem um
 * "development build" (EAS Build) — elas NÃO funcionam dentro do app
 * Expo Go a partir das versões recentes do Expo, tanto no iOS quanto,
 * com restrições, no Android.
 *
 * Este arquivo registra a tarefa corretamente para quando você gerar
 * um build de desenvolvimento (`npx expo run:android` / `eas build
 * --profile development`). Enquanto estiver testando pelo Expo Go,
 * o app usa a verificação em PRIMEIRO PLANO (foreground) implementada
 * em locationService.js, que funciona normalmente no Expo Go.
 */
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error("[BackgroundLocationTask] erro:", error);
    return;
  }
  if (data) {
    const { locations } = data;
    const localizacaoAtual = locations?.[0];
    if (localizacaoAtual) {
      await verificarProximidadeEEnotificar(
        localizacaoAtual.coords.latitude,
        localizacaoAtual.coords.longitude
      );
    }
  }
});
