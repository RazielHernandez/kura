import { StyleSheet, Text, View } from "react-native";

const MATCH_LABELS: Record<string, string> = {
  name: "Name",
  item: "Name",
  description: "Description",
  customField: "Custom field",
  tag: "Tag",
  note: "Note",
};

interface SearchMatchIndicatorsProps {
  matches: string[];
}

export default function SearchMatchIndicators({
  matches,
}: SearchMatchIndicatorsProps) {
  return (
    <View style={styles.container}>
      {matches.map((match, index) => (
        <View key={`${match}-${index}`} style={styles.badge}>
          <Text style={styles.text}>
            {MATCH_LABELS[match] ?? match}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 9,
  },
  badge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
    color: "#169176",
  },
});