// Mock WASM module for development without wasm-pack
// This creates a functional simulation engine in pure JavaScript

import XenobotPhysics from './xenobot_physics.js';

class XenonetEngine {
  constructor() {
    this.voxels = [];
    this.generation = 0;
    this.bestFitness = 0;
    this.currentFitness = 0;
    this.time = 0;
    this.isEvolving = false;
    this.genome = null;
    this.initialCenterX = 0;
    this.physics = new XenobotPhysics(); // Utiliser la physique biologique réaliste
    console.log('[Mock] XenonetEngine initialized with biological physics');
  }

  randomize() {
    console.log('[Mock] Generating random xenobot...');
    this.voxels = [];
    this.initialCenterX = 0;

    // Generate a random cluster of voxels
    const gridSize = 5;
    const center = Math.floor(gridSize / 2);

    // Create a random connected structure
    const visited = new Set();
    const queue = [[center, center, center]];

    while (queue.length > 0 && this.voxels.length < 20) {
      const [x, y, z] = queue.shift();
      const key = `${x},${y},${z}`;

      if (visited.has(key)) continue;
      visited.add(key);

      // Randomly decide if this position has a voxel
      if (Math.random() < 0.6) {
        const tissueType = Math.floor(Math.random() * 3); // 0: Rigid, 1: MuscleA, 2: MuscleB
        this.voxels.push({
          x: x,
          y: y,
          z: z,
          vx: 0,
          vy: 0,
          vz: 0,
          type: tissueType,
          gridX: x,
          gridY: y,
          gridZ: z
        });

        // Add neighbors
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
              if (dx === 0 && dy === 0 && dz === 0) continue;
              const nx = x + dx;
              const ny = y + dy;
              const nz = z + dz;
              if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize && nz >= 0 && nz < gridSize) {
                if (Math.random() < 0.3) {
                  queue.push([nx, ny, nz]);
                }
              }
            }
          }
        }
      }
    }

    // Calculate initial center
    if (this.voxels.length > 0) {
      this.initialCenterX = this.voxels.reduce((sum, v) => sum + v.x, 0) / this.voxels.length;
    }

    // Ensure at least some voxels
    if (this.voxels.length < 3) {
      this.voxels = [
        { x: center, y: center, z: center, vx: 0, vy: 0, vz: 0, type: 0, gridX: center, gridY: center, gridZ: center },
        { x: center+1, y: center, z: center, vx: 0, vy: 0, vz: 0, type: 1, gridX: center+1, gridY: center, gridZ: center },
        { x: center, y: center+1, z: center, vx: 0, vy: 0, vz: 0, type: 2, gridX: center, gridY: center+1, gridZ: center }
      ];
    }
  }

  tick(dt) {
    this.time += dt;

    // Utiliser la physique biologique réaliste
    this.physics.tick(this.voxels, dt);

    // Calculate fitness
    if (this.voxels.length > 0) {
      const currentCenterX = this.voxels.reduce((sum, v) => sum + v.x, 0) / this.voxels.length;
      this.currentFitness = Math.abs(currentCenterX - this.initialCenterX);
    }
  }

  get_positions() {
    const positions = [];
    for (let v of this.voxels) {
      positions.push(v.x, v.y, v.z, v.type);
    }
    return new Float32Array(positions);
  }

  evolve() {
    console.log('[Mock] Starting evolution...');
    this.generation++;

    // Simulate evolution by slightly improving fitness
    this.bestFitness = Math.max(this.bestFitness, this.currentFitness + Math.random() * 0.5);

    // Generate a new random xenobot (simulating selection)
    this.randomize();

    console.log(`[Mock] Generation ${this.generation}: Best fitness = ${this.bestFitness.toFixed(2)}`);
  }

  get_generation() {
    return this.generation;
  }

  get_best_fitness() {
    return this.bestFitness;
  }

  get_current_fitness() {
    return this.currentFitness;
  }

  is_evolving() {
    return this.isEvolving;
  }

  get_voxel_count() {
    return this.voxels.length;
  }

  load_best() {
    console.log('[Mock] Loading best genome...');
    // In mock mode, just randomize
    this.randomize();
  }

  save_genome() {
    return JSON.stringify({
      voxels: this.voxels,
      generation: this.generation,
      fitness: this.bestFitness
    });
  }

  load_genome(json) {
    try {
      const data = JSON.parse(json);
      this.voxels = data.voxels || [];
      this.generation = data.generation || 0;
      this.bestFitness = data.fitness || 0;
      console.log('[Mock] Genome loaded successfully');
    } catch (e) {
      console.error('[Mock] Failed to load genome:', e);
    }
  }
}

// Export for ES modules
export { XenonetEngine };

// Default export that mimics wasm-pack structure
export default async function init() {
  console.log('[Mock] WASM module initialized (using JavaScript fallback)');
  return {
    XenonetEngine
  };
}