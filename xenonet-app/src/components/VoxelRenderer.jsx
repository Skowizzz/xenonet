import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useSimulationStore from '../store/useSimulationStore';

const VoxelRenderer = () => {
  const meshRef = useRef();
  const voxelPositions = useSimulationStore((state) => state.voxelPositions);

  // Créer les matrices pour chaque voxel
  const { matrices, colors, count } = useMemo(() => {
    const voxelCount = Math.floor(voxelPositions.length / 4);
    const matrices = [];
    const colors = [];

    const tempMatrix = new THREE.Matrix4();
    const tempColor = new THREE.Color();

    for (let i = 0; i < voxelCount; i++) {
      const baseIndex = i * 4;
      const x = voxelPositions[baseIndex];
      const y = voxelPositions[baseIndex + 1];
      const z = voxelPositions[baseIndex + 2];
      const tissueType = voxelPositions[baseIndex + 3];

      // Créer la matrice de transformation
      tempMatrix.setPosition(x, y, z);
      matrices.push(tempMatrix.clone());

      // Définir la couleur selon le type de tissu (couleurs TRÈS VIVES et DISTINCTES)
      switch (tissueType) {
        case 0: // Cellules épidermiques - BLEU CYAN ÉLECTRIQUE
          tempColor.setHex(0x00ffff); // Cyan très vif
          break;
        case 1: // Muscle cardiaque A - ROUGE VIF
          tempColor.setHex(0xff0040); // Rouge éclatant
          break;
        case 2: // Muscle cardiaque B - VERT LIME FLUO
          tempColor.setHex(0x00ff00); // Vert lime très vif
          break;
        default: // Empty - Gris foncé
          tempColor.setHex(0x2a2a2a);
      }
      colors.push(tempColor.r, tempColor.g, tempColor.b);
    }

    return { matrices, colors, count: voxelCount };
  }, [voxelPositions]);

  // Mettre à jour les instances
  useFrame(() => {
    if (meshRef.current && count > 0) {
      const mesh = meshRef.current;

      // Mettre à jour les matrices
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;

      // Mettre à jour les couleurs
      if (mesh.instanceColor) {
        for (let i = 0; i < count; i++) {
          const baseIndex = i * 3;
          mesh.instanceColor.array[baseIndex] = colors[baseIndex];
          mesh.instanceColor.array[baseIndex + 1] = colors[baseIndex + 1];
          mesh.instanceColor.array[baseIndex + 2] = colors[baseIndex + 2];
        }
        mesh.instanceColor.needsUpdate = true;
      }
    }
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.9, 0.9]}>
        <instancedBufferAttribute attach="attributes-color" args={[new Float32Array(count * 3), 3]} />
      </boxGeometry>
      <meshPhongMaterial
        vertexColors
        shininess={100}
        specular={0xffffff}
        emissive={0x000000}
        emissiveIntensity={0}
      />
    </instancedMesh>
  );
};

export default VoxelRenderer;