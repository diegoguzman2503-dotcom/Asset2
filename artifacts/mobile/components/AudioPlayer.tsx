import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface AudioPlayerProps {
  title: string;
  duration: number;
  accentColor?: string;
  compact?: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const BAR_HEIGHTS = [0.4, 0.7, 1, 0.6, 0.85, 0.5, 0.9, 0.65, 0.75, 0.45, 0.8, 0.55, 1, 0.7, 0.5, 0.9, 0.4, 0.75];

export default function AudioPlayer({
  title,
  duration,
  accentColor,
  compact = false,
}: AudioPlayerProps) {
  const colors = useColors();
  const color = accentColor ?? colors.primary;

  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(1)).current;

  const progress = duration > 0 ? position / duration : 0;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnim]);

  useEffect(() => {
    if (playing) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim, { toValue: 1.15, duration: 400, useNativeDriver: true }),
          Animated.timing(waveAnim, { toValue: 0.85, duration: 400, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      waveAnim.setValue(1);
    }
  }, [playing, waveAnim]);

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setPosition((prev) => {
          const next = prev + 1;
          if (next >= duration) {
            setPlaying(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return duration;
          }
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, duration]);

  const handlePlayPause = useCallback(() => {
    if (position >= duration) {
      setPosition(0);
    }
    setPlaying((p) => !p);
  }, [position, duration]);

  const cs = compactStyles(colors, color);
  const fs = fullStyles(colors, color);

  if (compact) {
    return (
      <View style={[cs.container]}>
        <TouchableOpacity style={[cs.playBtn]} onPress={handlePlayPause} activeOpacity={0.8}>
          <Feather name={playing ? "pause" : "play"} size={16} color="#fff" />
        </TouchableOpacity>
        <View style={cs.middle}>
          <Text style={[cs.title]} numberOfLines={1}>{title}</Text>
          <View style={cs.progressTrack}>
            <Animated.View
              style={[
                cs.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  }),
                },
              ]}
            />
          </View>
        </View>
        <Text style={[cs.time]}>
          {position > 0 ? formatTime(position) : formatTime(duration)}
        </Text>
      </View>
    );
  }

  return (
    <View style={[fs.container]}>
      <View style={fs.topRow}>
        <View style={fs.iconWrap}>
          <Feather name="mic" size={18} color={color} />
        </View>
        <View style={fs.titleBlock}>
          <Text style={[fs.title]} numberOfLines={1}>{title}</Text>
          <Text style={[fs.duration]}>{formatTime(duration)}</Text>
        </View>
        <TouchableOpacity style={[fs.playBtn]} onPress={handlePlayPause} activeOpacity={0.8}>
          <Feather name={playing ? "pause" : "play"} size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={fs.waveRow}>
        <Animated.View style={[fs.barsWrap, { transform: [{ scaleY: playing ? waveAnim : 1 }] }]}>
          {BAR_HEIGHTS.map((h, i) => {
            const barProgress = i / BAR_HEIGHTS.length;
            const isPast = barProgress <= progress;
            return (
              <View
                key={i}
                style={[
                  fs.bar,
                  {
                    height: h * 28,
                    backgroundColor: isPast ? color : `${color}30`,
                  },
                ]}
              />
            );
          })}
        </Animated.View>
        <Text style={[fs.currentTime]}>
          {formatTime(position)} / {formatTime(duration)}
        </Text>
      </View>

      <View style={fs.progressTrack}>
        <Animated.View
          style={[
            fs.progressFill,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

function fullStyles(colors: ReturnType<typeof useColors>, color: string) {
  return StyleSheet.create({
    container: {
      borderRadius: 14,
      borderWidth: 1,
      borderColor: `${color}25`,
      backgroundColor: `${color}08`,
      padding: 14,
      gap: 10,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: `${color}15`,
      alignItems: "center",
      justifyContent: "center",
    },
    titleBlock: { flex: 1 },
    title: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground, marginBottom: 2 },
    duration: { fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    playBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: color,
      alignItems: "center",
      justifyContent: "center",
    },
    waveRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    barsWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      flex: 1,
      height: 32,
    },
    bar: { width: 3, borderRadius: 2 },
    currentTime: { fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    progressTrack: {
      height: 3,
      borderRadius: 2,
      backgroundColor: `${color}20`,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: color,
      borderRadius: 2,
    },
  });
}

function compactStyles(colors: ReturnType<typeof useColors>, color: string) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: `${color}25`,
      backgroundColor: `${color}08`,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    playBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: color,
      alignItems: "center",
      justifyContent: "center",
    },
    middle: { flex: 1, gap: 5 },
    title: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    progressTrack: {
      height: 3,
      borderRadius: 2,
      backgroundColor: `${color}20`,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: color,
      borderRadius: 2,
    },
    time: { fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    // unused in compact but needed for type compatibility
    topRow: {},
    iconWrap: {},
    titleBlock: {},
    duration: {},
    waveRow: {},
    barsWrap: {},
    bar: {},
    currentTime: {},
  });
}
