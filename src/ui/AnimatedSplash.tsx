import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { THEME } from './theme';

interface AnimatedSplashProps {
  onFinish: () => void;
}

/**
 * Premium animated launch splash screen matching the native splash background (#0B0F17)
 * for a seamless transition into the Inventor Lab hub.
 */
export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({ onFinish }) => {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.76)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(14)).current;
  const glowScale = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // 1. Spring logo in with subtle radial glow
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 65,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.timing(glowScale, {
          toValue: 1.25,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      // 2. Slide title up & run sleek progress bar
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      // 3. Smooth fade reveal into app
      Animated.delay(140),
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 340,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onFinish();
    });
  }, [
    containerOpacity,
    glowScale,
    logoOpacity,
    logoScale,
    onFinish,
    progressAnim,
    textOpacity,
    textTranslateY,
  ]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[styles.overlay, { opacity: containerOpacity }]}
      pointerEvents="auto"
    >
      {/* Ambient halo ring behind emblem */}
      <Animated.View
        style={[
          styles.glowRing,
          {
            opacity: logoOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      />

      {/* Flagship app icon */}
      <Animated.View
        style={[
          styles.logoWrap,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logoImage}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Brand Wordmark */}
      <Animated.View
        style={[
          styles.textBlock,
          {
            opacity: textOpacity,
            transform: [{ translateY: textTranslateY }],
          },
        ]}
      >
        <Text style={styles.title}>Inventor Lab</Text>
        <Text style={styles.subtitle}>3D ELECTRONICS STUDIO</Text>

        {/* Sleek animated launch progress track */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
      </Animated.View>

      <Text style={styles.footer}>v0.1.0 · REAL-TIME DC PHYSICS</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  glowRing: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
  },
  logoWrap: {
    width: 124,
    height: 124,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.42)',
    backgroundColor: THEME.surface,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  textBlock: {
    marginTop: 22,
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  progressTrack: {
    marginTop: 18,
    width: 168,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(226, 232, 240, 0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: THEME.primary,
  },
  footer: {
    position: 'absolute',
    bottom: 36,
    color: THEME.textDim,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
});
