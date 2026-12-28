import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { CollectionFieldList } from "./CollectionFieldList";
import { DraftCollectionField } from "../../screens/collections/CreateCollectionScreen";

interface CollectionFieldsSheetProps {
  visible: boolean;
  fields: DraftCollectionField[];
  collectionColor: string;
  onClose: () => void;
}

export function CollectionFieldsSheet({
  visible,
  fields,
  collectionColor,
  onClose,
}: CollectionFieldsSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Custom Fields</Text>
              <Text style={styles.subtitle}>
                {fields.length}{" "}
                {fields.length === 1 ? "field" : "fields"} in this collection
              </Text>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close custom fields"
            >
              <Ionicons
                name="close"
                size={22}
                color="#64748B"
              />
            </Pressable>
          </View>

          <View
            style={[
              styles.colorIndicator,
              { backgroundColor: collectionColor },
            ]}
          />

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {fields.length > 0 ? (
              <CollectionFieldList fields={fields} />
            ) : (
              <View style={styles.emptyState}>
                <Ionicons
                  name="options-outline"
                  size={36}
                  color="#94A3B8"
                />
                <Text style={styles.emptyTitle}>
                  No custom fields
                </Text>
                <Text style={styles.emptyText}>
                  This collection doesn't have any custom fields.
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.35)",
  },

  sheet: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 32,
    maxHeight: "75%",
  },

  handle: {
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  titleContainer: {
    flex: 1,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  colorIndicator: {
    height: 3,
    borderRadius: 3,
    marginBottom: 16,
  },

  list: {
    flexShrink: 1,
  },

  listContent: {
    paddingBottom: 12,
  },

  emptyState: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 28,
    borderRadius: 16,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 12,
  },

  emptyText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
  },
});
