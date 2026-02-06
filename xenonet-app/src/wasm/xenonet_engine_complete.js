// Moteur complet avec physique biologique intégrée
// Basé sur les vrais Xenobots (Kriegman et al., 2020)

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

    // État pour la physique biologique
    this.cellStates = new Map();

    // Mode multi-Xenobots
    this.population = [];
    this.populationSize = 10;
    this.evaluationTime = 0;
    this.evaluationDuration = 4.0; // 4 secondes d'évaluation
    this.isEvaluating = false;
    this.currentBestIndex = 0;
    this.bestGenome = null;

    // Paramètres physiques RÉALISTES basés sur la recherche Xenobot
    this.params = {
      adhesion: {
        strength: 120.0,      // RÉDUIT - Force d'adhésion plus douce (évite les oscillations)
        range: 1.1,           // Portée optimale pour cellules de ~500μm
        breakThreshold: 1.8,  // Seuil de rupture plus proche
        damping: 0.6          // NOUVEAU - Amortissement pour stabiliser les liaisons
      },
      cilia: {
        beatFrequency: 2.5,   // Hz - fréquence réduite et réaliste
        force: 0.3,           // Force réduite pour mouvement fluide
        coordination: 0.85    // Coordination élevée pour vagues métachronales
      },
      cardiac: {
        frequency: 0.7,       // Hz - ~42 bpm, réaliste pour cellules cardiaques
        amplitude: 0.25,      // Amplitude modérée pour contractions stables
        synchronization: 0.9, // Synchronisation élevée comme in vivo
        refractory: 0.5       // Période réfractaire réaliste (500ms)
      },
      mechanics: {
        stiffness: 80.0,      // Rigidité réduite (cellules souples)
        damping: 0.8,         // NOUVEAU - Amortissement critique
        mass: 1.0,            // Masse normalisée
        fluidDrag: 0.98,      // Traînée très élevée (Reynolds << 1)
        maxForce: 40.0        // NOUVEAU - Limite les forces pour stabilité
      },
      environment: {
        gravity: -0.05,       // Gravité MINIMALE (cellules quasi-neutres)
        buoyancy: 0.048,      // Flottabilité équilibrée
        viscosity: 0.92       // Viscosité élevée mais pas excessive
      }
    };

    console.log('[Engine] XenonetEngine initialized with biological physics');
  }

  randomize() {
    console.log('[Engine] Generating random xenobot...');
    this.voxels = [];
    this.cellStates.clear();
    this.initialCenterX = 0;
    this.time = 0;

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
        const tissueType = Math.floor(Math.random() * 3); // 0: Skin/Cilia, 1: CardiacA, 2: CardiacB

        const voxel = {
          x: x,
          y: y + 2, // Start above ground
          z: z,
          vx: 0,
          vy: 0,
          vz: 0,
          fx: 0,
          fy: 0,
          fz: 0,
          type: tissueType,
          gridX: x,
          gridY: y,
          gridZ: z
        };

        this.voxels.push(voxel);
        this.initializeCellState(voxel);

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
        { x: center, y: 2, z: center, vx: 0, vy: 0, vz: 0, fx: 0, fy: 0, fz: 0, type: 0, gridX: center, gridY: center, gridZ: center },
        { x: center+1, y: 2, z: center, vx: 0, vy: 0, vz: 0, fx: 0, fy: 0, fz: 0, type: 1, gridX: center+1, gridY: center, gridZ: center },
        { x: center, y: 3, z: center, vx: 0, vy: 0, vz: 0, fx: 0, fy: 0, fz: 0, type: 2, gridX: center, gridY: center+1, gridZ: center }
      ];

      this.voxels.forEach(v => this.initializeCellState(v));
    }

    console.log(`[Engine] Generated ${this.voxels.length} voxels`);
  }

  initializeCellState(voxel) {
    const state = {
      phase: Math.random() * Math.PI * 2,
      lastBeat: 0,
      ciliaPhase: Math.random() * Math.PI,
      neighbors: [],
      synchronized: false,
      energy: 1.0
    };
    this.cellStates.set(voxel, state);
  }

  reset() {
    console.log('[Engine] Resetting simulation...');
    this.time = 0;
    this.currentFitness = 0;

    // Reset positions to original grid
    this.voxels.forEach(v => {
      v.x = v.gridX;
      v.y = v.gridY + 2;
      v.z = v.gridZ;
      v.vx = 0;
      v.vy = 0;
      v.vz = 0;
      v.fx = 0;
      v.fy = 0;
      v.fz = 0;
    });

    // Reset initial center
    if (this.voxels.length > 0) {
      this.initialCenterX = this.voxels.reduce((sum, v) => sum + v.x, 0) / this.voxels.length;
    }

    // Reset cell states
    this.cellStates.clear();
    this.voxels.forEach(v => this.initializeCellState(v));
  }

  tick(dt) {
    // Utiliser un pas de temps fixe pour la physique (16ms)
    const FIXED_DT = 0.016;
    const MAX_STEPS = 10; // Limiter le nombre de pas pour éviter les boucles infinies

    // Accumuler le temps pour savoir combien de pas simuler
    let remainingTime = dt;
    let steps = 0;

    // Simuler par pas fixes pour maintenir la stabilité physique
    while (remainingTime > 0 && steps < MAX_STEPS) {
      const stepDt = Math.min(FIXED_DT, remainingTime);

      // Incrémenter le temps de simulation
      this.time += stepDt;

      // Si on est en mode évaluation de population
      if (this.isEvaluating && this.population.length > 0) {
        this.evaluatePopulationStep(FIXED_DT);
      }
      // Mode normal (un seul Xenobot)
      else if (this.voxels.length > 0) {
        this.simulateStep(FIXED_DT);
      }

      remainingTime -= FIXED_DT;
      steps++;
    }

    // Mettre à jour le temps d'évaluation si nécessaire
    if (this.isEvaluating) {
      this.evaluationTime += dt;
      // Après la durée d'évaluation, sélectionner le meilleur
      if (this.evaluationTime >= this.evaluationDuration) {
        this.selectBest();
      }
    }
  }

  simulateStep(fixedDt) {
    // Update neighbors
    this.updateNeighbors();

    // Reset forces
    for (let v of this.voxels) {
      v.fx = 0;
      v.fy = this.params.environment.gravity - this.params.environment.buoyancy;
      v.fz = 0;
    }

    // Apply adhesion forces
    this.applyAdhesionForces();

    // Apply cell-type specific forces
    this.applyCellTypeForces();

    // Update positions avec un pas de temps fixe
    this.updatePositions(fixedDt);

    // Calculate fitness
    const currentCenterX = this.voxels.reduce((sum, v) => sum + v.x, 0) / this.voxels.length;
    this.currentFitness = Math.abs(currentCenterX - this.initialCenterX);
  }

  evaluatePopulationStep(fixedDt) {
    // Simuler chaque Xenobot de la population
    for (let xenobot of this.population) {
      // IMPORTANT: Utiliser le pas de temps fixe pour maintenir la stabilité
      this.tickXenobot(xenobot, fixedDt);

      // Calculer la fitness
      if (xenobot.voxels.length > 0) {
        const currentCenterX = xenobot.voxels.reduce((sum, v) => sum + v.x, 0) / xenobot.voxels.length;
        xenobot.fitness = Math.abs(currentCenterX - xenobot.initialCenterX);
      }
    }
  }

  updateNeighbors() {
    for (let v of this.voxels) {
      const state = this.cellStates.get(v);
      if (!state) continue;

      state.neighbors = [];
      for (let other of this.voxels) {
        if (v === other) continue;

        const dist = this.getDistance(v, other);
        if (dist < this.params.adhesion.range * 1.5) {
          state.neighbors.push(other);
        }
      }
    }
  }

  applyAdhesionForces() {
    // Modèle ressort-amortisseur pour les liaisons entre voxels (comme voxcraft)
    for (let i = 0; i < this.voxels.length; i++) {
      for (let j = i + 1; j < this.voxels.length; j++) {
        const v1 = this.voxels[i];
        const v2 = this.voxels[j];

        const dx = v2.x - v1.x;
        const dy = v2.y - v1.y;
        const dz = v2.z - v1.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist < 0.001) continue;

        // IMPORTANT: Force de répulsion forte pour éviter le chevauchement
        if (dist < 0.6) {
          // Répulsion exponentielle très forte
          const repulsionForce = 1000.0 * Math.exp(-dist * 2.0);
          const fx = repulsionForce * dx / dist;
          const fy = repulsionForce * dy / dist;
          const fz = repulsionForce * dz / dist;

          v1.fx -= fx;
          v1.fy -= fy;
          v1.fz -= fz;
          v2.fx += fx;
          v2.fy += fy;
          v2.fz += fz;
          continue; // Pas d'autres forces si trop proche
        }

        // Vérifier si les voxels sont voisins dans la grille initiale
        const gridDist = this.getGridDistance(v1, v2);

        // Appliquer des forces uniquement aux voisins proches
        if (gridDist <= 1.0) {
          // VOISINS DIRECTS - Liaisons très fortes (faces adjacentes)
          let restLength = 1.0; // Distance de repos normale

          // Modifier la longueur de repos pour les muscles cardiaques en contraction
          const state1 = this.cellStates.get(v1);
          const state2 = this.cellStates.get(v2);
          if (state1 && (v1.type === 1 || v1.type === 2)) {
            restLength *= (1.0 + state1.contractionAmount * 0.2);
          }
          if (state2 && (v2.type === 1 || v2.type === 2)) {
            restLength *= (1.0 + state2.contractionAmount * 0.2);
          }

          // Force de ressort forte (loi de Hooke)
          const springForce = this.params.adhesion.strength * (dist - restLength);

          // Amortissement pour stabilité
          const vx_rel = v2.vx - v1.vx;
          const vy_rel = v2.vy - v1.vy;
          const vz_rel = v2.vz - v1.vz;

          const dampingFactor = 30.0;
          const velocityAlongLine = (vx_rel * dx + vy_rel * dy + vz_rel * dz) / dist;
          const dampingForce = dampingFactor * velocityAlongLine;

          const totalForce = springForce + dampingForce;

          const fx = totalForce * dx / dist;
          const fy = totalForce * dy / dist;
          const fz = totalForce * dz / dist;

          v1.fx += fx;
          v1.fy += fy;
          v1.fz += fz;
          v2.fx -= fx;
          v2.fy -= fy;
          v2.fz -= fz;

        } else if (gridDist <= 1.5) {
          // VOISINS DIAGONAUX - Liaisons moyennes (arêtes et coins)
          const restLength = gridDist; // sqrt(2) ou sqrt(3) selon la diagonale

          // Ne pas appliquer de force si trop étiré
          if (dist > this.params.adhesion.breakThreshold) continue;

          // Force de ressort plus faible pour les diagonales
          const springForce = this.params.adhesion.strength * 0.4 * (dist - restLength);

          const fx = springForce * dx / dist;
          const fy = springForce * dy / dist;
          const fz = springForce * dz / dist;

          v1.fx += fx;
          v1.fy += fy;
          v1.fz += fz;
          v2.fx -= fx;
          v2.fy -= fy;
          v2.fz -= fz;
        }
        // Pas de force pour les voxels non-voisins (gridDist > 1.5)
      }
    }
  }

  applyCellTypeForces() {
    for (let v of this.voxels) {
      const state = this.cellStates.get(v);
      if (!state) continue;

      switch (v.type) {
        case 0: // Skin cells with cilia
          this.applyCiliaForces(v, state);
          break;

        case 1: // Cardiac A
          this.applyCardiacForces(v, state, 0);
          break;

        case 2: // Cardiac B
          this.applyCardiacForces(v, state, Math.PI);
          break;
      }

      // Energy metabolism
      state.energy = Math.min(1.0, state.energy + 0.01);
    }
  }

  applyCiliaForces(voxel, state) {
    const ciliaTime = this.time * this.params.cilia.beatFrequency;

    // Coordinate with neighbors
    let avgPhase = state.ciliaPhase;
    let count = 1;

    for (let neighbor of state.neighbors) {
      const nState = this.cellStates.get(neighbor);
      if (nState && neighbor.type === 0) {
        avgPhase += nState.ciliaPhase;
        count++;
      }
    }

    state.ciliaPhase = state.ciliaPhase * 0.99 + (avgPhase / count) * 0.01;

    const phase = ciliaTime + state.ciliaPhase;
    const beatX = Math.sin(phase * 2 * Math.PI) * this.params.cilia.force;
    const beatY = Math.cos(phase * 4 * Math.PI) * this.params.cilia.force * 0.3;

    voxel.fx += beatX * state.energy;
    voxel.fy += beatY * state.energy;
  }

  applyCardiacForces(voxel, state, phaseOffset) {
    // NOUVELLE IMPLÉMENTATION : Contractions volumétriques réalistes
    const cardiacTime = this.time * this.params.cardiac.frequency;
    const phase = cardiacTime * 2 * Math.PI + phaseOffset + state.phase;

    // Cycle cardiaque complet : contraction (systole) et relaxation (diastole)
    const contractionCycle = Math.sin(phase);

    // Stocker l'état de contraction pour l'utiliser dans les forces d'adhésion
    state.contractionAmount = contractionCycle;

    // Force de contraction volumétrique basée sur le cycle
    const baseContractionForce = this.params.cardiac.amplitude * 15.0 * state.energy;

    // Phase 1: CONTRACTION (systole) - Les cellules se rapprochent
    if (contractionCycle > 0.3) {
      const contractionStrength = (contractionCycle - 0.3) / 0.7; // Normaliser entre 0 et 1

      // Tirer les voisins vers le centre (contraction volumétrique)
      for (let neighbor of state.neighbors) {
        const dx = neighbor.x - voxel.x;
        const dy = neighbor.y - voxel.y;
        const dz = neighbor.z - voxel.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist > 0.001 && dist < 2.0) {
          // Force d'attraction pendant la contraction
          const attractionForce = baseContractionForce * contractionStrength * (1.0 - dist/2.0);

          // Tirer le voisin vers cette cellule
          const pullX = -(dx / dist) * attractionForce;
          const pullY = -(dy / dist) * attractionForce;
          const pullZ = -(dz / dist) * attractionForce;

          neighbor.fx += pullX * 0.4;
          neighbor.fy += pullY * 0.4;
          neighbor.fz += pullZ * 0.4;

          // Réaction opposée sur cette cellule (conservation du momentum)
          voxel.fx -= pullX * 0.4;
          voxel.fy -= pullY * 0.4;
          voxel.fz -= pullZ * 0.4;
        }
      }

      // Propagation de l'onde de contraction
      if (contractionCycle > 0.7 && this.time - state.lastBeat > this.params.cardiac.refractory) {
        state.lastBeat = this.time;

        // Propager l'onde aux cellules cardiaques voisines
        for (let neighbor of state.neighbors) {
          const nState = this.cellStates.get(neighbor);
          if (nState && (neighbor.type === 1 || neighbor.type === 2)) {
            // Délai de propagation basé sur la distance
            const dx = neighbor.x - voxel.x;
            const dy = neighbor.y - voxel.y;
            const dz = neighbor.z - voxel.z;
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

            // Ajuster la phase du voisin avec un délai
            const propagationDelay = dist * 0.1;
            nState.phase = Math.min(nState.phase + propagationDelay, state.phase);
          }
        }
      }
    }

    // Phase 2: RELAXATION (diastole) - Les cellules se repoussent légèrement
    else if (contractionCycle < -0.3) {
      const relaxationStrength = -(contractionCycle + 0.3) / 0.7; // Normaliser entre 0 et 1

      // Pousser légèrement les voisins (relaxation volumétrique)
      for (let neighbor of state.neighbors) {
        const dx = neighbor.x - voxel.x;
        const dy = neighbor.y - voxel.y;
        const dz = neighbor.z - voxel.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist > 0.001 && dist < 1.5) {
          // Force de répulsion pendant la relaxation (plus faible que la contraction)
          const pushForce = baseContractionForce * relaxationStrength * 0.3 * (1.0 - dist/1.5);

          // Pousser le voisin
          const pushX = (dx / dist) * pushForce;
          const pushY = (dy / dist) * pushForce;
          const pushZ = (dz / dist) * pushForce;

          neighbor.fx += pushX * 0.2;
          neighbor.fy += pushY * 0.2;
          neighbor.fz += pushZ * 0.2;

          // Réaction opposée
          voxel.fx -= pushX * 0.2;
          voxel.fy -= pushY * 0.2;
          voxel.fz -= pushZ * 0.2;
        }
      }
    }

    // Coordination des contractions entre cellules cardiaques adjacentes
    // Créer une onde de contraction cohérente
    let avgPhase = state.phase;
    let count = 1;

    for (let neighbor of state.neighbors) {
      const nState = this.cellStates.get(neighbor);
      if (nState && (neighbor.type === 1 || neighbor.type === 2)) {
        // Les cellules du même type se synchronisent plus fortement
        const syncStrength = (neighbor.type === voxel.type) ? 0.1 : 0.05;
        const phaseDiff = nState.phase - state.phase;

        // Ajustement progressif de la phase pour synchronisation
        if (Math.abs(phaseDiff) > 0.1 && Math.abs(phaseDiff) < Math.PI) {
          state.phase += phaseDiff * syncStrength;
        }

        avgPhase += nState.phase;
        count++;
      }
    }

    // Moyenne pondérée pour une synchronisation douce
    if (count > 1) {
      avgPhase /= count;
      state.phase = state.phase * 0.9 + avgPhase * 0.1;
    }

    // Génération d'un mouvement directionnel pendant les contractions
    // Les contractions asymétriques créent une propulsion
    if (Math.abs(contractionCycle) > 0.5) {
      // Direction préférentielle basée sur la configuration des voisins
      let dirX = 0, dirY = 0, dirZ = 0;
      let cardiacNeighbors = 0;

      for (let neighbor of state.neighbors) {
        if (neighbor.type === 1 || neighbor.type === 2) {
          const dx = neighbor.x - voxel.x;
          const dy = neighbor.y - voxel.y;
          const dz = neighbor.z - voxel.z;

          // Créer une direction préférentielle basée sur l'arrangement
          dirX += dx;
          dirY += dy;
          dirZ += dz;
          cardiacNeighbors++;
        }
      }

      if (cardiacNeighbors > 0) {
        // Normaliser et appliquer une force directionnelle
        const dirMag = Math.sqrt(dirX*dirX + dirY*dirY + dirZ*dirZ);
        if (dirMag > 0.001) {
          const propulsionForce = baseContractionForce * 0.2 * Math.abs(contractionCycle);
          voxel.fx -= (dirX / dirMag) * propulsionForce;
          voxel.fy -= (dirY / dirMag) * propulsionForce;
          voxel.fz -= (dirZ / dirMag) * propulsionForce;
        }
      }
    }
  }

  updatePositions(dt) {
    for (let v of this.voxels) {
      // Apply forces with viscosity
      v.vx = v.vx * this.params.environment.viscosity + v.fx * dt / this.params.mechanics.mass;
      v.vy = v.vy * this.params.environment.viscosity + v.fy * dt / this.params.mechanics.mass;
      v.vz = v.vz * this.params.environment.viscosity + v.fz * dt / this.params.mechanics.mass;

      // Limit speed
      const maxSpeed = 3.0;
      const speed = Math.sqrt(v.vx*v.vx + v.vy*v.vy + v.vz*v.vz);
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        v.vx *= scale;
        v.vy *= scale;
        v.vz *= scale;
      }

      // Update position
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.z += v.vz * dt;

      // Ground constraint
      if (v.y < 0.5) {
        v.y = 0.5;
        v.vy = Math.abs(v.vy) * 0.1;
        v.vx *= this.params.mechanics.fluidDrag;
        v.vz *= this.params.mechanics.fluidDrag;
      }
    }
  }

  getDistance(v1, v2) {
    const dx = v2.x - v1.x;
    const dy = v2.y - v1.y;
    const dz = v2.z - v1.z;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
  }

  getGridDistance(v1, v2) {
    const dx = v2.gridX - v1.gridX;
    const dy = v2.gridY - v1.gridY;
    const dz = v2.gridZ - v1.gridZ;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
  }

  get_positions(viewMode = 'all') {
    const positions = [];

    // Si on est en mode population
    if (this.isEvaluating && this.population.length > 0) {
      if (viewMode === 'best' && this.currentBestIndex >= 0) {
        // Ne montrer que le meilleur Xenobot actuel
        const bestXenobot = this.population[this.currentBestIndex];
        if (bestXenobot) {
          for (let v of bestXenobot.voxels) {
            // Centrer le meilleur Xenobot
            positions.push(v.x - (v.xenobotId - this.currentBestIndex) * 8, v.y, v.z - (v.xenobotId - this.currentBestIndex) * 8, v.type);
          }
        }
      } else {
        // Montrer tous les Xenobots
        for (let xenobot of this.population) {
          for (let v of xenobot.voxels) {
            positions.push(v.x, v.y, v.z, v.type);
          }
        }
      }
    } else {
      // Mode normal (un seul Xenobot)
      for (let v of this.voxels) {
        positions.push(v.x, v.y, v.z, v.type);
      }
    }

    return new Float32Array(positions);
  }

  // Obtenir le temps restant d'évaluation
  get_evaluation_time_remaining() {
    if (this.isEvaluating) {
      return Math.max(0, this.evaluationDuration - this.evaluationTime);
    }
    return 0;
  }

  // Obtenir les fitness de tous les Xenobots
  get_population_fitness() {
    if (this.population.length > 0) {
      return this.population.map(x => x.fitness);
    }
    return [];
  }

  // Créer une population de 10 Xenobots
  createPopulation() {
    console.log('[Engine] Creating population of 10 Xenobots...');
    this.population = [];
    this.isEvaluating = true;
    this.evaluationTime = 0;

    for (let i = 0; i < this.populationSize; i++) {
      const xenobot = {
        id: i,
        voxels: [],
        cellStates: new Map(),
        fitness: 0,
        initialCenterX: 0,
        genome: this.generateRandomGenome()
      };

      // Créer les voxels à partir du génome
      this.createVoxelsFromGenome(xenobot);
      this.population.push(xenobot);
    }

    console.log(`[Engine] Created ${this.population.length} Xenobots for evaluation`);
  }

  // Générer un génome aléatoire
  generateRandomGenome() {
    const genome = [];
    const gridSize = 5;
    const center = Math.floor(gridSize / 2);

    // Créer une structure connectée aléatoire
    const visited = new Set();
    const queue = [[center, center, center]];

    while (queue.length > 0 && genome.length < 20) {
      const [x, y, z] = queue.shift();
      const key = `${x},${y},${z}`;

      if (visited.has(key)) continue;
      visited.add(key);

      if (Math.random() < 0.6) {
        genome.push({
          x: x,
          y: y,
          z: z,
          type: Math.floor(Math.random() * 3)
        });

        // Ajouter les voisins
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

    // Assurer au moins 3 voxels
    if (genome.length < 3) {
      genome.push({ x: center, y: center, z: center, type: 0 });
      genome.push({ x: center+1, y: center, z: center, type: 1 });
      genome.push({ x: center, y: center+1, z: center, type: 2 });
    }

    return genome;
  }

  // Créer les voxels à partir d'un génome
  createVoxelsFromGenome(xenobot) {
    xenobot.voxels = [];
    xenobot.cellStates.clear();

    // Décalage pour espacer les Xenobots visuellement
    const spacing = 8;
    const cols = Math.ceil(Math.sqrt(this.populationSize));
    const row = Math.floor(xenobot.id / cols);
    const col = xenobot.id % cols;
    const offsetX = (col - cols/2) * spacing;
    const offsetZ = (row - cols/2) * spacing;

    for (let gene of xenobot.genome) {
      const voxel = {
        x: gene.x + offsetX,
        y: gene.y + 2,
        z: gene.z + offsetZ,
        vx: 0,
        vy: 0,
        vz: 0,
        fx: 0,
        fy: 0,
        fz: 0,
        type: gene.type,
        gridX: gene.x,
        gridY: gene.y,
        gridZ: gene.z,
        xenobotId: xenobot.id
      };

      xenobot.voxels.push(voxel);

      // Initialiser l'état cellulaire
      const state = {
        phase: Math.random() * Math.PI * 2,
        lastBeat: 0,
        ciliaPhase: Math.random() * Math.PI,
        neighbors: [],
        synchronized: false,
        energy: 1.0
      };
      xenobot.cellStates.set(voxel, state);
    }

    // Calculer le centre initial
    if (xenobot.voxels.length > 0) {
      xenobot.initialCenterX = xenobot.voxels.reduce((sum, v) => sum + v.x, 0) / xenobot.voxels.length;
    }
  }


  // Simuler un Xenobot individuel
  tickXenobot(xenobot, dt) {
    const voxels = xenobot.voxels;
    const cellStates = xenobot.cellStates;

    // Update neighbors
    for (let v of voxels) {
      const state = cellStates.get(v);
      if (!state) continue;

      state.neighbors = [];
      for (let other of voxels) {
        if (v === other) continue;

        const dist = this.getDistance(v, other);
        if (dist < this.params.adhesion.range * 1.5) {
          state.neighbors.push(other);
        }
      }
    }

    // Reset forces
    for (let v of voxels) {
      v.fx = 0;
      v.fy = this.params.environment.gravity - this.params.environment.buoyancy;
      v.fz = 0;
    }

    // Apply adhesion forces WITH DAMPING for stability
    for (let i = 0; i < voxels.length; i++) {
      for (let j = i + 1; j < voxels.length; j++) {
        const v1 = voxels[i];
        const v2 = voxels[j];

        const dx = v2.x - v1.x;
        const dy = v2.y - v1.y;
        const dz = v2.z - v1.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist < 0.001) continue;

        const gridDist = this.getGridDistance(v1, v2);

        // Seulement les voisins proches interagissent
        if (gridDist <= 1.5) {
          let springForce = 0;
          const restLength = 1.0; // Distance de repos idéale

          // NOUVEAU : Force de ressort harmonique avec zone morte
          if (dist < 0.6) {
            // Répulsion forte pour éviter le chevauchement
            springForce = -this.params.adhesion.strength * 3.0 * (0.6 - dist);
          } else if (dist < 0.9) {
            // Zone de compression douce
            springForce = -this.params.adhesion.strength * 0.5 * (0.9 - dist);
          } else if (dist < 1.1) {
            // ZONE MORTE : pas de force entre 0.9 et 1.1 (position d'équilibre)
            springForce = 0;
          } else if (dist < this.params.adhesion.range) {
            // Extension élastique
            springForce = this.params.adhesion.strength * 0.8 * (dist - 1.1);
          } else if (dist < this.params.adhesion.breakThreshold) {
            // Force faible avant rupture
            springForce = this.params.adhesion.strength * 0.2 * (dist - this.params.adhesion.range);
          }

          // NOUVEAU : Amortissement visqueux basé sur la vitesse relative
          const dvx = v2.vx - v1.vx;
          const dvy = v2.vy - v1.vy;
          const dvz = v2.vz - v1.vz;

          // Projection de la vitesse relative sur l'axe de connexion
          const relativeVelocity = (dvx * dx + dvy * dy + dvz * dz) / dist;

          // Force d'amortissement proportionnelle à la vitesse relative
          const dampingForce = -this.params.adhesion.damping * relativeVelocity * 10.0;

          // Force totale = ressort + amortissement
          const totalForce = springForce + dampingForce;

          // Limiter la force maximale pour éviter les instabilités
          const clampedForce = Math.max(-this.params.mechanics.maxForce,
                                        Math.min(this.params.mechanics.maxForce, totalForce));

          if (Math.abs(clampedForce) > 0.001) {
            const fx = clampedForce * dx / dist;
            const fy = clampedForce * dy / dist;
            const fz = clampedForce * dz / dist;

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

    // Apply cell type forces
    for (let v of voxels) {
      const state = cellStates.get(v);
      if (!state) continue;

      switch (v.type) {
        case 0: // Cilia
          this.applyCiliaForces(v, state);
          break;
        case 1: // Cardiac A
          this.applyCardiacForces(v, state, 0);
          break;
        case 2: // Cardiac B
          this.applyCardiacForces(v, state, Math.PI);
          break;
      }
    }

    // Update positions
    for (let v of voxels) {
      v.vx = v.vx * this.params.environment.viscosity + v.fx * dt / this.params.mechanics.mass;
      v.vy = v.vy * this.params.environment.viscosity + v.fy * dt / this.params.mechanics.mass;
      v.vz = v.vz * this.params.environment.viscosity + v.fz * dt / this.params.mechanics.mass;

      const maxSpeed = 3.0;
      const speed = Math.sqrt(v.vx*v.vx + v.vy*v.vy + v.vz*v.vz);
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        v.vx *= scale;
        v.vy *= scale;
        v.vz *= scale;
      }

      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.z += v.vz * dt;

      if (v.y < 0.5) {
        v.y = 0.5;
        v.vy = Math.abs(v.vy) * 0.1;
        v.vx *= this.params.mechanics.fluidDrag;
        v.vz *= this.params.mechanics.fluidDrag;
      }
    }
  }

  // Sélectionner le meilleur Xenobot
  selectBest() {
    console.log('[Engine] Selecting best Xenobot after 4 seconds evaluation...');

    // Trouver le meilleur
    let bestXenobot = this.population[0];
    for (let xenobot of this.population) {
      if (xenobot.fitness > bestXenobot.fitness) {
        bestXenobot = xenobot;
      }
    }

    this.currentBestIndex = bestXenobot.id;
    this.bestGenome = [...bestXenobot.genome]; // Copier le génome
    this.bestFitness = Math.max(this.bestFitness, bestXenobot.fitness);

    console.log(`[Engine] Best Xenobot: #${bestXenobot.id} with fitness ${bestXenobot.fitness.toFixed(3)}`);

    // Créer la nouvelle génération par mutation du meilleur
    this.createNextGeneration();
  }

  // Créer la prochaine génération par mutation
  createNextGeneration() {
    this.generation++;
    this.isEvaluating = true;
    this.evaluationTime = 0;

    console.log(`[Engine] Generation ${this.generation}: Creating mutants from best genome...`);

    const newPopulation = [];

    for (let i = 0; i < this.populationSize; i++) {
      const xenobot = {
        id: i,
        voxels: [],
        cellStates: new Map(),
        fitness: 0,
        initialCenterX: 0,
        genome: this.mutateGenome(this.bestGenome, i === 0 ? 0 : 0.1) // Le premier est une copie exacte
      };

      this.createVoxelsFromGenome(xenobot);
      newPopulation.push(xenobot);
    }

    this.population = newPopulation;
  }

  // Muter un génome
  mutateGenome(genome, mutationRate) {
    const mutated = [];

    for (let gene of genome) {
      const newGene = { ...gene };

      // Mutation du type de cellule
      if (Math.random() < mutationRate) {
        newGene.type = Math.floor(Math.random() * 3);
      }

      // Mutation de position (légère)
      if (Math.random() < mutationRate * 0.5) {
        newGene.x += Math.floor(Math.random() * 3) - 1;
        newGene.y += Math.floor(Math.random() * 3) - 1;
        newGene.z += Math.floor(Math.random() * 3) - 1;

        // Garder dans les limites
        newGene.x = Math.max(0, Math.min(4, newGene.x));
        newGene.y = Math.max(0, Math.min(4, newGene.y));
        newGene.z = Math.max(0, Math.min(4, newGene.z));
      }

      mutated.push(newGene);
    }

    // Ajouter ou enlever un voxel aléatoirement
    if (Math.random() < mutationRate && mutated.length < 25) {
      mutated.push({
        x: Math.floor(Math.random() * 5),
        y: Math.floor(Math.random() * 5),
        z: Math.floor(Math.random() * 5),
        type: Math.floor(Math.random() * 3)
      });
    } else if (Math.random() < mutationRate && mutated.length > 3) {
      mutated.splice(Math.floor(Math.random() * mutated.length), 1);
    }

    return mutated;
  }

  // Nouvelle méthode evolve qui lance l'évaluation de population
  evolve() {
    console.log('[Engine] Starting population-based evolution...');
    this.createPopulation();
  }

  // Réinitialiser la génération à 0
  resetGeneration() {
    console.log('[Engine] Resetting generation to 0...');
    this.generation = 0;
    this.bestFitness = 0;
    this.bestGenome = null;
    this.currentBestIndex = 0;
    this.isEvaluating = false;
    this.evaluationTime = 0;
    this.population = [];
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
    console.log('[Engine] Loading best genome...');
    this.randomize();
  }

  save_genome() {
    return JSON.stringify({
      voxels: this.voxels.map(v => ({
        type: v.type,
        gridX: v.gridX,
        gridY: v.gridY,
        gridZ: v.gridZ
      })),
      generation: this.generation,
      fitness: this.bestFitness
    });
  }

  load_genome(json) {
    try {
      const data = JSON.parse(json);
      this.voxels = [];
      this.cellStates.clear();

      if (data.voxels) {
        data.voxels.forEach(vData => {
          const voxel = {
            x: vData.gridX,
            y: vData.gridY + 2,
            z: vData.gridZ,
            vx: 0,
            vy: 0,
            vz: 0,
            fx: 0,
            fy: 0,
            fz: 0,
            type: vData.type,
            gridX: vData.gridX,
            gridY: vData.gridY,
            gridZ: vData.gridZ
          };
          this.voxels.push(voxel);
          this.initializeCellState(voxel);
        });
      }

      this.generation = data.generation || 0;
      this.bestFitness = data.fitness || 0;
      console.log('[Engine] Genome loaded successfully');
    } catch (e) {
      console.error('[Engine] Failed to load genome:', e);
    }
  }
}

// Export for ES modules
export { XenonetEngine };

// Default export that mimics wasm-pack structure
export default async function init() {
  console.log('[Engine] WASM module initialized (JavaScript simulation with biological physics)');
  return {
    XenonetEngine
  };
}