import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  GestureResponderEvent,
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

interface PinchSnapshot {
  distance: number;
  midX: number;
  midY: number;
}

function getTouchPairMetrics(
  t0: { pageX: number; pageY: number },
  t1: { pageX: number; pageY: number },
): PinchSnapshot {
  const dx = t1.pageX - t0.pageX;
  const dy = t1.pageY - t0.pageY;
  return {
    distance: Math.max(12, Math.hypot(dx, dy)),
    midX: (t0.pageX + t1.pageX) / 2,
    midY: (t0.pageY + t1.pageY) / 2,
  };
}

export const LabViewport: React.FC = () => {
  const cameraStateRef = useRef<CameraOrbitState>({ ...DEFAULT_CAMERA_STATE });
  const isMultiTouchRef = useRef<boolean>(false);
  const pinchRef = useRef<PinchSnapshot | null>(null);
  const containerRef = useRef<React.ComponentRef<typeof View> | null>(null);

  const [gestureMode, setGestureMode] = useState<CameraGestureMode>('orbit');
  const [viewPreset, setViewPreset] = useState<'3d' | 'top'>('3d');
  const [showGestureHint, setShowGestureHint] = useState(true);

  const zoomBy = useCallback((deltaRadius: number) => {
    const cam = cameraStateRef.current;
    cam.radius += deltaRadius;
    clampCameraState(cam);
  }, []);

  const applyPinchStep = useCallback((next: PinchSnapshot) => {
    const prev = pinchRef.current;
    pinchRef.current = next;
    if (!prev) return;

    const cam = cameraStateRef.current;
    // 2-finger pinch-to-zoom: spreading fingers zooms in (smaller radius), squeezing zooms out
    const scaleRatio = prev.distance / next.distance;
    cam.radius *= scaleRatio;

    // Simultaneous 2-finger pan across the workbench plane
    const dx = next.midX - prev.midX;
    const dy = next.midY - prev.midY;
    const panScale = cam.radius * 0.0019;
    const cosT = Math.cos(cam.theta);
    const sinT = Math.sin(cam.theta);
    cam.targetX -= (dx * cosT + dy * sinT) * panScale;
    cam.targetZ -= (-dx * sinT + dy * cosT) * panScale;

    clampCameraState(cam);
  }, []);

  // Native React Native multi-touch handlers (iOS & Android 2-finger pinch zoom + 2-finger pan)
  const handleTouchStart = useCallback((e: GestureResponderEvent) => {
    const touches = e.nativeEvent.touches;
    if (touches && touches.length >= 2) {
      isMultiTouchRef.current = true;
      pinchRef.current = getTouchPairMetrics(touches[0]!, touches[1]!);
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: GestureResponderEvent) => {
      const touches = e.nativeEvent.touches;
      if (touches && touches.length >= 2) {
        isMultiTouchRef.current = true;
        const metrics = getTouchPairMetrics(touches[0]!, touches[1]!);
        applyPinchStep(metrics);
      }
    },
    [applyPinchStep],
  );

  const handleTouchEnd = useCallback((e: GestureResponderEvent) => {
    const touches = e.nativeEvent.touches;
    if (!touches || touches.length < 2) {
      pinchRef.current = null;
      // Short cooldown prevents stray 1-finger jump right after lifting one of two fingers
      setTimeout(() => {
        isMultiTouchRef.current = false;
      }, 60);
    }
  }, []);

  // Web DOM touch & trackpad pinch-zoom listeners (non-passive so browser page-zoom never hijacks canvas)
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = containerRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const onWebTouchStart = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        ev.preventDefault();
        isMultiTouchRef.current = true;
        pinchRef.current = getTouchPairMetrics(ev.touches[0]!, ev.touches[1]!);
      }
    };

    const onWebTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        ev.preventDefault();
        isMultiTouchRef.current = true;
        applyPinchStep(getTouchPairMetrics(ev.touches[0]!, ev.touches[1]!));
      }
    };

    const onWebTouchEnd = (ev: TouchEvent) => {
      if (ev.touches.length < 2) {
        pinchRef.current = null;
        setTimeout(() => {
          isMultiTouchRef.current = false;
        }, 60);
      }
    };

    const onWebWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      // Supports both standard mouse scroll wheel and trackpad 2-finger pinch (ctrlKey)
      const sensitivity = ev.ctrlKey ? 0.045 : 0.012;
      zoomBy(ev.deltaY * sensitivity);
    };

    const onContextMenu = (ev: MouseEvent) => ev.preventDefault();

    node.addEventListener('touchstart', onWebTouchStart, { passive: false });
    node.addEventListener('touchmove', onWebTouchMove, { passive: false });
    node.addEventListener('touchend', onWebTouchEnd, { passive: true });
    node.addEventListener('touchcancel', onWebTouchEnd, { passive: true });
    node.addEventListener('wheel', onWebWheel, { passive: false });
    node.addEventListener('contextmenu', onContextMenu);

    return () => {
      node.removeEventListener('touchstart', onWebTouchStart);
      node.removeEventListener('touchmove', onWebTouchMove);
      node.removeEventListener('touchend', onWebTouchEnd);
      node.removeEventListener('touchcancel', onWebTouchEnd);
      node.removeEventListener('wheel', onWebWheel);
      node.removeEventListener('contextmenu', onContextMenu);
    };
  }, [applyPinchStep, zoomBy]);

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
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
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
            1-Finger Orbit · 2-Finger Pinch Zoom & Pan · Double-Tap Part for Info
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
    backgroundColor: '#080D18',
    position: 'relative',
  },
  gestureHint: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(11, 18, 32, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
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
    backgroundColor: '#06B6D4',
  },
  camBtnText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  camBtnTextActive: {
    color: '#080D18',
  },
});
