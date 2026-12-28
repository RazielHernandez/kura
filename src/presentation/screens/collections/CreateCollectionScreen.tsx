import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";

import { FieldType } from "../../../database/models/CollectionField";
import { useCollectionStore } from "../../../database/stores/collections/collectionStore";
import { useCollectionDetailsStore } from "../../../database/stores/collections/CollectionDetailsStore";
import { Ionicons } from "@expo/vector-icons";

import { CollectionFieldList } from "../../components/collections/CollectionFieldList";
import { CollectionFieldForm } from "../../components/collections/CollectionFieldForm";
import { CollectionPreview } from "../../components/collections/CollectionPreview";
import { CollectionStepIndicator } from "../../components/collections/CollectionStepIndicator";
import { COLORS, DEFAULT_COLOR, ICONS } from "../../../utils/constants";
import { ErrorState } from "../../components/common/ErrorState";
import { DetailScreenHeader } from "../../components/common/DetailScreenHeader";

export interface DraftCollectionField {
  id: string;
  name: string;
  fieldType: FieldType;
  required: boolean;
}

interface CreateCollectionScreenProps {
  collectionId?: string;
}

export function CreateCollectionScreen({
  collectionId,
}: CreateCollectionScreenProps) {
  const isEditing = Boolean(collectionId);

  const createCollection = useCollectionStore(
    (state) => state.createCollection
  );
  const updateCollection = useCollectionStore(
    (state) => state.updateCollection
  );
  const isSaving = useCollectionStore(
    (state) => state.isSaving
  );

  const loadDetails = useCollectionDetailsStore(
    (state) => state.loadDetails
  );
  const collection = useCollectionDetailsStore(
    (state) => state.collection
  );
  const existingFields = useCollectionDetailsStore(
    (state) => state.fields
  );
  const isLoading = useCollectionDetailsStore(
    (state) => state.isLoading
  );
  const loadingError = useCollectionDetailsStore(
    (state) => state.error
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📦");
  const [color, setColor] = useState(DEFAULT_COLOR);

  const [fields, setFields] = useState<DraftCollectionField[]>([]);
  const [originalFieldIds, setOriginalFieldIds] = useState<string[]>([]);

  const [fieldFormVisible, setFieldFormVisible] = useState(false);
  const [editingField, setEditingField] =
    useState<DraftCollectionField | null>(null);

  type CollectionStep = 1 | 2 | 3;

  const [currentStep, setCurrentStep] =
    useState<CollectionStep>(1);

  const handleNextStep = () => {
    if (currentStep === 2 && !name.trim()) {
      Alert.alert(
        "Required",
        "Please enter a collection name before continuing."
      );
      return;
    }

    setCurrentStep((step) =>
      Math.min(step + 1, 3) as CollectionStep
    );
  };

  const handlePreviousStep = () => {
    setCurrentStep((step) =>
      Math.max(step - 1, 1) as CollectionStep
    );
  };

  useEffect(() => {
    if (!collectionId) return;

    let cancelled = false;

    const loadCollection = async () => {
      await loadDetails(collectionId);

      if (cancelled) return;

      const state = useCollectionDetailsStore.getState();

      if (!state.collection || state.collection.id !== collectionId) {
        return;
      }

      const loadedCollection = state.collection;

      setName(loadedCollection.name);
      setDescription(loadedCollection.description ?? "");
      setIcon(loadedCollection.icon ?? "📦");
      setColor(loadedCollection.color ?? DEFAULT_COLOR);

      setOriginalFieldIds(
        state.fields.map((field) => field.id)
      );

      setFields(
        state.fields.map((field) => ({
          id: field.id,
          name: field.name,
          fieldType: field.fieldType,
          required: field.required,
        }))
      );
    };

    void loadCollection();

    return () => {
      cancelled = true;
    };
  }, [collectionId, loadDetails]);

  const handleAddField = () => {
    setEditingField(null);
    setFieldFormVisible(true);
  };

  const handleSaveField = (
    field: Omit<DraftCollectionField, "id">
  ) => {
    if (editingField) {
      setFields((current) =>
        current.map((item) =>
          item.id === editingField.id
            ? { ...item, ...field }
            : item
        )
      );
    } else {
      setFields((current) => [
        ...current,
        {
          ...field,
          id: `draft-${Date.now()}-${Math.random()}`,
        },
      ]);
    }

    setFieldFormVisible(false);
    setEditingField(null);
  };

  const handleEditField = (field: DraftCollectionField) => {
    setEditingField(field);
    setFieldFormVisible(true);
  };

  const handleDeleteField = (id: string) => {
    setFields((current) =>
      current.filter((field) => field.id !== id)
    );
  };

  const handleSaveCollection = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Collection name is required.");
      return;
    }

    try {
      if (isEditing && collectionId) {
        const existingIds = new Set(originalFieldIds);

        await updateCollection({
          collectionId,
          name: name.trim(),
          description: description.trim() || null,
          icon,
          color,
          fields: fields.map((field) => ({
            ...(existingIds.has(field.id)
              ? { id: field.id }
              : {}),
            name: field.name,
            fieldType: field.fieldType,
            required: field.required,
          })),
        });
      } else {
        await createCollection({
          name: name.trim(),
          description: description.trim() || null,
          icon,
          color,
          fields: fields.map((field) => ({
            name: field.name,
            fieldType: field.fieldType,
            required: field.required,
          })),
        });
      }

      router.back();
    } catch (error) {
      Alert.alert(
        isEditing
          ? "Unable to update collection"
          : "Unable to create collection",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  };

  if (isEditing && (!collection || collection.id !== collectionId)) {
    // Loading state
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>
            Loading collection...
          </Text>
        </View>
      );
    }

    // Error state
    return (
      <ErrorState
        title="Unable to load collection"
        message="We couldn't retrieve this collection. Please try again."
        details={loadingError ?? "The collection may no longer exist."}
        icon="alert-circle-outline"
        primaryActionLabel="Try again"
        onPrimaryAction={() => {
          if (collectionId) {
            void loadDetails(collectionId);
          }
        }}
        secondaryActionLabel="Go back"
        onSecondaryAction={() => router.back()}
      />
    );
  }

  return (
    <>
      <View style={styles.container}>
        {/* Header */}
        <DetailScreenHeader
          onBack={() => router.back()}
          backText="Cancel"
          title={isEditing ? "Edit Collection" : "New Collection"}
          rightText={`${currentStep}/3`}
        />

        {/* Persistent collection preview */}
        <CollectionPreview
          icon={icon}
          color={color}
          name={name}
          description={description}
          fieldsCount={fields.length}
        />

        {/* Step indicator */}
        <CollectionStepIndicator
          currentStep={currentStep}
          onStepPress={(step) =>
            setCurrentStep(step as CollectionStep)
          }
        />

        {/* Step content */}
        <ScrollView
          style={styles.stepContent}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {currentStep === 1 && (
            <View>
              <Text style={styles.sectionTitle}>
                Choose your appearance
              </Text>

              <Text style={styles.sectionDescription}>
                Select an icon and color to make your collection
                easy to recognize.
              </Text>

              <Text style={styles.label}>Icon</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.iconSelector}
                nestedScrollEnabled
              >
                {ICONS.map((item) => (
                  <Pressable
                    key={item}
                    style={[
                      styles.iconOption,
                      icon === item && styles.selectedIconOption,
                    ]}
                    onPress={() => setIcon(item)}
                  >
                    <Text style={styles.iconText}>{item}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.label}>Color</Text>
              
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.colorSelector}
                nestedScrollEnabled
              >
                {COLORS.map((item) => (
                  <Pressable
                    key={item}
                    style={[
                      styles.colorOption,
                      { backgroundColor: item },
                      color === item && styles.selectedColor,
                    ]}
                    onPress={() => setColor(item)}
                  >
                    {color === item && (
                      <Text style={styles.colorCheck}>✓</Text>
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {currentStep === 2 && (
            <View>
              <Text style={styles.sectionTitle}>
                Collection details
              </Text>

              <Text style={styles.sectionDescription}>
                Give your collection a name and a short description.
              </Text>

              <Text style={styles.label}>Collection name *</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Video Games"
                value={name}
                onChangeText={setName}
                maxLength={80}
                autoFocus
              />

              <Text style={styles.label}>Description</Text>

              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="What do you want to collect?"
                value={description}
                onChangeText={setDescription}
                multiline
              />
            </View>
          )}

          {currentStep === 3 && (
            <View>
              <View style={styles.fieldsHeader}>
                <View style={styles.fieldsTitleContainer}>
                  <Text style={styles.sectionTitle}>
                    Custom fields
                  </Text>

                  <Text style={styles.sectionDescription}>
                    Define the information you want to save for
                    each item in this collection.
                  </Text>
                </View>

                <Pressable
                  style={styles.addFieldButton}
                  onPress={handleAddField}
                >
                  <Text style={styles.addField}>+ Add</Text>
                </Pressable>
              </View>

              <CollectionFieldList
                fields={fields}
                onEdit={handleEditField}
                onDelete={handleDeleteField}
              />

              {fields.length === 0 && (
                <View style={styles.noFields}>
                  <Ionicons
                    name="options-outline"
                    size={34}
                    color="#94A3B8"
                  />

                  <Text style={styles.noFieldsTitle}>
                    No custom fields yet
                  </Text>

                  <Text style={styles.noFieldsDescription}>
                    You can create your collection without custom
                    fields and add them later.
                  </Text>

                  <Pressable
                    style={styles.createFieldButton}
                    onPress={handleAddField}
                  >
                    <Text style={styles.createFieldButtonText}>
                      Add your first field
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Bottom navigation */}
        <View style={styles.footer}>
          {currentStep > 1 ? (
            <Pressable
              style={styles.backButton}
              onPress={handlePreviousStep}
              disabled={isSaving}
            >
              <Ionicons name="arrow-back" size={18} color="#2563EB" />
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          ) : (
            <View style={styles.footerSpacer} />
          )}

          {currentStep < 3 ? (
            <Pressable
              style={styles.nextButton}
              onPress={handleNextStep}
            >
              <Text style={styles.nextButtonText}>Continue</Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color="#FFFFFF"
              />
            </Pressable>
          ) : (
            <Pressable
              style={[
                styles.nextButton,
                (isSaving || isLoading) && styles.disabledButton,
              ]}
              onPress={handleSaveCollection}
              disabled={isSaving || isLoading}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.nextButtonText}>
                    {isEditing ? "Save changes" : "Create collection"}
                  </Text>
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                </>
              )}
            </Pressable>
          )}
        </View>
      </View>

      <CollectionFieldForm
        visible={fieldFormVisible}
        initialField={editingField}
        onCancel={() => {
          setFieldFormVisible(false);
          setEditingField(null);
        }}
        onSave={handleSaveField}
      />
    </>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 55,
  },

  // Step content
  stepContent: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64748B",
    marginTop: 7,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 22,
    marginBottom: 10,
    color: "#334155",
  },

  // Icon selector
  iconSelector: {
    gap: 10,
    paddingVertical: 4,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  selectedIconOption: {
    borderColor: "#2563EB",
    borderWidth: 2,
    backgroundColor: "#EFF6FF",
  },
  iconText: {
    fontSize: 24,
  },

  // Color selector
  colorSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  colorOption: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: "#0F172A",
  },
  colorCheck: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  // Inputs
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top",
  },

  // Custom fields
  fieldsHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  fieldsTitleContainer: {
    flex: 1,
  },
  addFieldButton: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addField: {
    color: "#2563EB",
    fontWeight: "600",
  },
  noFields: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 28,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  noFieldsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 12,
  },
  noFieldsDescription: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 7,
  },
  createFieldButton: {
    marginTop: 18,
    padding: 12,
  },
  createFieldButtonText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  // Footer
  footer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    paddingBottom: 24,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 12,
  },

  footerSpacer: {
    flex: 1,
  },

  backButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },

  backButtonText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 14,
  },

  nextButton: {
    flex: 3,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#2563EB",
    borderRadius: 12,
  },

  nextButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  disabledButton: {
    opacity: 0.5,
  },

  // Loading and error
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  loadingText: {
    color: "#64748B",
    fontSize: 14,
  },
  errorText: {
    color: "#DC2626",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  previewDescription: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  previewDescriptionPlaceholder: {
    fontStyle: "italic",
    color: "#94A3B8",
  },
  previewFields: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 8,
    fontWeight: "500",
  },
});
