import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import {
  buscarTarefaPorId,
  criarTarefa,
  atualizarTarefa,
  excluirTarefa,
} from "../../services/taskService";
import {
  obterLocalizacaoAtual,
  limparNotificacaoDaTarefa,
} from "../../services/locationService";
import { PRIORIDADES } from "../../utils/constants";
import LoadingOverlay from "../../components/LoadingOverlay";

const PRIORIDADE_OPCOES = ["alta", "media", "baixa"];

export default function TaskFormScreen({ navigation, route }) {
  const idExistente = route.params?.id ?? null;
  const [carregando, setCarregando] = useState(!!idExistente);
  const [salvando, setSalvando] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [prioridade, setPrioridade] = useState("media");
  const [nomeLocal, setNomeLocal] = useState("");
  const [coordenada, setCoordenada] = useState(null); // { latitude, longitude }
  const [regiaoInicial, setRegiaoInicial] = useState(null);
  const [erros, setErros] = useState({});

  useEffect(() => {
    async function iniciar() {
      if (idExistente) {
        try {
          const tarefa = await buscarTarefaPorId(idExistente);
          setTitulo(tarefa.titulo);
          setDescricao(tarefa.descricao ?? "");
          setPrioridade(tarefa.prioridade);
          setNomeLocal(tarefa.nome_local ?? "");
          if (tarefa.latitude != null && tarefa.longitude != null) {
            setCoordenada({
              latitude: tarefa.latitude,
              longitude: tarefa.longitude,
            });
            setRegiaoInicial({
              latitude: tarefa.latitude,
              longitude: tarefa.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            });
          }
        } catch (e) {
          Alert.alert("Erro", "Não foi possível carregar a tarefa.");
        } finally {
          setCarregando(false);
        }
      } else {
        const coordsAtuais = await obterLocalizacaoAtual();
        if (coordsAtuais) {
          setRegiaoInicial({
            latitude: coordsAtuais.latitude,
            longitude: coordsAtuais.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        } else {
          setRegiaoInicial({
            latitude: -15.793889,
            longitude: -47.882778,
            latitudeDelta: 0.5,
            longitudeDelta: 0.5,
          });
        }
      }
    }
    iniciar();
  }, [idExistente]);

  function validar() {
    const novosErros = {};
    if (!titulo.trim()) novosErros.titulo = "Informe um título para a tarefa";
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSalvar() {
    if (!validar()) return;
    setSalvando(true);
    try {
      const dados = {
        titulo: titulo.trim(),
        descricao: descricao.trim() || null,
        prioridade,
        nome_local: nomeLocal.trim() || null,
        latitude: coordenada?.latitude ?? null,
        longitude: coordenada?.longitude ?? null,
      };

      if (idExistente) {
        await atualizarTarefa(idExistente, dados);
        await limparNotificacaoDaTarefa(idExistente);
      } else {
        await criarTarefa(dados);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert("Erro ao salvar", e.message ?? "Tente novamente.");
    } finally {
      setSalvando(false);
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
            await excluirTarefa(idExistente);
            navigation.goBack();
          } catch (e) {
            Alert.alert("Erro", "Não foi possível excluir a tarefa.");
          }
        },
      },
    ]);
  }

  if (carregando || !regiaoInicial) {
    return <LoadingOverlay mensagem="Carregando..." />;
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Título *</Text>
        <TextInput
          style={[styles.input, erros.titulo && styles.inputErro]}
          placeholder="Ex: Pagar conta de luz"
          value={titulo}
          onChangeText={setTitulo}
        />
        {erros.titulo && <Text style={styles.textoErro}>{erros.titulo}</Text>}

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Detalhes da tarefa (opcional)"
          multiline
          numberOfLines={3}
          value={descricao}
          onChangeText={setDescricao}
        />

        <Text style={styles.label}>Prioridade</Text>
        <View style={styles.linhaPrioridades}>
          {PRIORIDADE_OPCOES.map((op) => {
            const ativo = prioridade === op;
            const cor = PRIORIDADES[op].cor;
            return (
              <TouchableOpacity
                key={op}
                style={[
                  styles.botaoPrioridade,
                  { borderColor: cor },
                  ativo && { backgroundColor: cor },
                ]}
                onPress={() => setPrioridade(op)}
              >
                <Text
                  style={[
                    styles.textoPrioridade,
                    { color: ativo ? "#fff" : cor },
                  ]}
                >
                  {PRIORIDADES[op].label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Nome do local</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Supermercado Extra"
          value={nomeLocal}
          onChangeText={setNomeLocal}
        />

        <Text style={styles.label}>Local no mapa</Text>
        <Text style={styles.dica}>
          Toque no mapa ou arraste o pin para definir onde essa tarefa deve
          lembrar você.
        </Text>
        <View style={styles.mapaContainer}>
          <MapView
            style={styles.mapa}
            initialRegion={regiaoInicial}
            onPress={(e) => setCoordenada(e.nativeEvent.coordinate)}
          >
            {coordenada && (
              <Marker
                coordinate={coordenada}
                draggable
                onDragEnd={(e) => setCoordenada(e.nativeEvent.coordinate)}
              />
            )}
          </MapView>
        </View>
        {coordenada && (
          <TouchableOpacity onPress={() => setCoordenada(null)}>
            <Text style={styles.removerLocal}>Remover local selecionado</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.botaoSalvar}
          onPress={handleSalvar}
          disabled={salvando}
        >
          <Text style={styles.botaoSalvarTexto}>
            {salvando ? "Salvando..." : idExistente ? "Salvar alterações" : "Criar tarefa"}
          </Text>
        </TouchableOpacity>

        {idExistente && (
          <TouchableOpacity style={styles.botaoExcluir} onPress={handleExcluir}>
            <Text style={styles.botaoExcluirTexto}>Excluir tarefa</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 60,
    backgroundColor: "#F9FAFB",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
    marginTop: 16,
  },
  dica: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: "#fff",
  },
  inputErro: {
    borderColor: "#EF4444",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  textoErro: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  linhaPrioridades: {
    flexDirection: "row",
    gap: 8,
  },
  botaoPrioridade: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  textoPrioridade: {
    fontWeight: "600",
    fontSize: 13,
  },
  mapaContainer: {
    height: 220,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  mapa: {
    width: "100%",
    height: "100%",
  },
  removerLocal: {
    color: "#EF4444",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  botaoSalvar: {
    backgroundColor: "#4F46E5",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
  },
  botaoSalvarTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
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
    fontSize: 14,
  },
});
