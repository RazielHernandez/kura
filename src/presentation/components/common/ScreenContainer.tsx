
import { ReactNode } from "react";
import {
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AnimatedBackground from "./AnimatedBackground";

interface ScreenContainerProps {
  children: ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: ViewStyle;
  scrollViewProps?: Omit<
    ScrollViewProps,
    "children" | "contentContainerStyle"
  >;
  edges?: ("top" | "bottom" | "left" | "right")[];
}

export default function ScreenContainer({
  children,
  scrollable = true,
  contentContainerStyle,
  scrollViewProps,
  edges = ["top"],
}: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.screen} edges={edges}>

      {/* Animated background */}
      <AnimatedBackground />
      
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            contentContainerStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          {...scrollViewProps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.scrollView}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#c8eadf",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
});
