import { useCallback } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useDashboardStore } from "../../../database/stores/dashboard/dashboardStore";
import ScreenHeader from "../../components/common/ScreenHeader";
import ScreenContainer from "../../components/common/ScreenContainer";
import DashboardItemRow from "../../components/dashboard/DashboardItemRow";

export function DashboardScreen() {
  const insets = useSafeAreaInsets();

  const data = useDashboardStore((state) => state.data);
  const isLoading = useDashboardStore(
    (state) => state.isLoading
  );
  const error = useDashboardStore((state) => state.error);
  const loadDashboard = useDashboardStore(
    (state) => state.loadDashboard
  );

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const handleCreateCollection = () => {
    router.push("/collections/new");
  };

  const handleOpenCollections = () => {
    router.push("/collections");
  };

  const handleOpenFavorites = () => {
    router.push("/home/favorites");
  };

  if (!data && isLoading) {
    return (
      <ScreenContainer>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.statusText}>
          Loading your Dashboard...
        </Text>
      </ScreenContainer>
    );
  }

  if (!data && error) {
    return (
      <ScreenContainer>
        <Ionicons
          name="alert-circle-outline"
          size={42}
          color="#DC2626"
        />

        <Text style={styles.errorTitle}>
          Unable to load Dashboard
        </Text>

        <Text style={styles.statusText}>{error}</Text>

        <Pressable
          style={styles.primaryButton}
          onPress={loadDashboard}
        >
          <Text style={styles.primaryButtonText}>
            Try again
          </Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Dashboard"
        subtitle="Your personal collection space"
        icon="home-outline"
        iconColor="#2563EB"
      />

      {error && (
        <Pressable
          style={styles.errorBanner}
          onPress={loadDashboard}
        >
          <Ionicons
            name="alert-circle-outline"
            size={18}
            color="#DC2626"
          />
          <Text style={styles.errorBannerText}>
            Couldn't refresh Dashboard. Tap to retry.
          </Text>
        </Pressable>
      )}

      {/* Overview */}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconBlue}>
            <Ionicons
              name="albums-outline"
              size={21}
              color="#2563EB"
            />
          </View>

          <Text style={styles.statValue}>
            {data.collectionCount}
          </Text>

          <Text style={styles.statLabel}>
            Collections
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIconPurple}>
            <Ionicons
              name="cube-outline"
              size={21}
              color="#7C3AED"
            />
          </View>

          <Text style={styles.statValue}>
            {data.itemCount}
          </Text>

          <Text style={styles.statLabel}>
            Items
          </Text>
        </View>
      </View>

      {/* Recent Items */}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Recently updated
            </Text>
            <Text style={styles.sectionSubtitle}>
              Pick up where you left off
            </Text>
          </View>

          <Pressable
            onPress={handleOpenCollections}
            accessibilityRole="button"
            accessibilityLabel="View all collections"
          >
            <Text style={styles.seeAll}>Collections</Text>
          </Pressable>
        </View>

        {data.recentItems.length > 0 ? (
          data.recentItems.map((item) => (
            <DashboardItemRow
              key={item.id}
              item={item}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="time-outline"
              size={26}
              color="#94A3B8"
            />
            <Text style={styles.emptyText}>
              Your recently updated items will appear here.
            </Text>
          </View>
        )}
      </View>

      {/* Favorite Items */}

      <View style={styles.section}>

        <View style={styles.sectionHeader}>
          <View>
              <Text style={styles.sectionTitle}>
              Favorites
              </Text>
              <Text style={styles.sectionSubtitle}>
              Your favorite items
              </Text>
          </View>

          {data.favoriteItems.length > 0 && (
              <Pressable
                onPress={handleOpenFavorites}
                accessibilityRole="button"
                accessibilityLabel="View all favorite items"
              >
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
          )}
        </View>

        {data.favoriteItems.length > 0 ? (
          data.favoriteItems.map((item) => (
            <DashboardItemRow
              key={item.id}
              item={item}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="star-outline"
              size={26}
              color="#94A3B8"
            />
            <Text style={styles.emptyText}>
              Items you mark as favorites will appear here.
            </Text>
          </View>
        )}
      </View>

      {/* Empty Dashboard */}

      {data.collectionCount === 0 && (
        <View style={styles.emptyDashboard}>
          <View style={styles.emptyDashboardIcon}>
            <Ionicons
              name="albums-outline"
              size={34}
              color="#2563EB"
            />
          </View>

          <Text style={styles.emptyDashboardTitle}>
            Start building your collections
          </Text>

          <Text style={styles.emptyDashboardDescription}>
            Create your first collection and start organizing
            the things you love.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={handleCreateCollection}
          >
            <Text style={styles.primaryButtonText}>
              Create Collection
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statIconBlue: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  statIconPurple: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  statValue: {
    fontSize: 27,
    fontWeight: "700",
    color: "#0F172A",
  },
  statLabel: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 3,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A",
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2563EB",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 22,
    alignItems: "center",
    gap: 9,
  },
  emptyText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
  },
  statusText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 21,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#DC2626",
    marginTop: 14,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
    gap: 9,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: "#B91C1C",
  },
  primaryButton: {
    marginTop: 18,
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyDashboard: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
    marginTop: 4,
  },
  emptyDashboardIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  emptyDashboardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  emptyDashboardDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
  },
});