import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CameraOrbitState,
  DEFAULT_CAMERA_STATE,
  TOP_CAMERA_STATE,
  clampCameraState,
} from './CameraRig';
import { LabCanvas } from './LabCanvas';
import { CameraGestureMode, WorkbenchScene } from './WorkbenchScene';

interface TouchLike {
  identifier?: number | string;
  pageX: number;
  pageY: number;
}

interface TouchPairMetrics {
  id0: number | string;
  id1: number | string;
  distance: number;
  midX: number;
  midY: number;
  angle: number;
}

function getTouchPairMetrics(t0: TouchLike, t1: TouchLike): TouchPairMetrics {
  const dx = t1.pageX - t0.pageX;
  const dy = t1.pageY - t0.pageY;
  return {
    id0: t0.identifier ?? 0,
    id1: t1.identifier ?? 1,
    distance: Math.max(20, Math.hypot(dx, dy)),
    midX: (t0.pageX + t1.pageX) / 2,
    midY: (t0.pageY + t1.pageY) / 2,
    angle: Math.atan2(dy, dx),
  };
}

/**
 * Matches the same two finger identifiers if available so array reordering
 * on Android/iOS never flips the angle or jumps the midpoint.
 */
function pickTrackedPair(
  touches: ArrayLike<TouchLike>,
  prev: TouchPairMetrics | null,
): TouchPairMetrics | null {
  if (touches.length < 2) return null;
  if (prev) {
    let f0: TouchLike | null = null;
    let f1: TouchLike | null = null;
    for (let i = 0; i < touches.length; i++) {
      const t = touches[i]!;
      if (t.identifier === prev.id0) f0 = t;
      else if (t.identifier === prev.id1) f1 = t;
    }
    if (f0 && f1) return getTouchPairMetrics(f0, f1);
  }
  return getTouchPairMetrics(touches[0]!, touches[1]!);
}

/**
 * Wraps angle difference into [-PI, PI] so twist rotation never jumps across ±180°.
 */
