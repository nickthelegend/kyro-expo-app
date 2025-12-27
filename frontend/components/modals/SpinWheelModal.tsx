import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Dimensions,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../constants/theme';
import { Button } from '../ui/Button';

const { width } = Dimensions.get('window');
const WHEEL_SIZE = width * 0.8;

interface SpinWheelModalProps {
  visible: boolean;
  onClose: () => void;
  onSpin: () => Promise<{ type: string; amount: string }>;
}

const REWARDS = [
  { label: '10 XP', color: '#6241E8', type: 'xp', amount: '10' },
  { label: '5 MNT', color: '#E84142', type: 'token', amount: '5' },
  { label: '25 XP', color: '#41E8D1', type: 'xp', amount: '25' },
  { label: '1 MNT', color: '#E8A441', type: 'token', amount: '1' },
  { label: '50 XP', color: '#8E41E8', type: 'xp', amount: '50' },
  { label: '10 MNT', color: '#41E86B', type: 'token', amount: '10' },
  { label: '100 XP', color: '#E841C4', type: 'xp', amount: '100' },
  { label: 'NFT', color: '#FFD700', type: 'nft', amount: '1' },
];

export const SpinWheelModal: React.FC<SpinWheelModalProps> = ({ visible, onClose, onSpin }) => {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ type: string; amount: string } | null>(null);
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handleSpin = async () => {
    if (spinning) return;

    try {
      setSpinning(true);
      setResult(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Get result from backend
      const reward = await onSpin();

      // Find the index of the reward
      const rewardIndex = REWARDS.findIndex(
        r => r.type === reward.type && r.amount === reward.amount
      );
      const finalIndex = rewardIndex >= 0 ? rewardIndex : 0;

      // Calculate rotation (3 full spins + final position)
      const segmentAngle = 360 / REWARDS.length;
      const finalRotation = 360 * 3 + (360 - segmentAngle * finalIndex - segmentAngle / 2);

      // Animate spin
      Animated.sequence([
        Animated.timing(spinValue, {
          toValue: finalRotation,
          duration: 3000,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setResult(reward);
        setSpinning(false);
        // Pulse animation
        Animated.sequence([
          Animated.timing(scaleValue, {
            toValue: 1.1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(scaleValue, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      });
    } catch (error) {
      console.error('Spin error:', error);
      setSpinning(false);
    }
  };

  const handleClose = () => {
    spinValue.setValue(0);
    setResult(null);
    onClose();
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const renderWheelSegments = () => {
    const segmentAngle = 360 / REWARDS.length;
    return REWARDS.map((reward, index) => {
      const rotation = segmentAngle * index;
      return (
        <View
          key={index}
          style={[
            styles.segment,
            {
              transform: [{ rotate: `${rotation}deg` }],
            },
          ]}
        >
          <View
            style={[
              styles.segmentInner,
              { backgroundColor: reward.color },
            ]}
          >
            <Text style={styles.segmentText}>{reward.label}</Text>
          </View>
        </View>
      );
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Spin to Win!</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Wheel Container */}
          <View style={styles.wheelContainer}>
            {/* Pointer */}
            <View style={styles.pointer}>
              <Ionicons name="caret-down" size={40} color={Colors.primary} />
            </View>

            {/* Wheel */}
            <Animated.View
              style={[
                styles.wheel,
                {
                  transform: [{ rotate: spin }, { scale: scaleValue }],
                },
              ]}
            >
              <View style={styles.wheelInner}>
                {renderWheelSegments()}
                {/* Center Circle */}
                <LinearGradient
                  colors={[Colors.gradientStart, Colors.gradientEnd]}
                  style={styles.centerCircle}
                >
                  <Ionicons name="star" size={40} color={Colors.textPrimary} />
                </LinearGradient>
              </View>
            </Animated.View>
          </View>

          {/* Result Display */}
          {result && (
            <View style={styles.resultContainer}>
              <LinearGradient
                colors={[Colors.success, Colors.primary]}
                style={styles.resultCard}
              >
                <Ionicons name="trophy" size={48} color={Colors.textPrimary} />
                <Text style={styles.resultTitle}>You Won!</Text>
                <Text style={styles.resultAmount}>
                  {result.amount} {result.type.toUpperCase()}
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* Spin Button */}
          <View style={styles.buttonContainer}>
            {!result ? (
              <Button
                title={spinning ? 'Spinning...' : 'SPIN NOW'}
                onPress={handleSpin}
                loading={spinning}
                size="large"
                disabled={spinning}
              />
            ) : (
              <Button
                title="Collect Reward"
                onPress={handleClose}
                size="large"
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.9,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.large,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  wheelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.lg,
    position: 'relative',
  },
  pointer: {
    position: 'absolute',
    top: -20,
    zIndex: 10,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  wheelInner: {
    width: '100%',
    height: '100%',
    borderRadius: WHEEL_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: Colors.border,
    ...Shadows.large,
  },
  segment: {
    position: 'absolute',
    width: '50%',
    height: '50%',
    left: '25%',
    top: 0,
    transformOrigin: 'center bottom',
  },
  segmentInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: Spacing.md,
  },
  segmentText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerCircle: {
    position: 'absolute',
    width: WHEEL_SIZE * 0.25,
    height: WHEEL_SIZE * 0.25,
    borderRadius: (WHEEL_SIZE * 0.25) / 2,
    top: '50%',
    left: '50%',
    marginTop: -(WHEEL_SIZE * 0.25) / 2,
    marginLeft: -(WHEEL_SIZE * 0.25) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.textPrimary,
    ...Shadows.medium,
  },
  resultContainer: {
    marginVertical: Spacing.lg,
  },
  resultCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    ...Shadows.medium,
  },
  resultTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  resultAmount: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
    fontWeight: '700',
  },
  buttonContainer: {
    marginTop: Spacing.md,
  },
});
