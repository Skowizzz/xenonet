import { useEffect, useRef } from 'react';
import useSimulationStore from '../store/useSimulationStore';

const useXenonetEngine = () => {
  const engineRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastTimeRef = useRef(0);

  const {
    setEngine,
    tick,
    updateStats,
    autoEvolve,
    isEvolving,
    evolve,
    populationSize,
    evaluationDuration
  } = useSimulationStore();

  useEffect(() => {
    let mounted = true;

    const initWasm = async () => {
      try {
        console.log('Initializing WASM module...');

        // Importer le module WASM complet avec physique biologique
        const wasm = await import('../wasm/xenonet_engine_complete.js');
        await wasm.default();

        if (!mounted) return;

        // Créer une instance du moteur
        const engine = new wasm.XenonetEngine();

        // Initialiser avec les valeurs du store
        engine.populationSize = populationSize;
        engine.evaluationDuration = evaluationDuration;

        engineRef.current = engine;
        setEngine(engine);

        console.log('WASM engine initialized successfully');

        // Créer un xenobot initial
        engine.randomize();
        const positions = engine.get_positions();
        useSimulationStore.setState({
          voxelPositions: positions,
          voxelCount: positions.length / 4,
          generation: 0,
          bestFitness: 0,
          currentFitness: 0
        });

        // Essayer de charger un génome sauvegardé
        const saved = localStorage.getItem('xenonet_best_genome');
        if (saved) {
          try {
            const data = JSON.parse(saved);
            engine.load_genome(data.genome);
            console.log('Loaded saved genome with fitness:', data.fitness);
          } catch (e) {
            console.log('No saved genome found, using random');
          }
        }
      } catch (error) {
        console.error('Failed to initialize WASM:', error);
        console.error('Make sure to run: npm run build:wasm');
      }
    };

    initWasm();

    return () => {
      mounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [setEngine]);

  // Boucle de simulation
  useEffect(() => {
    const animate = (currentTime) => {
      if (!lastTimeRef.current) lastTimeRef.current = currentTime;
      const deltaTime = Math.min((currentTime - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = currentTime;

      // Mettre à jour la simulation
      tick(deltaTime);

      // Mettre à jour les stats
      if (engineRef.current) {
        const engine = engineRef.current;
        updateStats({
          generation: engine.get_generation(),
          bestFitness: engine.get_best_fitness(),
          voxelCount: engine.get_voxel_count()
        });
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [tick, updateStats]);

  return engineRef.current;
};

export default useXenonetEngine;