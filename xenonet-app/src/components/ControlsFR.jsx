import React, { useEffect, useState } from 'react';
import useSimulationStore from '../store/useSimulationStore';

const ControlsFR = () => {
  const {
    isRunning,
    isEvolving,
    autoEvolve,
    speed,
    populationSize,
    evaluationDuration,
    evaluationTimeRemaining,
    viewMode,
    generation,
    bestFitness,
    currentFitness,
    voxelCount,
    fitnessHistory,
    toggleRunning,
    toggleAutoEvolve,
    setSpeed,
    setPopulationSize,
    setEvaluationDuration,
    setViewMode,
    randomize,
    reset,
    resetGeneration,
    evolve,
    loadBest,
    saveToLocalStorage,
    loadFromLocalStorage
  } = useSimulationStore();

  const [savedGenomeExists, setSavedGenomeExists] = useState(false);

  useEffect(() => {
    setSavedGenomeExists(!!localStorage.getItem('xenonet_best_genome'));
  }, [generation]);

  useEffect(() => {
    if (autoEvolve && !isEvolving) {
      const timer = setTimeout(() => {
        evolve();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [autoEvolve, isEvolving, generation]);

  return (
    <>
      {/* Panneau principal gauche */}
      <div className="absolute top-4 left-4 bottom-4 pointer-events-auto max-h-[calc(100vh-2rem)]">
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-gray-700/50 w-96 h-full overflow-y-auto custom-scrollbar">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Xenonet
            </h1>
            <div className="text-xs px-3 py-1 bg-gray-700/50 rounded-full text-gray-400">
              Génération {generation}
            </div>
          </div>

          {/* Section Simulation */}
          <div className="mb-6">
            <h2 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Simulation</h2>

            {/* Boutons principaux */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <button
                onClick={toggleRunning}
                className={`px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105 ${
                  isRunning
                    ? 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30'
                    : 'bg-green-500/20 border border-green-500/50 text-green-400 hover:bg-green-500/30'
                }`}
              >
                {isRunning ? '⏸ Pause' : '▶ Jouer'}
              </button>

              <button
                onClick={reset}
                disabled={isRunning}
                className="px-4 py-3 bg-gray-700/30 hover:bg-gray-700/50 border border-gray-600/50 rounded-xl text-gray-300 font-medium transition-all disabled:opacity-50 transform hover:scale-105"
                title="Remettre à la position initiale"
              >
                ↺ Réinit.
              </button>

              <button
                onClick={randomize}
                disabled={isRunning}
                className="px-4 py-3 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 rounded-xl text-blue-400 font-medium transition-all disabled:opacity-50 transform hover:scale-105"
              >
                🎲 Aléa.
              </button>
            </div>

            {/* Vitesse de simulation */}
            <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-400">Vitesse de simulation</label>
                <span className="text-sm font-mono text-blue-400 bg-gray-900/50 px-2 py-1 rounded">
                  {speed < 1 ? speed.toFixed(1) : Math.round(speed)}×
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="50"
                step={speed < 10 ? 0.1 : speed < 20 ? 1 : 2}
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-700/50 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-500
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer
                         [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:bg-blue-400"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Lent</span>
                <span>Normal</span>
                <span>Rapide</span>
                <span>Ultra</span>
              </div>
            </div>
          </div>

          {/* Section Évolution */}
          <div className="mb-6">
            <h2 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Évolution Génétique</h2>

            {/* Mode de vue */}
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-3 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-purple-300">Mode d'affichage</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('best')}
                    className={`px-3 py-1 text-xs rounded-lg transition-all ${
                      viewMode === 'best'
                        ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                        : 'bg-gray-700/30 text-gray-400 border border-gray-600/30'
                    }`}
                  >
                    Meilleur seul
                  </button>
                  <button
                    onClick={() => setViewMode('all')}
                    className={`px-3 py-1 text-xs rounded-lg transition-all ${
                      viewMode === 'all'
                        ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                        : 'bg-gray-700/30 text-gray-400 border border-gray-600/30'
                    }`}
                  >
                    Voir tous
                  </button>
                </div>
              </div>
            </div>

            {/* Taille de population */}
            <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30 mb-3">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-400">Taille de population</label>
                <span className="text-sm font-mono text-purple-400 bg-gray-900/50 px-2 py-1 rounded">
                  {populationSize} Xenobots
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={populationSize}
                onChange={(e) => setPopulationSize(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-700/50 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-purple-500
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer
                         [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:bg-purple-400"
                disabled={isEvolving}
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>5</span>
                <span>25</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>

            {/* Durée d'évaluation */}
            <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30 mb-3">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-400">Durée d'évaluation</label>
                <span className="text-sm font-mono text-cyan-400 bg-gray-900/50 px-2 py-1 rounded">
                  {evaluationDuration} secondes
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={evaluationDuration}
                onChange={(e) => setEvaluationDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-700/50 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer
                         [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:bg-cyan-400"
                disabled={isEvolving}
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>5s</span>
                <span>30s</span>
                <span>60s</span>
                <span>120s</span>
              </div>
            </div>

            {/* Boutons évolution */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                onClick={evolve}
                disabled={isEvolving || isRunning}
                className={`px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105 ${
                  isEvolving
                    ? 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 animate-pulse'
                    : 'bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 text-purple-400'
                } disabled:opacity-50`}
              >
                {isEvolving ? '⏳ Évaluation...' : '🧬 Évoluer'}
              </button>

              <button
                onClick={toggleAutoEvolve}
                className={`px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105 ${
                  autoEvolve
                    ? 'bg-green-500/20 border border-green-500/50 text-green-400'
                    : 'bg-gray-700/30 border border-gray-600/50 text-gray-400'
                }`}
              >
                {autoEvolve ? '🔄 Auto ON' : '🔄 Auto OFF'}
              </button>
            </div>

            <button
              onClick={resetGeneration}
              className="w-full px-4 py-2 bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/30 rounded-xl text-gray-400 text-sm transition-all"
            >
              Réinitialiser génération → 0
            </button>
          </div>

          {/* Section Statistiques */}
          <div>
            <h2 className="text-xs uppercase tracking-wider text-gray-500 mb-3">Statistiques</h2>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-800/30 rounded-xl p-3 border border-gray-700/30">
                <div className="text-xs text-gray-500 mb-1">Fitness actuelle</div>
                <div className="text-lg font-mono text-blue-400">{currentFitness.toFixed(2)}</div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-3 border border-gray-700/30">
                <div className="text-xs text-gray-500 mb-1">Meilleure fitness</div>
                <div className="text-lg font-mono text-green-400">{bestFitness.toFixed(2)}</div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-3 border border-gray-700/30">
                <div className="text-xs text-gray-500 mb-1">Nb. de voxels</div>
                <div className="text-lg font-mono text-gray-300">{voxelCount}</div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-3 border border-gray-700/30">
                <div className="text-xs text-gray-500 mb-1">Génération</div>
                <div className="text-lg font-mono text-purple-400">{generation}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panneau d'information droite */}
      <div className="absolute top-4 right-4 pointer-events-auto max-h-[calc(100vh-2rem)]">
        <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-gray-700/50 w-80">
          <h3 className="text-sm font-semibold text-purple-400 mb-3">Types de cellules</h3>

          <div className="space-y-2">
            <div className="flex items-center gap-3 bg-cyan-500/20 rounded-lg p-2 border border-cyan-400/50">
              <div className="w-4 h-4 rounded shadow-lg shadow-cyan-400/80" style={{ backgroundColor: '#00ffff' }}></div>
              <div className="flex-1">
                <div className="text-xs font-medium text-cyan-300">Cellules épidermiques</div>
                <div className="text-xs text-gray-400">Cils vibratiles pour la locomotion</div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-red-500/20 rounded-lg p-2 border border-red-400/50">
              <div className="w-4 h-4 rounded shadow-lg shadow-red-400/80" style={{ backgroundColor: '#ff0040' }}></div>
              <div className="flex-1">
                <div className="text-xs font-medium text-red-300">Muscles cardiaques A</div>
                <div className="text-xs text-gray-400">Contraction rythmique phase 0</div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-green-500/20 rounded-lg p-2 border border-green-400/50">
              <div className="w-4 h-4 rounded shadow-lg shadow-green-400/80" style={{ backgroundColor: '#00ff00' }}></div>
              <div className="flex-1">
                <div className="text-xs font-medium text-green-300">Muscles cardiaques B</div>
                <div className="text-xs text-gray-400">Contraction rythmique phase π</div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700/30">
            <div className="text-xs text-gray-500 mb-1">Principe d'évolution</div>
            <div className="text-xs text-gray-400">
              Les Xenobots sont évalués pendant {evaluationDuration} secondes. Le meilleur (distance parcourue maximale)
              est sélectionné et muté pour créer la génération suivante.
            </div>
          </div>
        </div>
      </div>

      {/* Graphique de fitness en bas */}
      {fitnessHistory.length > 1 && (
        <div className="absolute bottom-4 left-4 pointer-events-auto">
          <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-xl rounded-xl p-4 shadow-2xl border border-gray-700/50">
            <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-2">Historique fitness</h3>
            <div className="w-64 h-20 flex items-end space-x-1">
              {fitnessHistory.slice(-30).map((fitness, i) => {
                const height = (fitness / Math.max(...fitnessHistory)) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                    style={{ height: `${height}%` }}
                    title={`Gen ${generation - 30 + i}: ${fitness.toFixed(2)}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Indicateur d'évolution centré */}
      {isEvolving && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="bg-gradient-to-br from-gray-900/98 to-gray-800/98 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-purple-500/50 min-w-[400px]">
            <div className="text-center">
              <div className="text-5xl mb-4 animate-bounce">🧬</div>
              <h2 className="text-2xl font-bold text-purple-400 mb-2">
                Évolution en cours
              </h2>
              <p className="text-lg text-gray-300 mb-1">
                Génération {generation + 1}
              </p>
              <p className="text-sm text-gray-400 mb-4">
                Évaluation de {populationSize} Xenobots
              </p>
              <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                     style={{
                       width: `${((evaluationDuration - evaluationTimeRemaining) / evaluationDuration) * 100}%`,
                       transition: 'width 0.5s linear'
                     }} />
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Test de locomotion sur {evaluationDuration} secondes...
                {evaluationTimeRemaining > 0 && ` (${Math.ceil(evaluationTimeRemaining)}s restantes)`}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ControlsFR;