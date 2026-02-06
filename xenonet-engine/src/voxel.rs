use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub enum TissueType {
    Rigid,     // Peau - Structure rigide
    MuscleA,   // Muscle phase 0 - expansion/contraction
    MuscleB,   // Muscle phase 1 - expansion/contraction (déphasé)
    Empty,     // Pas de voxel
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct Voxel {
    pub tissue_type: TissueType,
    pub position: [f32; 3],      // Position actuelle dans l'espace 3D
    pub grid_position: [i32; 3], // Position dans la grille du génome
    pub velocity: [f32; 3],      // Vitesse actuelle
    pub force: [f32; 3],         // Force accumulée pour ce tick
}

impl Voxel {
    pub fn new(tissue_type: TissueType, grid_position: [i32; 3]) -> Self {
        Self {
            tissue_type,
            position: [
                grid_position[0] as f32,
                grid_position[1] as f32,
                grid_position[2] as f32,
            ],
            grid_position,
            velocity: [0.0, 0.0, 0.0],
            force: [0.0, 0.0, 0.0],
        }
    }

    pub fn reset_force(&mut self) {
        self.force = [0.0, 0.0, 0.0];
    }

    pub fn apply_force(&mut self, force: [f32; 3]) {
        for i in 0..3 {
            self.force[i] += force[i];
        }
    }

    pub fn update_physics(&mut self, dt: f32) {
        // Intégration simple (Euler)
        for i in 0..3 {
            self.velocity[i] += self.force[i] * dt;
            self.velocity[i] *= 0.98; // Damping
            self.position[i] += self.velocity[i] * dt;
        }

        // Sol à y = 0
        if self.position[1] < 0.5 {
            self.position[1] = 0.5;
            self.velocity[1] = 0.0;
            // Friction au sol
            self.velocity[0] *= 0.9;
            self.velocity[2] *= 0.9;
        }
    }
}