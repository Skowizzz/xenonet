import { create } from 'zustand';

const useSimulationStore = create((set, get) => ({
  // État de la simulation
  engine: null,
  isRunning: false,
  isEvolving: false,
  autoEvolve: false,
  speed: 1,
  populationSize: 10,
  evaluationDuration: 4, // Durée d'évaluation en secondes
  viewMode: 'best', // 'best' ou 'all'
  generation: 0,
  bestFitness: 0,
  currentFitness: 0,
  voxelCount: 0,
  evaluationTimeRemaining: 0,

  // Données de rendu
  voxelPositions: [],

  // Historique pour les graphiques
  fitnessHistory: [],

  // Actions
  setEngine: (engine) => set({ engine }),

  setSpeed: (speed) => set({ speed }),

  setPopulationSize: (size) => {
    const { engine } = get();
    if (engine) {
      engine.populationSize = size;
    }
    set({ populationSize: size });
  },

  setEvaluationDuration: (duration) => {
    const { engine } = get();
    if (engine) {
      engine.evaluationDuration = duration;
    }
    set({ evaluationDuration: duration });
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  toggleRunning: () => set((state) => ({ isRunning: !state.isRunning })),

  toggleAutoEvolve: () => set((state) => ({ autoEvolve: !state.autoEvolve })),

  updateStats: (stats) => set(stats),

  updateVoxelPositions: (positions) => set({ voxelPositions: positions }),

  addFitnessToHistory: (fitness) => set((state) => ({
    fitnessHistory: [...state.fitnessHistory.slice(-99), fitness].filter(f => f > 0)
  })),

  // Méthodes complexes
  randomize: async () => {
    const { engine } = get();
    if (engine) {
      engine.randomize();
      const positions = engine.get_positions();
      set({
        voxelPositions: positions,
        voxelCount: positions.length / 4,
        generation: engine.get_generation(),
        currentFitness: 0
      });
    }
  },

  reset: async () => {
    const { engine } = get();
    if (engine && engine.reset) {
      engine.reset();
      const positions = engine.get_positions();
      set({
        voxelPositions: positions,
        voxelCount: positions.length / 4,
        currentFitness: 0,
        isRunning: false
      });
    }
  },

  resetGeneration: async () => {
    const { engine } = get();
    if (engine && engine.resetGeneration) {
      engine.resetGeneration();
      set({
        generation: 0,
        bestFitness: 0,
        fitnessHistory: []
      });
    }
  },

  evolve: async () => {
    const { engine } = get();
    if (engine && !get().isEvolving) {
      set({ isEvolving: true });

      // Lancer l'évolution dans le moteur
      engine.evolve();

      // Mettre à jour les stats
      const positions = engine.get_positions();
      const generation = engine.get_generation();
      const bestFitness = engine.get_best_fitness();

      set({
        voxelPositions: positions,
        voxelCount: positions.length / 4,
        generation,
        bestFitness,
        currentFitness: 0,
        isEvolving: false
      });

      // Ajouter à l'historique
      get().addFitnessToHistory(bestFitness);

      // Sauvegarder le meilleur génome
      if (bestFitness > 0) {
        get().saveToLocalStorage();
      }
    }
  },

  loadBest: () => {
    const { engine } = get();
    if (engine) {
      engine.load_best();
      const positions = engine.get_positions();
      set({
        voxelPositions: positions,
        voxelCount: positions.length / 4,
        currentFitness: 0
      });
    }
  },

  saveToLocalStorage: () => {
    const { engine, generation, bestFitness } = get();
    if (engine) {
      const genomeJson = engine.save_genome();
      if (genomeJson) {
        const data = {
          genome: genomeJson,
          generation,
          fitness: bestFitness,
          timestamp: Date.now()
        };
        localStorage.setItem('xenonet_best_genome', JSON.stringify(data));
      }
    }
  },

  loadFromLocalStorage: () => {
    const { engine } = get();
    if (engine) {
      const saved = localStorage.getItem('xenonet_best_genome');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          engine.load_genome(data.genome);
          const positions = engine.get_positions();
          set({
            voxelPositions: positions,
            voxelCount: positions.length / 4,
            generation: data.generation || 0,
            bestFitness: data.fitness || 0
          });
          return true;
        } catch (e) {
          console.error('Failed to load saved genome:', e);
        }
      }
    }
    return false;
  },

  tick: (dt) => {
    const { engine, isRunning, speed, viewMode } = get();
    if (engine && isRunning) {
      // Appliquer le multiplicateur de vitesse
      engine.tick(dt * speed);
      const positions = engine.get_positions(viewMode);
      const currentFitness = engine.get_current_fitness();
      const timeRemaining = engine.get_evaluation_time_remaining ? engine.get_evaluation_time_remaining() : 0;
      set({
        voxelPositions: positions,
        currentFitness,
        evaluationTimeRemaining: timeRemaining
      });
    }
  }
}));

export default useSimulationStore;