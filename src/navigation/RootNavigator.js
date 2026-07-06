import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import AuthStack from "./AuthStack";
import AppTabs from "./AppTabs";
import LoadingOverlay from "../components/LoadingOverlay";

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return <LoadingOverlay mensagem="Verificando sessão..." />;
  }

  return (
    <NavigationContainer>
      {session ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
