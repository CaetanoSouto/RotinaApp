import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import MapView, { Marker } from "react-native-maps";
import {
  buscarTarefaPorId,
  marcarComoConcluida,
  excluirTarefa,
} from "../../services/taskService";
import { limparNotificacaoDaTarefa } from "../../services/locationService";
import PriorityBadge from "../../components/PriorityBadge";
import LoadingOverlay from "../../components/LoadingOverlay";

export default function TaskDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [tarefa, setTarefa] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    try {
      const dados = await buscarTarefaPorId(id);
      setTarefa(dados);
    } catch (e) {
      Alert.alert("Erro", "Não foi possível carregar a tarefa.");
      navigation.goBack();
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleToggleConcluida() {
    try {
      const atualizada = await marcarComoConcluida(id, !tarefa.concluida);
      setTarefa(atualizada);
      if (atualizada.concluida) {
        await limparNotificacaoDaTarefa(id);
      }
    } catch (e) {
      Alert.alert("Erro", "Não foi possível atualizar a tarefa.");
    }
  }

  function handleExcluir() {
    Alert.alert("Excluir tarefa", "Esta ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await excluirTarefa(id);
            navigation.goBack();
          } catch (e) {
            Alert.alert("Erro", "Não foi possível excluir a tarefa.");
          }
        },
      },
    ]);
  }

  if (carregando || !tarefa) return <LoadingOverlay mensagem="Carregando tarefa..." />;

  const temLocal = tarefa.latitude != null && tarefa.longitude != null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <PriorityBadge prioridade={tarefa.prioridade} />
        <Text
          style={[styles.status, tarefa.concluida ? styles.statusOk : styles.statusPendente]}
        >
          {tarefa.concluida ? "Concluída" : "Pendente"}
        </Text>
      </View>

      <Text style={styles.titulo}>{tarefa.titulo}</Text>

      {tarefa.descricao ? (
        <Text style={styles.descricao}>{tarefa.descricao}</Text>
      ) : null}

      {tarefa.nome_local ? (
        <Text style={styles.local}>📍 {tarefa.nome_local}</Text>
      ) : null}

      {temLocal && (
        <View style={styles.mapaContainer}>
          <MapView
            style={styles.mapa}
            initialRegion={{
              latitude: tarefa.latitude,
              longitude: tarefa.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            <Marker coordinate={{ latitude: tarefa.latitude, longitude: tarefa.longitude }} />
          </MapView>
        </View>
      )}

      <TouchableOpacity style={styles.botaoConcluir} onPress={handleToggleConcluida}>
        <Text style={styles.botaoConcluirTexto}>
          {tarefa.concluida ? "Marcar como pendente" : "Marcar como concluída"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botaoEditar}
        onPress={() => navigation.navigate("TaskForm", { id: tarefa.id })}
      >
        <Text style={styles.botaoEditarTexto}>Editar tarefa</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoExcluir} onPress={handleExcluir}>
        <Text style={styles.botaoExcluirTexto}>Excluir tarefa</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  status: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusOk: {
    color: "#10B981",
  },
  statusPendente: {
    color: "#F59E0B",
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  descricao: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 8,
    lineHeight: 20,
  },
  local: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
  },
  mapaContainer: {
    height: 180,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 20,
  },
  mapa: {
    width: "100%",
    height: "100%",
  },
  botaoConcluir: {
    backgroundColor: "#4F46E5",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  botaoConcluirTexto: {
    color: "#fff",
    fontWeight: "700",
  },
  botaoEditar: {
    borderWidth: 1.5,
    borderColor: "#4F46E5",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  botaoEditarTexto: {
    color: "#4F46E5",
    fontWeight: "700",
  },
  botaoExcluir: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  botaoExcluirTexto: {
    color: "#EF4444",
    fontWeight: "600",
  },
});
