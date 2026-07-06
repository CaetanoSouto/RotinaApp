import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";

import TaskListScreen from "../screens/Tasks/TaskListScreen";
import TaskFormScreen from "../screens/Tasks/TaskFormScreen";
import TaskDetailScreen from "../screens/Tasks/TaskDetailScreen";
import MapScreen from "../screens/Map/MapScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";

const Tab = createBottomTabNavigator();
const TasksStackNav = createNativeStackNavigator();
const MapStackNav = createNativeStackNavigator();

function TasksStack() {
  return (
    <TasksStackNav.Navigator>
      <TasksStackNav.Screen
        name="TaskList"
        component={TaskListScreen}
        options={{ headerShown: false }}
      />
      <TasksStackNav.Screen
        name="TaskForm"
        component={TaskFormScreen}
        options={({ route }) => ({
          title: route.params?.id ? "Editar tarefa" : "Nova tarefa",
        })}
      />
      <TasksStackNav.Screen
        name="TaskDetail"
        component={TaskDetailScreen}
        options={{ title: "Detalhes da tarefa" }}
      />
    </TasksStackNav.Navigator>
  );
}

function MapStack() {
  return (
    <MapStackNav.Navigator>
      <MapStackNav.Screen
        name="MapView"
        component={MapScreen}
        options={{ title: "Mapa de tarefas" }}
      />
      <MapStackNav.Screen
        name="TaskDetail"
        component={TaskDetailScreen}
        options={{ title: "Detalhes da tarefa" }}
      />
    </MapStackNav.Navigator>
  );
}

function TabIcon({ emoji }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>;
}

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4F46E5",
      }}
    >
      <Tab.Screen
        name="Tarefas"
        component={TasksStack}
        options={{ tabBarIcon: () => <TabIcon emoji="🗒️" /> }}
      />
      <Tab.Screen
        name="Mapa"
        component={MapStack}
        options={{ tabBarIcon: () => <TabIcon emoji="🗺️" /> }}
      />
      <Tab.Screen
        name="Configurações"
        component={SettingsScreen}
        options={{ tabBarIcon: () => <TabIcon emoji="⚙️" /> }}
      />
    </Tab.Navigator>
  );
}
