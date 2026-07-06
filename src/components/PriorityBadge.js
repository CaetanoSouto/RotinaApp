import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { PRIORIDADES } from "../utils/constants";

export default function PriorityBadge({ prioridade }) {
  const info = PRIORIDADES[prioridade] ?? { label: prioridade, cor: "#9CA3AF" };
  return (
    <View style={[styles.badge, { backgroundColor: info.cor + "22" }]}>
      <View style={[styles.dot, { backgroundColor: info.cor }]} />
      <Text style={[styles.texto, { color: info.cor }]}>{info.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  texto: {
    fontSize: 12,
    fontWeight: "600",
  },
});
