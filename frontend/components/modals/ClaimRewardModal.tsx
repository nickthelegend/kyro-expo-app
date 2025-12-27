import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Dimensions,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../constants/theme';
import { Button } from '../ui/Button';

const { width } = Dimensions.get('window');

interface ClaimRewardModalProps {
  visible: boolean;
  onClose: () => void;
  onClaim: () => Promise<any>;
  questName: string;
  rewardType: string;
  rewardAmount: string;
}

type ClaimStatus = 'idle' | 'claiming' | 'success' | 'error';

export const ClaimRewardModal: React.FC<ClaimRewardModalProps> = ({
  visible,
  onClose,
  onClaim,
  questName,
  rewardType,
  rewardAmount,
}) => {
  const [status, setStatus] = useState<ClaimStatus>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Entry animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      setStatus('idle');
      setError(null);
      setTxHash(null);
    }
  }, [visible]);

  useEffect(() => {
    if (status === 'claiming') {
      // Continuous rotation during claiming
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      rotateAnim.setValue(0);
    }
  }, [status]);

  const handleClaim = async () => {
    try {
      setStatus('claiming');
      setError(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const result = await onClaim();
      setTxHash(result.transaction_hash || 'N/A');
      setStatus('success');
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Success animation
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err: any) {
      console.error('Claim error:', err);
      setError(err.message || 'Failed to claim reward');
      setStatus('error');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const getIconName = () => {
    switch (status) {
      case 'success':
        return 'checkmark-circle';
      case 'error':
        return 'close-circle';
      default:
        return 'gift';
    }
  };

  const getIconColor = () => {
    switch (status) {
      case 'success':
        return Colors.success;
      case 'error':
        return Colors.error;
      default:
        return Colors.primary;
    }
  };

  const getTitle = () => {
    switch (status) {
      case 'claiming':
        return 'Claiming Reward...';
      case 'success':
        return 'Success!';
      case 'error':
        return 'Claim Failed';
      default:
        return 'Claim Your Reward';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={[Colors.surface, Colors.background]}
            style={styles.gradient}
          >
            {/* Close Button */}
            {status !== 'claiming' && (
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={Colors.textMuted} />
              </TouchableOpacity>
            )}

            {/* Icon */}
            <View style={styles.iconContainer}>
              {status === 'claiming' ? (
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <LinearGradient
                    colors={[Colors.primary, Colors.secondary]}
                    style={styles.iconGradient}
                  >
                    <Ionicons name="hourglass" size={60} color={Colors.textPrimary} />
                  </LinearGradient>
                </Animated.View>
              ) : (
                <View style={[styles.iconCircle, { backgroundColor: getIconColor() }]}>
                  <Ionicons name={getIconName()} size={60} color={Colors.textPrimary} />
                </View>
              )}
            </View>

            {/* Title */}
            <Text style={styles.title}>{getTitle()}</Text>

            {/* Content based on status */}
            {status === 'idle' && (
              <>
                <Text style={styles.questName}>{questName}</Text>
                <View style={styles.rewardContainer}>
                  <LinearGradient
                    colors={[Colors.gradientStart, Colors.gradientEnd]}
                    style={styles.rewardBadge}
                  >
                    <Ionicons name="sparkles" size={24} color={Colors.textPrimary} />
                    <Text style={styles.rewardText}>
                      {rewardAmount} {rewardType.toUpperCase()}
                    </Text>
                  </LinearGradient>
                </View>
                <Text style={styles.description}>
                  Claim your reward and it will be added to your inventory
                </Text>
              </>
            )}

            {status === 'claiming' && (
              <>
                <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
                <Text style={styles.statusText}>Processing your claim...</Text>
                <Text style={styles.subText}>This may take a few moments</Text>
              </>
            )}

            {status === 'success' && (
              <>
                <View style={styles.successContainer}>
                  <LinearGradient
                    colors={[Colors.success + '20', Colors.surface]}
                    style={styles.successCard}
                  >
                    <Text style={styles.successTitle}>Reward Claimed!</Text>
                    <View style={styles.rewardDetails}>
                      <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                      <Text style={styles.rewardDetailText}>
                        {rewardAmount} {rewardType.toUpperCase()}
                      </Text>
                    </View>
                    {txHash && (
                      <View style={styles.txContainer}>
                        <Text style={styles.txLabel}>Transaction:</Text>
                        <Text style={styles.txHash} numberOfLines={1} ellipsizeMode="middle">
                          {txHash}
                        </Text>
                      </View>
                    )}
                  </LinearGradient>
                </View>
              </>
            )}

            {status === 'error' && (
              <>
                <Text style={styles.errorText}>{error}</Text>
                <Text style={styles.subText}>Please try again</Text>
              </>
            )}

            {/* Action Button */}
            <View style={styles.buttonContainer}>
              {status === 'idle' && (
                <Button
                  title="Claim Reward"
                  onPress={handleClaim}
                  size="large"
                  icon={<Ionicons name="gift" size={20} color={Colors.textPrimary} />}
                />
              )}
              {status === 'success' && (
                <Button
                  title="Done"
                  onPress={handleClose}
                  size="large"
                  variant="outline"
                />
              )}
              {status === 'error' && (
                <>
                  <Button
                    title="Try Again"
                    onPress={handleClaim}
                    size="large"
                  />
                  <View style={styles.buttonSpacing} />
                  <Button
                    title="Cancel"
                    onPress={handleClose}
                    size="large"
                    variant="ghost"
                  />
                </>
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.large,
  },
  gradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    zIndex: 10,
    padding: Spacing.xs,
  },
  iconContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  questName: {
    ...Typography.body,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  rewardContainer: {
    marginBottom: Spacing.lg,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    ...Shadows.medium,
  },
  rewardText: {
    ...Typography.h3,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  loader: {
    marginVertical: Spacing.lg,
  },
  statusText: {
    ...Typography.body,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  subText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  successContainer: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  successCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.success + '40',
  },
  successTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  rewardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  rewardDetailText: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  txContainer: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.sm,
  },
  txLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  txHash: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontFamily: 'monospace',
  },
  errorText: {
    ...Typography.body,
    color: Colors.error,
    textAlign: 'center',
    marginVertical: Spacing.md,
  },
  buttonContainer: {
    width: '100%',
    marginTop: Spacing.md,
  },
  buttonSpacing: {
    height: Spacing.sm,
  },
});
