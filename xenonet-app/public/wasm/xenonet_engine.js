// Mock WASM module for development without wasm-pack
// This creates a functional simulation engine in pure JavaScript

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
    console.log('[Mock] XenonetEngine initialized');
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

    // Simple physics simulation
    const gravity = -9.81;
    const springK = 50.0;
    const damping = 0.98;
    const muscleAmp = 0.3;
    const muscleFreq = 2.0;

    // Reset forces
    for (let v of this.voxels) {
      v.fx = 0;
      v.fy = gravity;
      v.fz = 0;
    }

    // Spring forces between neighbors
    for (let i = 0; i < this.voxels.length; i++) {
      for (let j = i + 1; j < this.voxels.length; j++) {
        const v1 = this.voxels[i];
        const v2 = this.voxels[j];

        // Check if neighbors in grid
        const gridDist = Math.sqrt(
          Math.pow(v1.gridX - v2.gridX, 2) +
          Math.pow(v1.gridY - v2.gridY, 2) +
          Math.pow(v1.gridZ - v2.gridZ, 2)
        );

        if (gridDist <= 1.5) {
          let restLength = gridDist;

          // Muscle contraction
          if (v1.type === 1 || v2.type === 1) { // MuscleA
            const phase = Math.sin(this.time * muscleFreq * 2 * Math.PI);
            restLength *= (1 + muscleAmp * phase);
          } else if (v1.type === 2 || v2.type === 2) { // MuscleB
            const phase = Math.sin(this.time * muscleFreq * 2 * Math.PI + Math.PI);
            restLength *= (1 + muscleAmp * phase);
          }

          // Calculate spring force
          const dx = v2.x - v1.x;
          const dy = v2.y - v1.y;
          const dz = v2.z - v1.z;
          const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

          if (dist > 0.001) {
            const force = springK * (dist - restLength);
            const fx = force * dx / dist;
            const fy = force * dy / dist;
            const fz = force * dz / dist;

            v1.fx += fx;
            v1.fy += fy;
            v1.fz += fz;
            v2.fx -= fx;
            v2.fy -= fy;
            v2.fz -= fz;
          }
        }
      }
    }

    // Apply muscle forces
    for (let v of this.voxels) {
      if (v.type === 1) { // MuscleA
        const phase = Math.sin(this.time * muscleFreq * 2 * Math.PI);
        v.fx += phase * 5.0;
      } else if (v.type === 2) { // MuscleB
        const phase = Math.sin(this.time * muscleFreq * 2 * Math.PI + Math.PI);
        v.fx += phase * 5.0;
      }
    }

    // Update positions
    for (let v of this.voxels) {
      // Update velocity
      v.vx += v.fx * dt;
      v.vy += v.fy * dt;
      v.vz += v.fz * dt;

      // Apply damping
      v.vx *= damping;
      v.vy *= damping;
      v.vz *= damping;

      // Update position
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.z += v.vz * dt;

      // Ground collision
      if (v.y < 0.5) {
        v.y = 0.5;
        v.vy = 0;
        v.vx *= 0.9; // Friction
        v.vz *= 0.9;
      }
    }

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