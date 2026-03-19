import { Tabs } from "expo-router";
import { Home, Search, ClipboardList, User } from "lucide-react-native";
import { View, Text, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FloatingCartButton from "../../src/components/FloatingCartButton";
import CartBottomSheet from "../../src/components/CartBottomSheet";
import CartConflictSheet from "../../src/components/CartConflictSheet";

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            display: 'none'
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => <Home size={22} color={color} />,
          }}
        />
      </Tabs>
    </View>
  );
}
