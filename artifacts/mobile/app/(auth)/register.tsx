import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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
import type { UserRole } from "@/data/seed";

const ROLES: {
  id: UserRole;
  label: string;
  icon: string;
  desc: string;
  color: string;
}[] = [
  {
    id: "client",
    label: "Client / Artist",
    icon: "music",
    desc: "Book spaces & talent",
    color: "#00D4FF",
  },
  {
    id: "producer",
    label: "Producer",
    icon: "headphones",
    desc: "Offer production services",
    color: "#7C5CF6",
  },
  {
    id: "photographer",
    label: "Photographer / Director",
    icon: "camera",
    desc: "Visual services & shoots",
    color: "#00C48C",
  },
  {
    id: "admin",
    label: "Studio Admin",
    icon: "settings",
    desc: "Manage the entire studio",
    color: "#FFB020",
  },
];

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>("client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const s = styles(colors);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone number");
      return;
    }
    setLoading(true);
    setError("");
    const ok = await register(
      name.trim(),
      email.trim(),
      password,
      phone.trim(),
      selectedRole
    );
    setLoading(false);
    if (!ok) {
      setError("Email already registered");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(auth)/verify-email");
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
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => (step === 2 ? setStep(1) : router.back())}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>

        <View style={s.stepRow}>
          {[1, 2].map((n) => (
            <View
              key={n}
              style={[
                s.stepDot,
                {
                  backgroundColor:
                    n <= step ? colors.primary : colors.secondary,
                  width: n === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <Text style={s.title}>
          {step === 1 ? "Choose Your Role" : "Create Account"}
        </Text>
        <Text style={s.subtitle}>
          {step === 1
            ? "Select how you'll use Studio Complex"
            : "Complete your profile details"}
        </Text>

        {step === 1 && (
          <View style={s.rolesGrid}>
            {ROLES.map((r) => {
              const active = selectedRole === r.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    s.roleCard,
                    active && {
                      borderColor: r.color,
                      backgroundColor: `${r.color}12`,
                    },
                  ]}
                  onPress={() => {
                    setSelectedRole(r.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      s.roleIcon,
                      { backgroundColor: active ? r.color : colors.secondary },
                    ]}
                  >
                    <Feather
                      name={r.icon as any}
                      size={20}
                      color={active ? "#fff" : colors.mutedForeground}
                    />
                  </View>
                  <Text style={[s.roleLabel, active && { color: r.color }]}>
                    {r.label}
                  </Text>
                  <Text style={s.roleDesc}>{r.desc}</Text>
                  {active && (
                    <View style={[s.checkMark, { backgroundColor: r.color }]}>
                      <Feather name="check" size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {step === 1 && (
          <TouchableOpacity
            style={s.nextBtn}
            onPress={() => setStep(2)}
            activeOpacity={0.85}
          >
            <Text style={s.nextBtnText}>Continue</Text>
            <Feather name="arrow-right" size={18} color="#fff" />
          </TouchableOpacity>
        )}

        {step === 2 && (
          <View style={s.form}>
            <View
              style={[
                s.roleTag,
                {
                  borderColor:
                    ROLES.find((r) => r.id === selectedRole)?.color ??
                    colors.primary,
                },
              ]}
            >
              <Feather
                name={
                  (ROLES.find((r) => r.id === selectedRole)?.icon ??
                    "user") as any
                }
                size={12}
                color={
                  ROLES.find((r) => r.id === selectedRole)?.color ??
                  colors.primary
                }
              />
              <Text
                style={[
                  s.roleTagText,
                  {
                    color:
                      ROLES.find((r) => r.id === selectedRole)?.color ??
                      colors.primary,
                  },
                ]}
              >
                {ROLES.find((r) => r.id === selectedRole)?.label}
              </Text>
            </View>

            <View style={s.inputWrap}>
              <Feather
                name="user"
                size={16}
                color={colors.mutedForeground}
                style={s.inputIcon}
              />
              <TextInput
                style={s.input}
                placeholder="Full Name"
                placeholderTextColor={colors.mutedForeground}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <View style={s.inputWrap}>
              <Feather
                name="mail"
                size={16}
                color={colors.mutedForeground}
                style={s.inputIcon}
              />
              <TextInput
                style={s.input}
                placeholder="Email Address"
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
                name="phone"
                size={16}
                color={colors.mutedForeground}
                style={s.inputIcon}
              />
              <TextInput
                style={s.input}
                placeholder="Phone Number"
                placeholderTextColor={colors.mutedForeground}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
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
                placeholder="Password (min 6 chars)"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {error ? <Text style={s.errorText}>{error}</Text> : null}

            {(selectedRole === "producer" ||
              selectedRole === "photographer") && (
              <View style={s.approvalNotice}>
                <Feather name="info" size={14} color={colors.warning} />
                <Text style={s.approvalText}>
                  Professional accounts require admin approval before you can
                  accept bookings.
                </Text>
              </View>
            )}

            <View style={s.verifyNotice}>
              <Feather name="shield" size={14} color={colors.primary} />
              <Text style={s.verifyText}>
                You'll verify your email and phone number in the next steps.
              </Text>
            </View>

            <TouchableOpacity
              style={[s.registerBtn, loading && { opacity: 0.7 }]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Text style={s.registerBtnText}>Create Account</Text>
                  <Feather name="arrow-right" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={s.loginLink}
          onPress={() => router.replace("/(auth)/login")}
        >
          <Text style={s.loginLinkText}>
            Already have an account?{" "}
            <Text style={{ color: colors.primary }}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 20 },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    stepRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 20,
    },
    stepDot: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.secondary,
    },
    title: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginBottom: 28,
    },
    rolesGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 28,
    },
    roleCard: {
      width: "47%",
      padding: 16,
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border,
      position: "relative",
    },
    roleIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    roleLabel: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 4,
    },
    roleDesc: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    checkMark: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 18,
      height: 18,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 52,
    },
    nextBtnText: {
      color: "#fff",
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
    },
    form: { gap: 12 },
    roleTag: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
      marginBottom: 4,
    },
    roleTagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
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
    errorText: {
      fontSize: 13,
      color: colors.destructive,
      fontFamily: "Inter_400Regular",
    },
    approvalNotice: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      backgroundColor: `${colors.warning}15`,
      borderRadius: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: `${colors.warning}30`,
    },
    approvalText: {
      flex: 1,
      fontSize: 12,
      color: colors.warning,
      fontFamily: "Inter_400Regular",
      lineHeight: 18,
    },
    verifyNotice: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      backgroundColor: `${colors.primary}10`,
      borderRadius: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: `${colors.primary}25`,
    },
    verifyText: {
      flex: 1,
      fontSize: 12,
      color: colors.primary,
      fontFamily: "Inter_400Regular",
      lineHeight: 18,
    },
    registerBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 52,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      marginTop: 4,
    },
    registerBtnText: {
      color: "#fff",
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
    },
    loginLink: { alignItems: "center", paddingVertical: 16 },
    loginLinkText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
  });
}
