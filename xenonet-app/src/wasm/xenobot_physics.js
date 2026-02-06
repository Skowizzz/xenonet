// Physique réaliste basée sur les vrais Xenobots biologiques
// Basé sur les recherches de Kriegman et al. (2020) - Tufts University & UVM

/**
 * TYPES DE CELLULES DES VRAIS XENOBOTS :
 *
 * 1. CELLULES ÉPIDERMIQUES (Peau)
 *    - Couvertes de cils qui battent pour la locomotion
 *    - Battement coordonné créant un flux directionnel
 *    - Fréquence : ~10-30 Hz
 *
 * 2. CELLULES CARDIAQUES (Muscle)
 *    - Contraction rythmique autonome
 *    - Peuvent se synchroniser avec les voisines
 *    - Génèrent la force de propulsion principale
 *
 * 3. CELLULES PASSIVES (Structure)
 *    - Maintiennent la forme
 *    - Transmettent les forces mécaniques
 */

class XenobotPhysics {
  constructor() {
    // Paramètres biologiques réalistes
    this.params = {
      // Adhésion cellulaire (les cellules restent collées)
      adhesion: {
        strength: 300.0,      // Force d'adhésion entre cellules voisines
        range: 1.2,           // Distance maximale d'adhésion
        breakThreshold: 2.5   // Distance où l'adhésion se rompt
      },

      // Cils (pour les cellules épidermiques)
      cilia: {
        beatFrequency: 15.0,  // Hz - fréquence de battement
        force: 3.0,           // Force générée par les cils
        phase: 0,             // Phase actuelle du battement
        coordination: 0.8     // Niveau de coordination entre cils voisins
      },

      // Contraction cardiaque (pour les cellules musculaires)
      cardiac: {
        frequency: 1.0,       // Hz - battement cardiaque
        amplitude: 0.25,      // Amplitude de contraction (25% du volume)
        synchronization: 0.7, // Tendance à se synchroniser avec les voisines
        refractory: 0.2       // Période réfractaire après contraction
      },

      // Propriétés mécaniques
      mechanics: {
        stiffness: 150.0,     // Rigidité cellulaire
        viscosity: 0.92,      // Viscosité du cytoplasme
        mass: 1.0,            // Masse d'une cellule
        fluidDrag: 0.95       // Résistance du fluide environnant
      },

      // Environnement
      environment: {
        gravity: -2.0,        // Gravité réduite (milieu aqueux)
        buoyancy: 1.5,        // Force de flottaison
        viscosity: 0.98,      // Viscosité du milieu
        temperature: 1.0      // Affecte la vitesse des processus
      }
    };

    this.time = 0;
    this.cellStates = new Map(); // État interne de chaque cellule
  }

  initializeCellState(voxel) {
    // Initialiser l'état interne de chaque cellule
    const state = {
      phase: Math.random() * Math.PI * 2,  // Phase aléatoire initiale
      lastBeat: 0,                         // Dernier battement (cardiaque)
      ciliaPhase: Math.random() * Math.PI, // Phase des cils
      neighbors: [],                        // Cellules voisines
      synchronized: false,                  // Est synchronisée avec voisines
      energy: 1.0                          // Énergie métabolique
    };
    this.cellStates.set(voxel, state);
    return state;
  }

  tick(voxels, dt) {
    this.time += dt;

    // 1. Identifier les voisins pour chaque cellule
    this.updateNeighbors(voxels);

    // 2. Réinitialiser les forces
    for (let v of voxels) {
      v.fx = 0;
      v.fy = this.params.environment.gravity - this.params.environment.buoyancy;
      v.fz = 0;

      // Initialiser l'état si nécessaire
      if (!this.cellStates.has(v)) {
        this.initializeCellState(v);
      }
    }

    // 3. Appliquer les forces d'adhésion cellulaire
    this.applyAdhesionForces(voxels);

    // 4. Appliquer les forces spécifiques au type de cellule
    this.applyCellTypeForces(voxels);

    // 5. Synchronisation des cellules cardiaques
    this.synchronizeCardiacCells(voxels);

    // 6. Mise à jour des positions avec contraintes biologiques
    this.updatePositions(voxels, dt);
  }

  updateNeighbors(voxels) {
    // Mettre à jour la liste des voisins pour chaque cellule
    for (let v of voxels) {
      const state = this.cellStates.get(v);
      if (!state) continue;

      state.neighbors = [];
      for (let other of voxels) {
        if (v === other) continue;

        const dist = this.getDistance(v, other);
        if (dist < this.params.adhesion.range) {
          state.neighbors.push(other);
        }
      }
    }
  }

