import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../../constants/theme';
import { useQuestStore } from '../../../store/questStore';
import { supabase, Quest } from '../../../services/supabase';

const INITIAL_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

export default function MapScreen() {
  const { quests, setQuests } = useQuestStore();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [region, setRegion] = useState(INITIAL_REGION);

  useEffect(() => {
    requestLocationPermission();
    loadQuests();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Please enable location to see nearby quests',
          [{ text: 'OK' }]
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      
      setRegion({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });

      // Start watching location
      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLocation) => {
          setLocation(newLocation);
        }
      );
    } catch (error) {
      console.error('Error requesting location:', error);
    }
  };

  const loadQuests = async () => {
    try {
      const { data, error } = await supabase
        .from('quests')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;
      if (data) setQuests(data as Quest[]);
    } catch (error) {
      console.error('Error loading quests:', error);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return Colors.rarity.legendary;
      case 'epic':
        return Colors.rarity.epic;
      case 'rare':
        return Colors.rarity.rare;
      default:
        return Colors.rarity.common;
    }
  };

  const handleMarkerPress = (quest: Quest) => {
    setSelectedQuest(quest);
  };

  const handleCenterOnUser = () => {
    if (location) {
      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quest Map</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        showsUserLocation
        showsMyLocationButton={false}
        customMapStyle={darkMapStyle}
      >
        {quests.map((quest) => (
          <Marker
            key={quest.id}
            coordinate={{
              latitude: Number(quest.latitude),
              longitude: Number(quest.longitude),
            }}
            onPress={() => handleMarkerPress(quest)}
          >
            <View style={[styles.markerContainer, { borderColor: getRarityColor(quest.rarity) }]}>
              <Ionicons name="gift" size={24} color={getRarityColor(quest.rarity)} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Center on user button */}
      <TouchableOpacity
        style={styles.centerButton}
        onPress={handleCenterOnUser}
      >
        <Ionicons name="locate" size={24} color={Colors.textPrimary} />
      </TouchableOpacity>

      {/* Quest preview modal */}
      {selectedQuest && (
        <View style={styles.questPreview}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedQuest(null)}
          >
            <Ionicons name="close" size={20} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(selectedQuest.rarity) }]}>
            <Text style={styles.rarityText}>{selectedQuest.rarity.toUpperCase()}</Text>
          </View>

          <Text style={styles.questTitle}>{selectedQuest.name}</Text>
          {selectedQuest.description && (
            <Text style={styles.questDescription} numberOfLines={2}>
              {selectedQuest.description}
            </Text>
          )}

          <View style={styles.rewardInfo}>
            <Ionicons name="gift-outline" size={20} color={Colors.primary} />
            <Text style={styles.rewardText}>
              {selectedQuest.reward_amount} {selectedQuest.reward_type.toUpperCase()}
            </Text>
          </View>

          <TouchableOpacity style={styles.scanButton}>
            <Text style={styles.scanButtonText}>Scan QR Code</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  {
    featureType: 'administrative',
    elementType: 'geometry',
    stylers: [{ color: '#757575' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#757575' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.fill',
    stylers: [{ color: '#2c2c2c' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#8a8a8a' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#000000' }],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    ...Shadows.medium,
  },
  centerButton: {
    position: 'absolute',
    right: Spacing.lg,
    top: 120,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.large,
  },
  questPreview: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.border,
    ...Shadows.large,
  },
  closeButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rarityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  rarityText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  questTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  questDescription: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  rewardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  rewardText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  scanButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  scanButtonText: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
});