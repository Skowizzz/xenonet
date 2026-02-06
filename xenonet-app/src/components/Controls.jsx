import React, { useEffect, useState } from 'react';
import useSimulationStore from '../store/useSimulationStore';

const Controls = () => {
  const {
    isRunning,
    isEvolving,
    autoEvolve,
    speed,
    populationSize,
    generation,
    bestFitness,
    currentFitness,
    voxelCount,
    fitnessHistory,
    toggleRunning,
    toggleAutoEvolve,
    setSpeed,
    setPopulationSize,
    randomize,
    reset,
    resetGeneration,
    evolve,
    loadBest,
    saveToLocalStorage,
    loadFromLocalStorage
  } = useSimulationStore();

  const [showStats, setShowStats] = useState(true);
  const [savedGenomeExists, setSavedGenomeExists] = useState(false);
  const [evaluationTimeRemaining, setEvaluationTimeRemaining] = useState(0);

  useEffect(() => {
    // Vérifier si un génome sauvegardé existe
    setSavedGenomeExists(!!localStorage.getItem('xenonet_best_genome'));
  }, [generation]);

  // Auto-évolution
  useEffect(() => {
    if (autoEvolve && !isEvolving) {
      const timer = setTimeout(() => {
        evolve();
      }, 2000); // Attendre 2 secondes entre chaque génération
      return () => clearTimeout(timer);
    }
  }, [autoEvolve, isEvolving, generation]);

  return (
    <div className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none">
      {/* Panneau de contrôle principal */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <div className="panel w-80">
          <h2 className="text-xl font-bold mb-4 text-xeno-blue">Xenonet Control Panel</h2>

          {/* Boutons principaux */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <button
              onClick={randomize}
              disabled={isRunning}
              className="btn-secondary disabled:opacity-50"
            >
              🎲 Random
            </button>
            <button
              onClick={reset}
              disabled={isRunning}
              className="btn-secondary disabled:opacity-50"
              title="Reset to initial positions"
            >
              🔄 Reset
            </button>
            <button
              onClick={toggleRunning}
              className={isRunning ? "btn-primary bg-red-600 hover:bg-red-700" : "btn-primary"}
            >
              {isRunning ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>

          {/* Évolution */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Evolution ({populationSize} Xenobots, 4 sec evaluation)</h3>

            {/* Population Size Slider */}
            <div className="mb-3">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs text-gray-400">Population Size</label>
                <span className="text-xs text-gray-300 font-mono">{populationSize}</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={populationSize}
                onChange={(e) => setPopulationSize(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                disabled={isEvolving}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>5</span>
                <span>25</span>
                <span>50</span>
                <span>75</span>
                <span>100</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                onClick={evolve}
                disabled={isEvolving || isRunning}
                className="btn-primary disabled:opacity-50"
                title={`Create ${populationSize} Xenobots, evaluate for 4 seconds, select best and mutate`}
              >
                {isEvolving ? "Evaluating..." : "🧬 Evolve"}
              </button>
              <button
                onClick={toggleAutoEvolve}
                className={autoEvolve ? "btn-primary bg-green-600 hover:bg-green-700" : "btn-secondary"}
              >
                {autoEvolve ? "🔄 Auto ON" : "🔄 Auto OFF"}
              </button>
            </div>
            <button
              onClick={resetGeneration}
              className="btn-secondary w-full text-sm"
              title="Reset generation counter to 0"
            >
              🔄 Reset Generation to 0
            </button>
          </div>

          {/* Slider de vitesse */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-semibold text-gray-400">Simulation Speed</label>
              <span className="text-sm text-gray-300 font-mono">{speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="50"
              step={speed < 10 ? 0.1 : speed < 20 ? 1 : 2}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0.1x</span>
              <span>10x</span>
              <span>25x</span>
              <span>50x</span>
            </div>
          </div>

          {/* Sauvegarde/Chargement */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Storage</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={loadBest}
                disabled={!bestFitness}
                className="btn-secondary text-sm disabled:opacity-50"
              >
                📥 Load Best
              </button>
              <button
                onClick={() => {
                  if (loadFromLocalStorage()) {
                    setSavedGenomeExists(true);
                  }
                }}
                disabled={!savedGenomeExists}
                className="btn-secondary text-sm disabled:opacity-50"
              >
                💾 Load Saved
              </button>
            </div>
          </div>

          {/* Statistiques */}
          <div className="space-y-2">
            <div className="stat-card">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Generation</span>
                <span className="text-sm font-mono">{generation}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Best Fitness</span>
                <span className="text-sm font-mono text-green-400">{bestFitness.toFixed(3)}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Current Fitness</span>
                <span className="text-sm font-mono text-blue-400">{currentFitness.toFixed(3)}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Voxel Count</span>
                <span className="text-sm font-mono">{voxelCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mini graphique de fitness */}
      {fitnessHistory.length > 1 && (
        <div className="absolute bottom-4 left-4 pointer-events-auto">
          <div className="panel p-2">
            <h3 className="text-xs font-semibold text-gray-400 mb-1">Fitness History</h3>
            <div className="w-64 h-16 flex items-end space-x-1">
              {fitnessHistory.slice(-30).map((fitness, i) => {
                const height = (fitness / Math.max(...fitnessHistory)) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-xeno-blue to-xeno-purple rounded-t"
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Info panneau */}
      <div className="absolute top-4 right-4 pointer-events-auto">
        <div className="panel max-w-xs">
          <h3 className="text-sm font-bold mb-2 text-xeno-purple">Xenobot Biology</h3>
          <p className="text-xs text-gray-400 mb-2">
            Based on real Xenobots from Tufts University research
          </p>
          <div className="text-xs space-y-1 text-gray-500">
            <p>• 🔵 <b>Skin cells</b>: Covered with beating cilia for locomotion</p>
            <p>• 🟠 <b>Cardiac A</b>: Heart muscle cells (rhythmic contraction)</p>
            <p>• 🟢 <b>Cardiac B</b>: Heart muscle cells (phase shifted)</p>
          </div>
          <div className="mt-2 text-xs text-gray-600">
            <p><b>Physics</b>: Cell adhesion, cilia beating, cardiac pulsation</p>
            <p><b>Fitness</b>: Distance traveled (like real Xenobots)</p>
          </div>
        </div>
      </div>

      {/* Indicateur d'évolution */}
      {isEvolving && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
          <div className="panel text-center min-w-[300px]">
            <div className="animate-pulse">
              <div className="text-3xl mb-2">🧬</div>
              <p className="text-lg font-semibold mb-2">Evaluating {populationSize} Xenobots</p>
              <p className="text-xl font-bold text-xeno-blue mb-2">Generation {generation + 1}</p>
              <div className="text-sm text-gray-400 mb-3">
                <p>Testing locomotion capabilities...</p>
                <p className="mt-1">Selection in progress...</p>
              </div>
              <div className="mt-2 w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-xeno-blue to-xeno-purple transition-all duration-1000"
                  style={{width: '75%'}}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">4 second evaluation period</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Controls;