
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import SearchMatchIndicators from "./SearchMatchIndicators";
import { CollectionSearchResult as CollectionSearchResultData } from "../../../database/models/ItemSearchResult";

interface SearchCollectionResultProps {
  collection: CollectionSearchResultData;
  onPress: () => void;
}

export default function SearchCollectionResult({
  collection,
  onPress,
}: SearchCollectionResultProps) {
  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open collection ${collection.collectionName}`}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name="albums-outline"
          size={21}
          color="#198474"
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.title}>
          {collection.collectionName}
        </Text>

        {collection.description ? (
          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {collection.description}
          </Text>
        ) : null}

        <SearchMatchIndicators
          matches={[collection.matchedBy]}
        />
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
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  description: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
});
