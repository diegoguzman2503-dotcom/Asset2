import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function VerifyPhoneScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { pendingUser, verifyPhoneCode } = useAuth();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);

  const inputs = useRef<(TextInput | null)[]>([]);

  const s = styles(colors);
  const fullCode = code.join("");

  useEffect(() => {
    if (!pendingUser) {
      router.replace("/(auth)/register");
    }
  }, [pendingUser]);

  function handleChange(val: string, idx: number) {
    if (!/^\d*$/.test(val)) return;
    const next = [...code];
    next[idx] = val.slice(-1);
    setCode(next);
    setError("");
    if (val && idx < 5) {
      inputs.current[idx + 1]?.focus();
    }
    if (next.join("").length === 6) {
      handleVerify(next.join(""));
    }
  }

  function handleKeyPress(e: any, idx: number) {
    if (e.nativeEvent.key === "Backspace" && !code[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  }

  async function handleVerify(codeStr?: string) {
    const toVerify = codeStr ?? fullCode;
    if (toVerify.length < 6) {
      setError("Please enter all 6 digits");
      return;
    }
    setLoading(true);
    setError("");
    const ok = await verifyPhoneCode(toVerify);
    setLoading(false);
    if (!ok) {
      setError("Invalid code. Use 123456 for demo.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCode(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function handleResend() {
    setResent(true);
    setCode(["", "", "", "", "", ""]);
    setError("");
    inputs.current[0]?.focus();
    setTimeout(() => setResent(false), 3000);
  }

  function maskPhone(phone?: string) {
    if (!phone) return "your phone";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 4) return phone;
    return `•••• ${digits.slice(-4)}`;
  }

  return (
    <KeyboardAvoidingView
      style={[s.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          s.container,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={[s.stepRow]}>
          <View style={[s.stepDot, { backgroundColor: colors.success }]} />
          <View style={[s.stepLine, { backgroundColor: colors.success }]} />
          <View style={[s.stepDot, { backgroundColor: colors.primary }]} />
        </View>
        <Text style={s.stepLabel}>Email verified ✓  ·  Phone verification</Text>

        <View style={[s.iconWrap, { backgroundColor: `${colors.accent}15` }]}>
          <Feather name="smartphone" size={28} color={colors.accent} />
        </View>

        <Text style={s.title}>Verify your phone</Text>
        <Text style={s.subtitle}>
          We sent a 6-digit code to
        </Text>
        <Text style={[s.phoneText, { color: colors.accent }]}>
          {maskPhone(pendingUser?.phone)}
        </Text>

        <View style={s.hint}>
          <Feather name="info" size={13} color={colors.mutedForeground} />
          <Text style={s.hintText}>Demo code: 123456</Text>
        </View>

        <View style={s.otpRow}>
          {code.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={(r) => { inputs.current[idx] = r; }}
              style={[
                s.otpBox,
                {
                  borderColor: digit
                    ? colors.accent
                    : error
                    ? colors.destructive
                    : colors.border,
                  backgroundColor: digit
                    ? `${colors.accent}10`
                    : colors.input,
                  color: colors.foreground,
                },
              ]}
              value={digit}
              onChangeText={(v) => handleChange(v, idx)}
              onKeyPress={(e) => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={1}
              textContentType="oneTimeCode"
              selectTextOnFocus
            />
          ))}
        </View>

        {error ? (
          <View style={s.errorRow}>
            <Feather name="alert-circle" size={13} color={colors.destructive} />
            <Text style={[s.errorText, { color: colors.destructive }]}>
              {error}
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[
            s.verifyBtn,
            {
              backgroundColor: colors.accent,
              opacity: loading ? 0.7 : 1,
            },
          ]}
          onPress={() => handleVerify()}
          disabled={loading || fullCode.length < 6}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="check" size={18} color="#fff" />
              <Text style={s.verifyBtnText}>Verify Phone & Enter App</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={s.resendBtn} onPress={handleResend}>
          {resent ? (
            <View style={s.resentRow}>
              <Feather name="check" size={13} color={colors.success} />
              <Text style={[s.resendText, { color: colors.success }]}>
                Code resent
              </Text>
            </View>
          ) : (
            <Text style={s.resendText}>
              Didn't receive it?{" "}
              <Text style={{ color: colors.accent }}>Resend code</Text>
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    container: {
      flex: 1,
      paddingHorizontal: 28,
      alignItems: "center",
    },
    stepRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 0,
      marginBottom: 6,
    },
    stepDot: { width: 10, height: 10, borderRadius: 5 },
    stepLine: { width: 40, height: 2, borderRadius: 1 },
    stepLabel: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginBottom: 28,
    },
    iconWrap: {
      width: 72,
      height: 72,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 24,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 8,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
    },
    phoneText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      marginTop: 2,
      marginBottom: 16,
    },
    hint: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.card,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginBottom: 32,
      borderWidth: 1,
      borderColor: colors.border,
    },
    hintText: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_500Medium",
    },
    otpRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
    otpBox: {
      width: 48,
      height: 58,
      borderRadius: 12,
      borderWidth: 1.5,
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      textAlign: "center",
    },
    errorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginBottom: 16,
    },
    errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
    verifyBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      width: "100%",
      height: 52,
      borderRadius: 12,
      marginBottom: 16,
      marginTop: 8,
    },
    verifyBtnText: {
      color: "#fff",
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
    },
    resendBtn: { paddingVertical: 8 },
    resentRow: { flexDirection: "row", alignItems: "center", gap: 5 },
    resendText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
  });
}
