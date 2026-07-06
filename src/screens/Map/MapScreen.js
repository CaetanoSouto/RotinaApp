import React, { useCallback, useRef, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Text, Alert } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useFocusEffect } from "@react-navigation/native";
import { listarTarefas } from "../../services/taskService";
import {
  obterLocalizacaoAtual,
  solicitarPermissaoLocalizacaoForeground,
} from "../../services/locationService";
import { PRIORIDADES } from "../../utils/constants";
import LoadingOverlay from "../../components/LoadingOverlay";

const REGIAO_PADRAO = {
  latitude: -15.793889,
  longitude: -47.882778,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [regiaoInicial, setRegiaoInicial] = useState(null);

  async function carregarTarefas() {
    try {
      const dados = await listarTarefas({ status: "pendente" });
      setTarefas(dados.filter((t) => t.latitude != null && t.longitude != null));
    } catch (e) {
      Alert.alert("Erro", "Não foi possível carregar as tarefas no mapa.");
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarTarefas();
    }, [])
  );

  async function centralizarNaLocalizacaoAtual() {
    const concedida = await solicitarPermissaoLocalizacaoForeground();
    if (!concedida) {
      Alert.alert(
        "Permissão necessária",
        "Ative a permissão de localização para centralizar o mapa na sua posição."
      );
      return;
    }
    const coords = await obterLocalizacaoAtual();
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );
    }
  }

  React.useEffect(() => {
    (async () => {
      const coords = await obterLocalizacaoAtual();
      setRegiaoInicial(
        coords
          ? {
              latitude: coords.latitude,
              longitude: coords.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }
          : REGIAO_PADRAO
      );
    })();
  }, []);

  if (carregando || !regiaoInicial) return <LoadingOverlay mensagem="Carregando mapa..." />;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.mapa}
        initialRegion={regiaoInicial}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {tarefas.map((tarefa) => (
          <Marker
            key={tarefa.id}
            coordinate={{ latitude: tarefa.latitude, longitude: tarefa.longitude }}
            pinColor={PRIORIDADES[tarefa.prioridade]?.cor ?? "#9CA3AF"}
            title={tarefa.titulo}
            description={tarefa.nome_local ?? ""}
            onCalloutPress={() =>
              navigation.navigate("TaskDetail", { id: tarefa.id })
            }
          />
        ))}
      </MapView>

      <TouchableOpacity style={styles.botaoLocalizacao} onPress={centralizarNaLocalizacaoAtual}>
        <Text style={styles.botaoLocalizacaoTexto}>📍</Text>
      </TouchableOpacity>

      <View style={styles.legenda}>
        {Object.entries(PRIORIDADES).map(([chave, info]) => (
          <View key={chave} style={styles.legendaItem}>
            <View style={[styles.legendaBolinha, { backgroundColor: info.cor }]} />
            <Text style={styles.legendaTexto}>{info.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapa: {
    width: "100%",
    height: "100%",
  },
  botaoLocalizacao: {
    position: "absolute",
    right: 16,
    bottom: 90,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  botaoLocalizacaoTexto: {
    fontSize: 20,
  },
  legenda: {
    position: "absolute",
    top: 16,
    left: 16,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  legendaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  legendaBolinha: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendaTexto: {
    fontSize: 11,
    color: "#374151",
  },
});
