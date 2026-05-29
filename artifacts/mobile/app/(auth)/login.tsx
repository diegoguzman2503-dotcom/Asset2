import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const s = styles(colors);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    setError("");
    const ok = await login(email.trim(), password);
    setLoading(false);
    if (!ok) {
      setError("Invalid email or password");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function fillDemo(role: string) {
    const demos: Record<string, { email: string; password: string }> = {
      client: { email: "alex@demo.com", password: "demo123" },
      producer: { email: "jordan@demo.com", password: "demo123" },
      photographer: { email: "maya@demo.com", password: "demo123" },
      admin: { email: "admin@studio.com", password: "admin123" },
    };
    const d = demos[role];
    if (d) {
      setEmail(d.email);
      setPassword(d.password);
      setError("");
    }
  }

  return (
    <KeyboardAvoidingView
      style={[s.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          s.scroll,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View style={s.logoWrap}>
            <Image
              source={require("@/assets/images/icon.png")}
              style={s.logo}
            />
          </View>
          <Text style={s.title}>Studio Complex</Text>
          <Text style={s.subtitle}>Premium Creative Space</Text>
        </View>

        <View style={s.form}>
          <View style={s.inputWrap}>
            <Feather
              name="mail"
              size={16}
              color={colors.mutedForeground}
              style={s.inputIcon}
            />
            <TextInput
              style={s.input}
              placeholder="Email"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
            />
          </View>

          <View style={s.inputWrap}>
            <Feather
              name="lock"
              size={16}
              color={colors.mutedForeground}
              style={s.inputIcon}
            />
            <TextInput
              style={s.input}
              placeholder="Password"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} style={s.eyeBtn}>
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={16}
                color={colors.mutedForeground}
              />
            </Pressable>
          </View>

          {error ? <Text style={s.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[s.loginBtn, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={s.loginBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={s.registerLink}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={s.registerLinkText}>
              New to Studio?{" "}
              <Text style={{ color: colors.primary }}>Create Account</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={s.demoSection}>
          <Text style={s.demoLabel}>Demo Accounts</Text>
          <View style={s.demoRow}>
            {["client", "producer", "photographer", "admin"].map((r) => (
              <TouchableOpacity
                key={r}
                style={s.demoChip}
                onPress={() => fillDemo(r)}
                activeOpacity={0.7}
              >
                <Text style={s.demoChipText}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 24 },
    header: { alignItems: "center", marginBottom: 40 },
    logoWrap: {
      width: 72,
      height: 72,
      borderRadius: 20,
      overflow: "hidden",
      marginBottom: 16,
    },
    logo: { width: 72, height: 72 },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      letterSpacing: 2,
      textTransform: "uppercase",
    },
    form: { gap: 12 },
    inputWrap: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      height: 52,
    },
    inputIcon: { marginRight: 10 },
    input: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    eyeBtn: { padding: 4 },
    errorText: {
      fontSize: 13,
      color: colors.destructive,
      fontFamily: "Inter_400Regular",
    },
    loginBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 4,
    },
    loginBtnText: {
      color: "#fff",
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
    },
    registerLink: { alignItems: "center", paddingVertical: 8 },
    registerLinkText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    demoSection: { marginTop: 40 },
    demoLabel: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_500Medium",
      textTransform: "uppercase",
      letterSpacing: 1.5,
      textAlign: "center",
      marginBottom: 10,
    },
    demoRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "center",
    },
    demoChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      backgroundColor: colors.secondary,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    demoChipText: {
      fontSize: 12,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
    },
  });
}
