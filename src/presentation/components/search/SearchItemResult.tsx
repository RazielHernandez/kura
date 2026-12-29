
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import SearchMatchIndicators from "./SearchMatchIndicators";
import { ItemSearchResult } from "../../../database/models/ItemSearchResult";

interface SearchItemResultProps {
  item: ItemSearchResult;
  onPress: () => void;
}

export default function SearchItemResult({
  item,
  onPress,
}: SearchItemResultProps) {
  const isIonicon = Object.prototype.hasOwnProperty.call(
    Ionicons.glyphMap,
    item.collectionIcon ?? ""
  );

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open item ${item.itemName} in ${item.collectionName}`}
    >
      <View style={styles.iconContainer}>
        <Ionicons
            name="cube-outline"
            size={21}
            color="#198474"
        />
      </View>

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text
            style={styles.title}
            numberOfLines={1}
          >
            {item.itemName}
          </Text>

          {item.favorite && (
            <Ionicons
              name="star"
              size={15}
              color="#F59E0B"
            />
          )}
        </View>

        <Text
          style={styles.collectionName}
          numberOfLines={1}
        >
          {item.collectionName}
        </Text>

        <SearchMatchIndicators matches={item.matchedBy} />
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color="#209479"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#3FBFA1",
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  title: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  collectionName: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  emojiIcon: {
    fontSize: 22,
  },
});
