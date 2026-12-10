
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useCollectionDetailsStore } from "../../../database/stores/collections/CollectionDetailsStore";
import { useItemStore } from "../../../database/stores/items/ItemStore";
import { useTagStore } from "../../../database/stores/tags/TagStore";
import { DynamicFieldInput } from "../../components/items/DynamicFieldInput";
import { Image } from "react-native";
import { imagePickerService } from "../../../database/services/ImagePickerService";
import { SelectedImage } from "../../../database/services/ImagePickerService";
import ScreenHeader from "../../components/common/ScreenHeader";
import ScreenContainer from "../../components/common/ScreenContainer";


interface CreateItemScreenProps {
  collectionId: string;
}

export function CreateItemScreen({
  collectionId,
}: CreateItemScreenProps) {
  const {
    collection,
    fields,
    isLoading: isLoadingCollection,
    error: collectionError,
    loadDetails,
    clearDetails,
  } = useCollectionDetailsStore();

  const {
    createItem,
    isSaving,
    error: itemError,
    clearError,
  } = useItemStore();

  const {
    tags,
    isLoading: isLoadingTags,
    error: tagError,
    loadTags,
    clearTags,
  } = useTagStore();

  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [favorite, setFavorite] = useState(false);

  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const [isPickingImages, setIsPickingImages] = useState(false);

  const [values, setValues] = useState<
    Record<string, string | null>
  >({});

    useEffect(() => {
    loadDetails(collectionId);

    return () => {
        clearError();
    };
    }, [collectionId]);

  const handleValueChange = (
    fieldId: string,
    value: string | null
  ) => {
    setValues((current) => ({
      ...current,
      [fieldId]: value,
    }));
  };

  useEffect(() => {
    loadTags(collectionId);

    return () => {
      clearTags();
    };
  }, [collectionId, loadTags, clearTags]);

  const handlePickImages = async () => {
    try {
      setIsPickingImages(true);

      const images = await imagePickerService.pickImages();

      if (images.length === 0) {
        return;
      }

      setSelectedImages((current) => [
        ...current,
        ...images,
      ]);
    } catch (error) {
      Alert.alert(
        "Unable to select images",
        error instanceof Error
          ? error.message
          : "Something went wrong while selecting images."
      );
    } finally {
      setIsPickingImages(false);
    }
  };

  const handleRemoveImage = (uri: string) => {
    setSelectedImages((current) =>
      current.filter((image) => image.uri !== uri)
    );
  };

  const handleToggleTag = (tagId: string) => {
    setSelectedTagIds((current) =>
      current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId]
    );
  };

  const handleCreate = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      Alert.alert(
        "Missing name",
        "Please enter an item name."
      );
      return;
    }

    const itemValues = fields.map((field) => ({
      fieldId: field.id,
      value: values[field.id] ?? null,
    }));

    const item = await createItem({
      collectionId,
      name: trimmedName,
      description: description.trim() || null,
      favorite,
      values: itemValues,
      tagIds: selectedTagIds,
      images: selectedImages.map((image) => ({
        uri: image.uri,
      })),
    });

    if (!item) {
      return;
    }

    router.back();
  };

  if (isLoadingCollection) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>
          Loading collection...
        </Text>
      </View>
    );
  }

  if (collectionError || !collection) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {collectionError ?? "Collection not found."}
        </Text>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => loadDetails(collectionId)}
        >
          <Text style={styles.secondaryButtonText}>
            Try again
          </Text>
        </Pressable>
      </View>
    );
  }


  return (
    <ScreenContainer>

    
    {/* <SafeAreaView
      style={styles.screen}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      > */}

        <ScreenHeader
          title="New Item"
          subtitle={`Add an item to ${collection.name}`} />

        {/* Basic information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Basic Information
          </Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Name <Text style={styles.required}>*</Text>
            </Text>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter item name"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              maxLength={120}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>

            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add a description..."
              placeholderTextColor="#9CA3AF"
              style={[styles.input, styles.textArea]}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.favoriteRow}>
            <View>
              <Text style={styles.label}>Favorite</Text>
              <Text style={styles.helperText}>
                Add this item to your favorites
              </Text>
            </View>

            <Switch
              value={favorite}
              onValueChange={setFavorite}
            />
          </View>
        </View>

        {/* Images */}
        <View style={styles.section}>
          <View style={styles.imageHeader}>
            <View>
              <Text style={styles.sectionTitle}>Images</Text>
              <Text style={styles.helperText}>
                Add photos to remember this item
              </Text>
            </View>

            <Text style={styles.imageCount}>
              {selectedImages.length} selected
            </Text>
          </View>

          <Pressable
            style={styles.addImagesButton}
            onPress={handlePickImages}
            disabled={isPickingImages}
          >
            {isPickingImages ? (
              <ActivityIndicator color="#2563EB" />
            ) : (
              <>
                <Text style={styles.addImagesIcon}>＋</Text>
                <Text style={styles.addImagesText}>
                  Add Photos
                </Text>
              </>
            )}
          </Pressable>

          {selectedImages.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imageList}
            >
              {selectedImages.map((image) => (
                <View key={image.uri} style={styles.imagePreviewContainer}>
                  <Image
                    source={{ uri: image.uri }}
                    style={styles.imagePreview}
                  />

                  <Pressable
                    style={styles.removeImageButton}
                    onPress={() => handleRemoveImage(image.uri)}
                  >
                    <Text style={styles.removeImageText}>×</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <View style={styles.tagHeader}>
            <View>
              <Text style={styles.sectionTitle}>Tags</Text>
              <Text style={styles.helperText}>
                Organize this item with tags
              </Text>
            </View>

            <Text style={styles.imageCount}>
              {selectedTagIds.length} selected
            </Text>
          </View>

          {isLoadingTags ? (
            <ActivityIndicator color="#2563EB" />
          ) : tagError ? (
            <Text style={styles.errorText}>{tagError}</Text>
          ) : tags.length === 0 ? (
            <Text style={styles.emptyTagsText}>
              No tags available. Create tags in this collection first.
            </Text>
          ) : (
            <View style={styles.tagList}>
              {tags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);

                return (
                  <Pressable
                    key={tag.id}
                    onPress={() => handleToggleTag(tag.id)}
                    style={[
                      styles.tagChip,
                      {
                        borderColor: tag.color ?? "#D1D5DB",
                        backgroundColor: isSelected
                          ? "#DBEAFE"
                          : "#FFFFFF",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        {
                          color: isSelected
                            ? "#1D4ED8"
                            : "#374151",
                        },
                      ]}
                    >
                      {isSelected ? "✓ " : ""}
                      {tag.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Dynamic custom fields */}
        {fields.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Custom Fields
            </Text>

            {fields.map((field) => (
              <DynamicFieldInput
                key={field.id}
                field={field}
                value={values[field.id] ?? null}
                onChange={(value) =>
                  handleValueChange(field.id, value)
                }
              />
            ))}
          </View>
        )}

        {itemError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              {itemError}
            </Text>
          </View>
        )}   
      {/* </ScrollView> */}

      {/* Bottom action */}
      <View style={styles.footer}>
        <Pressable
          style={[
            styles.createButton,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleCreate}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.createButtonText}>
              Create Item
            </Text>
          )}
        </Pressable>
      </View>
    {/* </SafeAreaView> */}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  content: {
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  required: {
    color: "#E53935",
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  favoriteRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  helperText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },
  footer: {
    padding: 10,
    // paddingBottom: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  createButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.6,
  },
  secondaryButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#2563EB",
    borderRadius: 10,
  },
  secondaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  errorContainer: {
    backgroundColor: "#FEE2E2",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    textAlign: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#6B7280",
  },

  imageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  imageCount: {
    fontSize: 12,
    color: "#6B7280",
  },

  addImagesButton: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderStyle: "dashed",
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  addImagesIcon: {
    fontSize: 28,
    color: "#2563EB",
    marginBottom: 4,
  },

  addImagesText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563EB",
  },

  imageList: {
    gap: 12,
    paddingTop: 16,
  },

  imagePreviewContainer: {
    width: 110,
    height: 110,
    position: "relative",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
  },

  removeImageButton: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },

  removeImageText: {
    color: "#FFFFFF",
    fontSize: 20,
    lineHeight: 23,
    fontWeight: "600",
  },

  tagHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  tagList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },

  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },

  emptyTagsText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
});
