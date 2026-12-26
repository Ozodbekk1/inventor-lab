import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface CameraOrbitState {
  theta: number; // Horizontal azimuth angle (radians)
  phi: number; // Polar elevation angle from Y-axis (radians)
  radius: number; // Distance from target
  targetX: number;
  targetZ: number;
}

export const MIN_CAMERA_RADIUS = 2.8;
export const MAX_CAMERA_RADIUS = 32.0;
export const MIN_CAMERA_PHI = 0.08;
export const MAX_CAMERA_PHI = 1.46;
export const MAX_PAN_EXTENT = 11.0;

export const DEFAULT_CAMERA_STATE: CameraOrbitState = {
  theta: 0.42,
  phi: 0.82,
  radius: 12.8,
  targetX: 0,
  targetZ: -0.35,
};

export const TOP_CAMERA_STATE: CameraOrbitState = {
  theta: 0,
  phi: 0.12,
  radius: 14.0,
  targetX: 0,
  targetZ: -0.2,
};

export function clampCameraState(cam: CameraOrbitState): void {
  cam.phi = Math.max(MIN_CAMERA_PHI, Math.min(MAX_CAMERA_PHI, cam.phi));
  cam.radius = Math.max(MIN_CAMERA_RADIUS, Math.min(MAX_CAMERA_RADIUS, cam.radius));
  cam.targetX = Math.max(-MAX_PAN_EXTENT, Math.min(MAX_PAN_EXTENT, cam.targetX));
  cam.targetZ = Math.max(-MAX_PAN_EXTENT, Math.min(MAX_PAN_EXTENT, cam.targetZ));
}

interface CameraRigProps {
  cameraStateRef: React.MutableRefObject<CameraOrbitState>;
}

/**
 * Smoothly damped spherical orbit/pan/zoom camera rig driven by multi-touch and mouse gestures.
 * Works identically on Android, iOS, and Web without relying on DOM OrbitControls.
 */
export const CameraRig: React.FC<CameraRigProps> = ({ cameraStateRef }) => {
  const { camera } = useThree();
  const currentRef = useRef<CameraOrbitState>({ ...cameraStateRef.current });
  const lookAtVec = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const goal = cameraStateRef.current;
    const cur = currentRef.current;
    const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * 15);

    cur.theta += (goal.theta - cur.theta) * alpha;
    cur.phi += (goal.phi - cur.phi) * alpha;
    cur.radius += (goal.radius - cur.radius) * alpha;
    cur.targetX += (goal.targetX - cur.targetX) * alpha;
    cur.targetZ += (goal.targetZ - cur.targetZ) * alpha;

    const sinPhi = Math.sin(cur.phi);
    const x = cur.targetX + cur.radius * sinPhi * Math.sin(cur.theta);
    const y = Math.max(0.85, cur.radius * Math.cos(cur.phi));
    const z = cur.targetZ + cur.radius * sinPhi * Math.cos(cur.theta);

    camera.position.set(x, y, z);
    lookAtVec.current.set(cur.targetX, 0.25, cur.targetZ);
    camera.lookAt(lookAtVec.current);
  });

  return null;
};
