import React, { useMemo } from 'react';
import useSimulationStore from '../store/useSimulationStore';

const FitnessHistory = () => {
  const fitnessHistory = useSimulationStore((state) => state.fitnessHistory);
  const bestFitness = useSimulationStore((state) => state.bestFitness);
  const generation = useSimulationStore((state) => state.generation);

  // Préparer les données pour le graphique
  const { points, maxFitness, minFitness } = useMemo(() => {
    if (fitnessHistory.length === 0) {
      return { points: '', maxFitness: 1, minFitness: 0 };
    }

    const max = Math.max(...fitnessHistory, 1);
    const min = Math.min(...fitnessHistory, 0);
    const range = max - min || 1;

    // Créer les points pour le SVG polyline
    const width = 280;
    const height = 120;
    const padding = 10;

    const pointsArray = fitnessHistory.map((fitness, index) => {
      const x = padding + (index / (fitnessHistory.length - 1 || 1)) * (width - 2 * padding);
      const y = height - padding - ((fitness - min) / range) * (height - 2 * padding);
      return `${x},${y}`;
    });

    return {
      points: pointsArray.join(' '),
      maxFitness: max,
      minFitness: min
    };
  }, [fitnessHistory]);

  // Créer les lignes de grille
  const gridLines = useMemo(() => {
    const lines = [];
    const numLines = 4;

    for (let i = 0; i <= numLines; i++) {
      const y = 10 + (i * 100 / numLines);
      lines.push(
        <line
          key={`grid-${i}`}
          x1="10"
          x2="270"
          y1={y}
          y2={y}
          stroke="rgba(255, 255, 255, 0.05)"
          strokeDasharray="2,4"
        />
      );
    }
    return lines;
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900/90 backdrop-blur-sm rounded-xl p-4 shadow-2xl border border-gray-800 w-80">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-300 mb-1">Historique de Fitness</h3>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Génération: {generation}</span>
          <span>Meilleur: {bestFitness.toFixed(3)}</span>
        </div>
      </div>

      <div className="relative">
        <svg
          width="280"
          height="120"
          className="w-full"
          style={{ background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px' }}
        >
          {/* Grille de fond */}
          {gridLines}

          {/* Ligne de zéro */}
          <line
            x1="10"
            x2="270"
            y1="110"
            y2="110"
            stroke="rgba(255, 255, 255, 0.1)"
          />

          {/* Courbe de fitness */}
          {points && (
            <>
              {/* Zone sous la courbe */}
              <polyline
                points={`10,110 ${points} 270,110`}
                fill="url(#gradient)"
                opacity="0.3"
              />

              {/* Ligne de la courbe */}
              <polyline
                points={points}
                fill="none"
                stroke="#00ffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
              />

              {/* Points sur la courbe */}
              {fitnessHistory.length > 0 && fitnessHistory.length <= 50 &&
                points.split(' ').map((point, index) => {
                  const [x, y] = point.split(',');
                  return (
                    <circle
                      key={`point-${index}`}
                      cx={x}
                      cy={y}
                      r="2"
                      fill="#00ffff"
                      opacity="0.8"
                    />
                  );
                })
              }
            </>
          )}

          {/* Définitions pour les effets */}
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00ffff" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#00ffff" stopOpacity="0" />
            </linearGradient>

            <filter id="glow">
              <feMorphology operator="dilate" radius="1" />
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* Labels Y-axis */}
        <div className="absolute left-0 top-0 flex flex-col justify-between h-full text-xs text-gray-500 pointer-events-none">
          <span className="ml-1">{maxFitness.toFixed(1)}</span>
          <span className="ml-1">{minFitness.toFixed(1)}</span>
        </div>

        {/* Message si pas de données */}
        {fitnessHistory.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
            En attente d'évolution...
          </div>
        )}
      </div>

      {/* Statistiques supplémentaires */}
      {fitnessHistory.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-3 gap-2 text-xs">
          <div className="text-center">
            <div className="text-gray-500">Min</div>
            <div className="text-gray-300 font-semibold">{minFitness.toFixed(3)}</div>
          </div>
          <div className="text-center">
            <div className="text-gray-500">Moyenne</div>
            <div className="text-gray-300 font-semibold">
              {(fitnessHistory.reduce((a, b) => a + b, 0) / fitnessHistory.length).toFixed(3)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-gray-500">Max</div>
            <div className="text-gray-300 font-semibold">{maxFitness.toFixed(3)}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FitnessHistory;