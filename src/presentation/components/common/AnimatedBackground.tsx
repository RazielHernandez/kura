import { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type IconName = keyof typeof Ionicons.glyphMap;

interface FloatingIconProps {
  name: IconName;
  left: number;
  top: number;
  size: number;
  delay: number;
  width: number;
  height: number;
}

const ICONS: {
  name: IconName;
  x: number;
  y: number;
  size: number;
  delay: number;
}[] = [
  // Upper area
  { name: "cube-outline", x: 0.08, y: 0.02, size: 32, delay: 0 },
  { name: "archive-outline", x: 0.48, y: 0.04, size: 29, delay: 1800 },
  { name: "cube-outline", x: 0.85, y: 0.02, size: 36, delay: 3500 },
  { name: "archive-outline", x: 0.25, y: 0.12, size: 30, delay: 2400 },
  { name: "cube-outline", x: 0.68, y: 0.14, size: 34, delay: 5000 },
  { name: "archive-outline", x: 0.05, y: 0.22, size: 30, delay: 1200 },
  { name: "cube-outline", x: 0.42, y: 0.24, size: 28, delay: 4200 },
  { name: "archive-outline", x: 0.82, y: 0.23, size: 33, delay: 2800 },
  { name: "cube-outline", x: 0.20, y: 0.32, size: 35, delay: 600 },
  { name: "archive-outline", x: 0.60, y: 0.34, size: 27, delay: 3200 },
  { name: "cube-outline", x: 0.92, y: 0.36, size: 31, delay: 4800 },
  { name: "archive-outline", x: 0.38, y: 0.42, size: 34, delay: 1500 },
];

function FloatingIcon({
  name,
  left,
  top,
  size,
  delay,
  width,
  height,
}: FloatingIconProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(progress, {
          toValue: 1,
          duration: 18000,
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 1,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [delay, progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width * 0.55],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 0.65],
  });

  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "35deg"],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.12, 0.8, 1],
    outputRange: [0, 0.45, 0.45, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.icon,
        {
          left,
          top,
          opacity,
          transform: [
            { translateX },
            { translateY },
            { rotate },
          ],
        },
      ]}
    >
      <Ionicons
        name={name}
        size={size}
        color="#1c786b"
      />
    </Animated.View>
  );
}

export default function AnimatedBackground() {
  const { width, height } = useWindowDimensions();

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {ICONS.map((icon, index) => (
        <FloatingIcon
          key={index}
          name={icon.name}
          left={width * icon.x}
          top={height * icon.y}
          size={icon.size}
          delay={icon.delay}
          width={width}
          height={height}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: "absolute",
  },
});