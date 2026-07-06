import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { PRIORIDADES } from "../utils/constants";

const OPCOES_STATUS = [
  { valor: null, label: "Todas" },
  { valor: "pendente", label: "Pendentes" },
  { valor: "concluida", label: "Concluídas" },
];

const OPCOES_PRIORIDADE = [
  { valor: null, label: "Todas" },
  { valor: "alta", label: PRIORIDADES.alta.label },
  { valor: "media", label: PRIORIDADES.media.label },
  { valor: "baixa", label: PRIORIDADES.baixa.label },
];

function Chip({ label, ativo, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, ativo && styles.chipAtivo]}
      onPress={onPress}
    >
      <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function FilterBar({
  status,
  prioridade,
  onChangeStatus,
  onChangePrioridade,
}) {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {OPCOES_STATUS.map((op) => (
          <Chip
            key={`status-${op.valor}`}
            label={op.label}
            ativo={status === op.valor}
            onPress={() => onChangeStatus(op.valor)}
          />
        ))}
        <View style={styles.separador} />
        {OPCOES_PRIORIDADE.map((op) => (
          <Chip
            key={`prioridade-${op.valor}`}
            label={op.label}
            ativo={prioridade === op.valor}
            onPress={() => onChangePrioridade(op.valor)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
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
  separador: {
    width: 1,
    backgroundColor: "#E5E7EB",
    marginRight: 8,
  },
});