  applyAdhesionForces(voxels) {
    // Forces d'adhésion entre cellules (comme des molécules de cadhérine)
    for (let i = 0; i < voxels.length; i++) {
      for (let j = i + 1; j < voxels.length; j++) {
        const v1 = voxels[i];
        const v2 = voxels[j];

        const dx = v2.x - v1.x;
        const dy = v2.y - v1.y;
        const dz = v2.z - v1.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist < 0.001) continue;

        // Vérifier si ce sont des voisins dans la structure originale
        const gridDist = this.getGridDistance(v1, v2);

        if (gridDist <= 1.5) {
          // Force d'adhésion (attraction à courte portée, répulsion à très courte portée)
          let force = 0;

          if (dist < 0.8) {
            // Répulsion (évite l'interpénétration)
            force = -this.params.adhesion.strength * 2.0 * (0.8 - dist);
          } else if (dist < this.params.adhesion.range) {
            // Attraction (maintient la cohésion)
            force = this.params.adhesion.strength * (dist - 1.0);
          } else if (dist < this.params.adhesion.breakThreshold) {
            // Force de rappel si trop éloigné
            force = this.params.adhesion.strength * 0.5 * (dist - this.params.adhesion.range);
          }

          if (force !== 0) {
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
  }

  applyCellTypeForces(voxels) {
    for (let v of voxels) {
      const state = this.cellStates.get(v);
      if (!state) continue;

      switch (v.type) {
        case 0: // Cellules épidermiques avec cils
          this.applyCiliaForces(v, state);
          break;

        case 1: // Cellules cardiaques (muscle) - Phase A
          this.applyCardiacForces(v, state, 0);
          break;

        case 2: // Cellules cardiaques (muscle) - Phase B
          this.applyCardiacForces(v, state, Math.PI);
          break;
      }

      // Métabolisme cellulaire (consommation d'énergie)
      state.energy = Math.min(1.0, state.energy + 0.01 * dt);
    }
  }

  applyCiliaForces(voxel, state) {
    // Battement des cils créant une propulsion
    const ciliaTime = this.time * this.params.cilia.beatFrequency;

    // Coordination avec les cils voisins
    let avgPhase = state.ciliaPhase;
    let count = 1;

    for (let neighbor of state.neighbors) {
      const nState = this.cellStates.get(neighbor);
      if (nState && neighbor.type === 0) {
        avgPhase += nState.ciliaPhase;
        count++;
      }
    }

    // Synchronisation progressive
    state.ciliaPhase = state.ciliaPhase * (1 - this.params.cilia.coordination * 0.01) +
                       (avgPhase / count) * this.params.cilia.coordination * 0.01;

    // Mouvement de battement elliptique des cils
    const phase = ciliaTime + state.ciliaPhase;
    const beatX = Math.sin(phase * 2 * Math.PI) * this.params.cilia.force;
    const beatY = Math.cos(phase * 4 * Math.PI) * this.params.cilia.force * 0.3;

    // Les cils poussent le fluide vers l'arrière, propulsant la cellule vers l'avant
    voxel.fx += beatX * state.energy;
    voxel.fy += beatY * state.energy;
  }

  applyCardiacForces(voxel, state, phaseOffset) {
    // Contraction rythmique des cellules cardiaques
    const cardiacTime = this.time * this.params.cardiac.frequency;
    const phase = cardiacTime * 2 * Math.PI + phaseOffset + state.phase;

    // Contraction (systole) et relaxation (diastole)
    const contraction = Math.sin(phase);

    // Période réfractaire après contraction
    if (contraction > 0.8 && this.time - state.lastBeat > this.params.cardiac.refractory) {
      state.lastBeat = this.time;

      // Génération de force lors de la contraction
      const contractionForce = this.params.cardiac.amplitude * 10.0 * state.energy;

      // La contraction pousse dans toutes les directions
      for (let neighbor of state.neighbors) {
        const dx = neighbor.x - voxel.x;
        const dy = neighbor.y - voxel.y;
        const dz = neighbor.z - voxel.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist > 0.001) {
          // Pousser les voisins lors de la contraction
          const pushX = (dx / dist) * contractionForce;
          const pushY = (dy / dist) * contractionForce;
          const pushZ = (dz / dist) * contractionForce;

          neighbor.fx += pushX;
          neighbor.fy += pushY;
          neighbor.fz += pushZ;

          // Réaction opposée
          voxel.fx -= pushX * 0.5;
          voxel.fy -= pushY * 0.5;
          voxel.fz -= pushZ * 0.5;
        }
      }
    }

    // Oscillation de volume
    const volumeChange = 1.0 + contraction * this.params.cardiac.amplitude;
    // Ceci affecte la taille visuelle (à implémenter dans le rendu si souhaité)
  }

  synchronizeCardiacCells(voxels) {
    // Les cellules cardiaques tendent à se synchroniser (pacemaker naturel)
    for (let v of voxels) {
      if (v.type !== 1 && v.type !== 2) continue;

      const state = this.cellStates.get(v);
      if (!state) continue;

      // Calculer la phase moyenne des voisins cardiaques
      let avgPhase = state.phase;
      let count = 1;

      for (let neighbor of state.neighbors) {
        if (neighbor.type === 1 || neighbor.type === 2) {
          const nState = this.cellStates.get(neighbor);
          if (nState) {
            avgPhase += nState.phase;
            count++;
          }
        }
      }

      // Ajustement progressif vers la phase moyenne (couplage)
      avgPhase /= count;
      state.phase += (avgPhase - state.phase) * this.params.cardiac.synchronization * 0.01;
    }
  }

  updatePositions(voxels, dt) {
    for (let v of voxels) {
      // Application de la viscosité du milieu
      v.vx = v.vx * this.params.environment.viscosity + v.fx * dt / this.params.mechanics.mass;
      v.vy = v.vy * this.params.environment.viscosity + v.fy * dt / this.params.mechanics.mass;
      v.vz = v.vz * this.params.environment.viscosity + v.fz * dt / this.params.mechanics.mass;

      // Limitation de vitesse (réaliste pour un milieu visqueux)
      const maxSpeed = 5.0;
      const speed = Math.sqrt(v.vx*v.vx + v.vy*v.vy + v.vz*v.vz);
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        v.vx *= scale;
        v.vy *= scale;
        v.vz *= scale;
      }

      // Mise à jour de position
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.z += v.vz * dt;

      // Contrainte au sol (surface de la boîte de Petri)
      if (v.y < 0.5) {
        v.y = 0.5;
        v.vy = Math.abs(v.vy) * 0.2; // Petit rebond
        v.vx *= this.params.mechanics.fluidDrag; // Friction avec la surface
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
}

export default XenobotPhysics;