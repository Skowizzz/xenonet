import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, Stats } from '@react-three/drei';
import VoxelRenderer from './VoxelRenderer';

const Scene3D = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{
          position: [15, 10, 15],
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
      >
        {/* Éclairage amélioré */}
        <ambientLight intensity={0.8} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={50}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          color="#ffffff"
        />
        <directionalLight
          position={[-10, 15, -10]}
          intensity={0.8}
          color="#ffd4a3"
        />
        <pointLight position={[0, 10, 0]} intensity={0.5} color="#ffffff" />
        <hemisphereLight
          color="#ffffff"
          groundColor="#8899aa"
          intensity={0.6}
        />

        {/* Environnement et brouillard */}
        <Environment preset="apartment" background />
        <fog attach="fog" args={['#e0f2fe', 10, 100]} />

        {/* Grille au sol plus claire */}
        <Grid
          position={[0, 0, 0]}
          args={[100, 100]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#64748b"
          sectionSize={10}
          sectionThickness={1}
          sectionColor="#94a3b8"
          fadeDistance={50}
          fadeStrength={1}
          infiniteGrid
          receiveShadow
        />

        {/* Plan au sol pour les ombres */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <shadowMaterial opacity={0.3} />
        </mesh>

        {/* Voxels */}
        <Suspense fallback={null}>
          <VoxelRenderer />
        </Suspense>

        {/* Contrôles */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={50}
          maxPolarAngle={Math.PI / 2 - 0.1}
          target={[0, 2, 0]}
        />

        {/* Stats de performance (en développement) */}
        {process.env.NODE_ENV === 'development' && <Stats />}
      </Canvas>
    </div>
  );
};

export default Scene3D;