function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export const LabViewport: React.FC = () => {
  const cameraStateRef = useRef<CameraOrbitState>({ ...DEFAULT_CAMERA_STATE });
  const isMultiTouchRef = useRef<boolean>(false);
  const pinchRef = useRef<TouchPairMetrics | null>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<React.ComponentRef<typeof View> | null>(null);

  const [gestureMode, setGestureMode] = useState<CameraGestureMode>('orbit');
  const [viewPreset, setViewPreset] = useState<'3d' | 'top'>('3d');
  const [showGestureHint, setShowGestureHint] = useState(true);

  const endMultiTouch = useCallback(() => {
    pinchRef.current = null;
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    // Prevent a stray 1-finger drag jump right after lifting one of two fingers
    cooldownTimerRef.current = setTimeout(() => {
      isMultiTouchRef.current = false;
    }, 90);
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  const zoomBy = useCallback((deltaRadius: number) => {
    const cam = cameraStateRef.current;
    cam.radius += deltaRadius;
    clampCameraState(cam);
  }, []);

  /**
   * Google Maps / Apple Maps-style simultaneous 2-finger gesture:
   *  - Pinch in/out  -> Smooth zoom
   *  - Drag together -> Screen-aligned pan across the ESD workbench
   *  - Twist fingers -> Rotate workbench azimuth (theta)
   */
  const applyPinchStep = useCallback((next: TouchPairMetrics) => {
    const prev = pinchRef.current;
    pinchRef.current = next;
    if (!prev || prev.id0 !== next.id0 || prev.id1 !== next.id1) return;

    const cam = cameraStateRef.current;

    // 1. Smooth pinch-to-zoom (clamp extreme single-frame jumps)
    const rawRatio = prev.distance / next.distance;
    const safeRatio = Math.max(0.75, Math.min(1.33, rawRatio));
    cam.radius *= Math.pow(safeRatio, 1.05);

    // 2. Intentional 2-finger twist-to-rotate with small deadzone so plain pinching never wobbles
    const angleDelta = normalizeAngleDelta(next.angle - prev.angle);
    if (Math.abs(angleDelta) > 0.012 && Math.abs(angleDelta) < 0.35) {
      cam.theta += angleDelta;
    }

    // 3. Screen-aligned two-finger pan along the XZ workbench plane (clamp jitter spikes)
    const dx = Math.max(-80, Math.min(80, next.midX - prev.midX));
    const dy = Math.max(-80, Math.min(80, next.midY - prev.midY));
    const panScale = cam.radius * 0.0021;
    const cosT = Math.cos(cam.theta);
    const sinT = Math.sin(cam.theta);
    cam.targetX -= (dx * cosT + dy * sinT) * panScale;
    cam.targetZ -= (-dx * sinT + dy * cosT) * panScale;

    clampCameraState(cam);
  }, []);

  /**
   * Native PanResponder that CAPTURES any 2-finger gesture BEFORE the GLView/R3F
   * canvas can swallow it — making pinch-zoom, pan, and twist work reliably
   * everywhere on iOS and Android (even when fingers start on top of a component!).
   */
  const multiTouchResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: (e) => {
          const touches = e.nativeEvent.touches;
          if (touches && touches.length >= 2) {
            isMultiTouchRef.current = true;
            pinchRef.current = pickTrackedPair(touches, null);
            return true;
          }
          return false;
        },
        onMoveShouldSetPanResponderCapture: (e) => {
          const touches = e.nativeEvent.touches;
          if (touches && touches.length >= 2) {
            isMultiTouchRef.current = true;
            if (!pinchRef.current) {
              pinchRef.current = pickTrackedPair(touches, null);
            }
            return true;
          }
          return false;
        },
        onPanResponderGrant: (e) => {
          const touches = e.nativeEvent.touches;
          if (touches && touches.length >= 2) {
            isMultiTouchRef.current = true;
            pinchRef.current = pickTrackedPair(touches, null);
          }
        },
        onPanResponderMove: (e) => {
          const touches = e.nativeEvent.touches;
          if (touches && touches.length >= 2) {
            isMultiTouchRef.current = true;
            const pair = pickTrackedPair(touches, pinchRef.current);
            if (pair) applyPinchStep(pair);
          }
        },
        onPanResponderRelease: () => endMultiTouch(),
        onPanResponderTerminate: () => endMultiTouch(),
        onPanResponderTerminationRequest: () => false,
      }),
    [applyPinchStep, endMultiTouch],
  );

  const handleWebStart = useCallback((ev: TouchEvent) => {
    if (ev.touches.length >= 2) {
      ev.preventDefault();
      isMultiTouchRef.current = true;
      pinchRef.current = pickTrackedPair(ev.touches, null);
    }
  }, []);

  // Keep unused handlers removed on native so PanResponder NEVER double-fires with onTouchMove
  const _unusedNativeCheck = useCallback((_e: GestureResponderEvent) => {}, []);
  void _unusedNativeCheck;

  // Web DOM touch & trackpad pinch-zoom listeners (non-passive so browser zoom never hijacks canvas)
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = containerRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const onWebTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        ev.preventDefault();
        isMultiTouchRef.current = true;
        const pair = pickTrackedPair(ev.touches, pinchRef.current);
        if (pair) applyPinchStep(pair);
      }
    };

    const onWebTouchEnd = (ev: TouchEvent) => {
      if (ev.touches.length < 2) {
        endMultiTouch();
      }
    };

    const onWebWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const sensitivity = ev.ctrlKey ? 0.045 : 0.012;
      zoomBy(ev.deltaY * sensitivity);
    };

    const onContextMenu = (ev: MouseEvent) => ev.preventDefault();

    node.addEventListener('touchstart', handleWebStart, { passive: false });
    node.addEventListener('touchmove', onWebTouchMove, { passive: false });
    node.addEventListener('touchend', onWebTouchEnd, { passive: true });
    node.addEventListener('touchcancel', onWebTouchEnd, { passive: true });
    node.addEventListener('wheel', onWebWheel, { passive: false });
    node.addEventListener('contextmenu', onContextMenu);

    return () => {
      node.removeEventListener('touchstart', handleWebStart);
      node.removeEventListener('touchmove', onWebTouchMove);
      node.removeEventListener('touchend', onWebTouchEnd);
      node.removeEventListener('touchcancel', onWebTouchEnd);
      node.removeEventListener('wheel', onWebWheel);
      node.removeEventListener('contextmenu', onContextMenu);
    };
  }, [applyPinchStep, endMultiTouch, handleWebStart, zoomBy]);

  const setPreset = useCallback((preset: '3d' | 'top') => {
    const next = preset === 'top' ? TOP_CAMERA_STATE : DEFAULT_CAMERA_STATE;
    cameraStateRef.current = { ...next };
    setViewPreset(preset);
  }, []);

  const resetView = useCallback(() => {
    cameraStateRef.current = { ...DEFAULT_CAMERA_STATE };
    setViewPreset('3d');
  }, []);

  return (
    <View
      ref={containerRef}
      style={styles.container}
      {...(Platform.OS !== 'web' ? multiTouchResponder.panHandlers : {})}
    >
      <LabCanvas>
        <WorkbenchScene
          cameraStateRef={cameraStateRef}
          cameraGestureMode={gestureMode}
          isMultiTouchRef={isMultiTouchRef}
        />
      </LabCanvas>

      {/* Dismissible floating gesture guide chip at top-center */}
      {showGestureHint && (
        <Pressable
          onPress={() => setShowGestureHint(false)}
          style={styles.gestureHint}
        >
          <Ionicons name="hand-left-outline" size={13} color="#38BDF8" />
          <Text style={styles.gestureHintText}>
            2 Fingers: Pinch Zoom · Drag Pan · Twist Rotate
          </Text>
          <Ionicons name="close" size={13} color="#64748B" />
        </Pressable>
      )}

      {/* Sleek floating camera control dock (bottom-right) */}
      <View style={styles.cameraDock} pointerEvents="box-none">
        <View style={styles.dockGroup}>
          <Pressable
            accessibilityLabel="Orbit Camera Mode"
            onPress={() => setGestureMode('orbit')}
            style={[styles.camBtn, gestureMode === 'orbit' && styles.camBtnActive]}
          >
            <Ionicons
              name="sync-outline"
              size={14}
              color={gestureMode === 'orbit' ? '#080D18' : '#CBD5E1'}
            />
            <Text style={[styles.camBtnText, gestureMode === 'orbit' && styles.camBtnTextActive]}>
              Orbit
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Pan Camera Mode"
            onPress={() => setGestureMode('pan')}
            style={[styles.camBtn, gestureMode === 'pan' && styles.camBtnActive]}
          >
            <Ionicons
              name="move-outline"
              size={14}
              color={gestureMode === 'pan' ? '#080D18' : '#CBD5E1'}
            />
            <Text style={[styles.camBtnText, gestureMode === 'pan' && styles.camBtnTextActive]}>
              Pan
            </Text>
          </Pressable>
        </View>

        <View style={styles.dockGroup}>
          <Pressable
            accessibilityLabel="3D Perspective View"
            onPress={() => setPreset('3d')}
            style={[styles.camBtn, viewPreset === '3d' && styles.camBtnActive]}
          >
            <Text style={[styles.camBtnText, viewPreset === '3d' && styles.camBtnTextActive]}>
              3D
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Top Down Wiring View"
            onPress={() => setPreset('top')}
            style={[styles.camBtn, viewPreset === 'top' && styles.camBtnActive]}
          >
            <Text style={[styles.camBtnText, viewPreset === 'top' && styles.camBtnTextActive]}>
              Top
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Zoom In"
            onPress={() => zoomBy(-1.8)}
            style={styles.iconCamBtn}
          >
            <Ionicons name="add" size={16} color="#E2E8F0" />
          </Pressable>
          <Pressable
            accessibilityLabel="Zoom Out"
            onPress={() => zoomBy(1.8)}
            style={styles.iconCamBtn}
          >
            <Ionicons name="remove" size={16} color="#E2E8F0" />
          </Pressable>
          <Pressable
            accessibilityLabel="Reset Camera"
            onPress={resetView}
            style={styles.iconCamBtn}
          >
            <Ionicons name="scan-outline" size={14} color="#38BDF8" />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F17',
    position: 'relative',
  },
  gestureHint: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(11, 18, 32, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.28)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 18,
  },
  gestureHintText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
  },
  cameraDock: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    zIndex: 25,
  },
  dockGroup: {
    flexDirection: 'row',
    backgroundColor: 'rgba(11, 18, 32, 0.9)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.22)',
    padding: 3,
    gap: 2,
  },
  camBtn: {
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconCamBtn: {
    width: 34,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camBtnActive: {
    backgroundColor: '#38BDF8',
  },
  camBtnText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  camBtnTextActive: {
    color: '#06131F',
  },
});
