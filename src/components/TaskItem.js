import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import PriorityBadge from "./PriorityBadge";

export default function TaskItem({ tarefa, onPress, onToggleConcluida }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <TouchableOpacity
        style={[styles.checkbox, tarefa.concluida && styles.checkboxAtivo]}
        onPress={onToggleConcluida}
      >
        {tarefa.concluida && <Text style={styles.check}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.info}>
        <Text
          style={[styles.titulo, tarefa.concluida && styles.tituloConcluido]}
          numberOfLines={1}
        >
          {tarefa.titulo}
        </Text>

        {tarefa.nome_local ? (
          <Text style={styles.local} numberOfLines={1}>
            📍 {tarefa.nome_local}
          </Text>
        ) : null}

        <View style={styles.rodape}>
          <PriorityBadge prioridade={tarefa.prioridade} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checkboxAtivo: {
    backgroundColor: "#4F46E5",
  },
  check: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  info: {
    flex: 1,
  },
  titulo: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  tituloConcluido: {
    textDecorationLine: "line-through",
    color: "#9CA3AF",
  },
  local: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 6,
  },
  rodape: {
    flexDirection: "row",
  },
});
