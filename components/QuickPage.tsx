import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";

/* Plain member page used by the Quick Links pages (About, Branches, FAQ):
   same green header as the other member pages + a scrolling body. */
export default function QuickPage({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F7F6" }}>
      <StatusBar backgroundColor="#024e32" barStyle="light-content" />
      <View className="bg-[#024e32] px-5 pt-16 pb-6">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mt-1" activeOpacity={0.8}>
            <MaterialIcons name="arrow-back" size={26} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold ml-4 mt-1 flex-1" numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>{children}</ScrollView>
    </SafeAreaView>
  );
}

export const pageCard = {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  padding: 16,
  marginBottom: 12,
} as const;
