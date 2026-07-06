import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import {
  obterRaioAlerta,
  salvarRaioAlerta,
  solicitarPermissaoLocalizacaoForeground,
  solicitarPermissaoLocalizacaoBackground,
  iniciarMonitoramentoBackground,
} from "../../services/locationService";
import { solicitarPermissaoNotificacao } from "../../services/notificationService";
import { RAIO_ALERTA_PADRAO } from "../../utils/constants";

const OPCOES_RAIO = [100, 200, 500, 1000];

export default function SettingsScreen() {
  const [raio, setRaio] = useState(RAIO_ALERTA_PADRAO);
  const [raioCustomizado, setRaioCustomizado] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    obterRaioAlerta().then(setRaio);
  }, []);

  async function selecionarRaio(valor) {
    setSalvando(true);
    try {
      await salvarRaioAlerta(valor);
      setRaio(valor);
      setRaioCustomizado("");
    } finally {
      setSalvando(false);
    }
  }

  async function salvarRaioCustomizadoHandler() {
    const numero = Number(raioCustomizado);
    if (!numero || numero <= 0) {
      Alert.alert("Valor inválido", "Informe um número de metros válido.");
      return;
    }
    await selecionarRaio(numero);
  }

  async function handleAtivarNotificacoes() {
    const concedida = await solicitarPermissaoNotificacao();
    Alert.alert(
      concedida ? "Notificações ativadas" : "Permissão negada",
      concedida
        ? "Você receberá alertas quando estiver perto de uma tarefa pendente."
        : "Ative as notificações nas configurações do sistema para receber alertas."
    );
  }

  async function handleAtivarLocalizacao() {
    const fg = await solicitarPermissaoLocalizacaoForeground();
    if (!fg) {
      Alert.alert("Permissão negada", "Sem a permissão de localização o app não pode avisar sobre tarefas próximas.");
      return;
    }
    const bg = await solicitarPermissaoLocalizacaoBackground();
    const iniciou = await iniciarMonitoramentoBackground();

    Alert.alert(
      "Localização",
      iniciou
        ? "Monitoramento em segundo plano ativado."
        : bg
        ? "Permissão concedida, mas o monitoramento em segundo plano só funciona em um development build (fora do Expo Go). Nesta versão de teste, o app verifica sua proximidade enquanto estiver aberto."
        : "Permissão de segundo plano não concedida. O app continuará verificando sua proximidade enquanto estiver aberto."
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Configurações</Text>

      <Text style={styles.secao}>Raio de alerta de proximidade</Text>
      <Text style={styles.dica}>
        Distância em metros para considerar que você está "perto" de um local
        com tarefa pendente.
      </Text>

      <View style={styles.opcoesRaio}>
        {OPCOES_RAIO.map((valor) => (
          <TouchableOpacity
            key={valor}
            style={[styles.chip, raio === valor && styles.chipAtivo]}
            onPress={() => selecionarRaio(valor)}
            disabled={salvando}
          >
            <Text style={[styles.chipTexto, raio === valor && styles.chipTextoAtivo]}>
              {valor} m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.linhaCustomizado}>
        <TextInput
          style={styles.inputCustomizado}
          placeholder="Outro valor (m)"
          keyboardType="numeric"
          value={raioCustomizado}
          onChangeText={setRaioCustomizado}
        />
        <TouchableOpacity style={styles.botaoAplicar} onPress={salvarRaioCustomizadoHandler}>
          <Text style={styles.botaoAplicarTexto}>Aplicar</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.raioAtual}>Raio atual: {raio} metros</Text>

      <Text style={styles.secao}>Permissões</Text>

      <TouchableOpacity style={styles.botaoPermissao} onPress={handleAtivarNotificacoes}>
        <Text style={styles.botaoPermissaoTexto}>Ativar notificações</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoPermissao} onPress={handleAtivarLocalizacao}>
        <Text style={styles.botaoPermissaoTexto}>Ativar localização</Text>
      </TouchableOpacity>

      <View style={styles.aviso}>
        <Text style={styles.avisoTexto}>
          ⚠️ No Expo Go, o monitoramento de localização funciona apenas
          enquanto o app está aberto (primeiro plano). Para verificação em
          segundo plano com o app fechado, gere um development build com EAS
          Build.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#F9FAFB",
    paddingBottom: 60,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 20,
  },
  secao: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginTop: 20,
    marginBottom: 6,
  },
  dica: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 12,
  },
  opcoesRaio: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  chipAtivo: {
    backgroundColor: "#4F46E5",
  },
  chipTexto: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  chipTextoAtivo: {
    color: "#fff",
  },
  linhaCustomizado: {
    flexDirection: "row",
    marginTop: 14,
    gap: 8,
  },
  inputCustomizado: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  botaoAplicar: {
    backgroundColor: "#4F46E5",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  botaoAplicarTexto: {
    color: "#fff",
    fontWeight: "600",
  },
  raioAtual: {
    marginTop: 12,
    fontSize: 13,
    color: "#6B7280",
  },
  botaoPermissao: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  botaoPermissaoTexto: {
    color: "#374151",
    fontWeight: "600",
  },
  aviso: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 14,
    marginTop: 16,
  },
  avisoTexto: {
    fontSize: 12,
    color: "#92400E",
    lineHeight: 18,
  },
});
