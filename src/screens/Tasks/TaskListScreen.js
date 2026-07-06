import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../../contexts/AuthContext";
import { listarTarefas, marcarComoConcluida } from "../../services/taskService";
import { limparNotificacaoDaTarefa } from "../../services/locationService";
import TaskItem from "../../components/TaskItem";
import FilterBar from "../../components/FilterBar";
import LoadingOverlay from "../../components/LoadingOverlay";

export default function TaskListScreen({ navigation }) {
  const { signOut } = useAuth();
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);
  const [status, setStatus] = useState(null);
  const [prioridade, setPrioridade] = useState(null);

  async function carregarTarefas({ isRefresh = false } = {}) {
    try {
      isRefresh ? setAtualizando(true) : setCarregando(true);
      setErro(null);
      const dados = await listarTarefas({ status, prioridade });
      setTarefas(dados);
    } catch (e) {
      setErro("Não foi possível carregar suas tarefas. Verifique sua conexão.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarTarefas();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, prioridade])
  );

  async function handleToggleConcluida(tarefa) {
    try {
      await marcarComoConcluida(tarefa.id, !tarefa.concluida);
      if (!tarefa.concluida) {
        // Se está sendo concluída, remove do registro de notificadas
        await limparNotificacaoDaTarefa(tarefa.id);
      }
      carregarTarefas();
    } catch (e) {
      Alert.alert("Erro", "Não foi possível atualizar a tarefa.");
    }
  }

  function handleLogout() {
    Alert.alert("Sair", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: signOut },
    ]);
  }

  if (carregando) return <LoadingOverlay mensagem="Carregando tarefas..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Minhas Tarefas</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.sair}>Sair</Text>
        </TouchableOpacity>
      </View>

      <FilterBar
        status={status}
        prioridade={prioridade}
        onChangeStatus={setStatus}
        onChangePrioridade={setPrioridade}
      />

      {erro ? (
        <View style={styles.centro}>
          <Text style={styles.erro}>{erro}</Text>
          <TouchableOpacity onPress={() => carregarTarefas()}>
            <Text style={styles.tentarNovamente}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : tarefas.length === 0 ? (
        <View style={styles.centro}>
          <Text style={styles.vazioEmoji}>🗒️</Text>
          <Text style={styles.vazioTexto}>Nenhuma tarefa encontrada</Text>
          <Text style={styles.vazioSubtexto}>
            Toque no botão + para criar sua primeira tarefa
          </Text>
        </View>
      ) : (
        <FlatList
          data={tarefas}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarTarefas({ isRefresh: true })}
            />
          }
          renderItem={({ item }) => (
            <TaskItem
              tarefa={item}
              onPress={() => navigation.navigate("TaskDetail", { id: item.id })}
              onToggleConcluida={() => handleToggleConcluida(item)}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("TaskForm")}
      >
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 4,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
  },
  sair: {
    color: "#EF4444",
    fontWeight: "600",
  },
  lista: {
    paddingTop: 8,
    paddingBottom: 100,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  fabTexto: {
    color: "#fff",
    fontSize: 30,
    lineHeight: 32,
  },
  centro: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  vazioEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  vazioTexto: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  vazioSubtexto: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 4,
    textAlign: "center",
  },
  erro: {
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 8,
  },
  tentarNovamente: {
    color: "#4F46E5",
    fontWeight: "600",
  },
});
