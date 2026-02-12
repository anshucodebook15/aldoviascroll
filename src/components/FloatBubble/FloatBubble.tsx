import * as THREE from "three";
import { useRef } from "react";
import { MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";

type Props = {
  radius?: number;
  scale: number;
  isBurst?: boolean; // Added for the burst effect
};

const FloatBubble = ({ radius = 2.0, scale = 0, isBurst = false }: Props) => {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (meshRef.current) {
      // If burst is active, target scale is 0. Otherwise, it's the normal scale.
      const targetScale = isBurst ? 0 : scale;
      
      // Smoothly animate to the new scale (creates the pop effect)
      meshRef.current.scale.setScalar(
        THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.15)
      );
      
      // Hide completely when tiny to save performance
      meshRef.current.visible = meshRef.current.scale.x > 0.01;
    }
  });

  return (
    <mesh ref={meshRef}> 
      <sphereGeometry args={[radius, 64, 64]} />
      <MeshTransmissionMaterial
        transmission={1}
        thickness={0.5}
        ior={1.2}
        roughness={0}
        chromaticAberration={0.04}
        anisotropy={0.1}
        clearcoat={1}
        attenuationDistance={10}
        attenuationColor="#ffffff"
        transparent
        depthWrite={false}
      />
    </mesh>
  );
};

export default FloatBubble;