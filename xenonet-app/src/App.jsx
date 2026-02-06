import React, { Suspense } from 'react';
import Scene3D from './components/Scene3D';
import ControlsFR from './components/ControlsFR';
import FitnessHistory from './components/FitnessHistory';
import useXenonetEngine from './hooks/useXenonetEngine';

function App() {
  // Initialiser le moteur WASM
  useXenonetEngine();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-200 via-blue-100 to-purple-100">
      {/* Scène 3D */}
      <div className="absolute inset-0">
        <Suspense fallback={
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-pulse text-4xl mb-4">🧬</div>
              <p className="text-xl text-gray-400">Loading Xenonet...</p>
            </div>
          </div>
        }>
          <Scene3D />
        </Suspense>
      </div>

      {/* Interface utilisateur */}
      <ControlsFR />

      {/* Historique de fitness en bas à droite */}
      <FitnessHistory />

      {/* Overlay gradient pour l'effet visuel */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white/10 to-transparent" />
      </div>
    </div>
  );
}

export default App;