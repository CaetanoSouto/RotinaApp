import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useAuth } from "../../contexts/AuthContext";

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  function validar() {
    const novosErros = {};
    if (!email.trim()) {
      novosErros.email = "Informe seu e-mail";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      novosErros.email = "E-mail inválido";
    }
    if (!senha) {
      novosErros.senha = "Informe sua senha";
    } else if (senha.length < 6) {
      novosErros.senha = "A senha deve ter ao menos 6 caracteres";
    }
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleLogin() {
    if (!validar()) return;
    setCarregando(true);
    try {
      await signIn(email.trim(), senha);
    } catch (erro) {
      Alert.alert("Erro ao entrar", erro.message ?? "Verifique seus dados e tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>📍 RotinaApp</Text>
        <Text style={styles.subtitulo}>
          Nunca mais esqueça uma tarefa perto de você
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={[styles.input, erros.email && styles.inputErro]}
            placeholder="seuemail@exemplo.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          {erros.email && <Text style={styles.textoErro}>{erros.email}</Text>}

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={[styles.input, erros.senha && styles.inputErro]}
            placeholder="••••••••"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
          {erros.senha && <Text style={styles.textoErro}>{erros.senha}</Text>}

          <TouchableOpacity
            style={styles.botao}
            onPress={handleLogin}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>
              {carregando ? "Entrando..." : "Entrar"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkContainer}
            onPress={() => navigation.navigate("SignUp")}
          >
            <Text style={styles.link}>
              Não tem conta? <Text style={styles.linkDestaque}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F9FAFB",
  },
  logo: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4F46E5",
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 32,
  },
  form: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: "#F9FAFB",
  },
  inputErro: {
    borderColor: "#EF4444",
  },
  textoErro: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  botao: {
    backgroundColor: "#4F46E5",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 24,
  },
  botaoTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  linkContainer: {
    marginTop: 18,
    alignItems: "center",
  },
  link: {
    color: "#6B7280",
    fontSize: 13,
  },
  linkDestaque: {
    color: "#4F46E5",
    fontWeight: "700",
  },
});
