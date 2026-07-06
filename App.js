import React, { useEffect, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/contexts/AuthContext";
import RootNavigator from "./src/navigation/RootNavigator";
import { solicitarPermissaoNotificacao } from "./src/services/notificationService";
import { iniciarVerificacaoPeriodicaForeground } from "./src/services/locationService";
import { INTERVALO_VERIFICACAO_MS } from "./src/utils/constants";

// Registra a definição da tarefa de segundo plano (necessário para
// quando o app for compilado como development build via EAS Build).
import "./src/services/backgroundLocationTask";

function VerificacaoProximidade() {
  const { session } = useAuth();
  const pararVerificacaoRef = useRef(null);

  useEffect(() => {
    solicitarPermissaoNotificacao();
  }, []);

  useEffect(() => {
    if (session) {
      pararVerificacaoRef.current = iniciarVerificacaoPeriodicaForeground(
        INTERVALO_VERIFICACAO_MS
      );
    }
    return () => {
      if (pararVerificacaoRef.current) {
        pararVerificacaoRef.current();
        pararVerificacaoRef.current = null;
      }
    };
  }, [session]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <VerificacaoProximidade />
      <RootNavigator />
    </AuthProvider>
  );
}
