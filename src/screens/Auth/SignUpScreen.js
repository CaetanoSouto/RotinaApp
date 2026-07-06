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

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  function validar() {
    const novosErros = {};
    if (!nome.trim()) novosErros.nome = "Informe seu nome";
    if (!email.trim()) {
      novosErros.email = "Informe seu e-mail";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      novosErros.email = "E-mail inválido";
    }
    if (!senha) {
      novosErros.senha = "Informe uma senha";
    } else if (senha.length < 6) {
      novosErros.senha = "A senha deve ter ao menos 6 caracteres";
    }
    if (confirmarSenha !== senha) {
      novosErros.confirmarSenha = "As senhas não coincidem";
    }
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleCadastro() {
    if (!validar()) return;
    setCarregando(true);
    try {
      await signUp(email.trim(), senha, nome.trim());
      Alert.alert(
        "Cadastro realizado",
        "Verifique seu e-mail para confirmar a conta (caso a confirmação esteja habilitada no seu projeto Supabase). Você já pode fazer login."
      );
      navigation.navigate("Login");
    } catch (erro) {
      Alert.alert("Erro ao cadastrar", erro.message ?? "Tente novamente.");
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
        <Text style={styles.titulo}>Criar conta</Text>
        <Text style={styles.subtitulo}>Comece a organizar suas tarefas por local</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={[styles.input, erros.nome && styles.inputErro]}
            placeholder="Seu nome"
            value={nome}
            onChangeText={setNome}
          />
          {erros.nome && <Text style={styles.textoErro}>{erros.nome}</Text>}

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
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
          {erros.senha && <Text style={styles.textoErro}>{erros.senha}</Text>}

          <Text style={styles.label}>Confirmar senha</Text>
          <TextInput
            style={[styles.input, erros.confirmarSenha && styles.inputErro]}
            placeholder="Repita a senha"
            secureTextEntry
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />
          {erros.confirmarSenha && (
            <Text style={styles.textoErro}>{erros.confirmarSenha}</Text>
          )}

          <TouchableOpacity
            style={styles.botao}
            onPress={handleCadastro}
            disabled={carregando}
          >
            <Text style={styles.botaoTexto}>
              {carregando ? "Cadastrando..." : "Cadastrar"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkContainer}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.link}>
              Já tem conta? <Text style={styles.linkDestaque}>Entrar</Text>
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
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#111827",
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
