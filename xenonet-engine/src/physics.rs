use crate::voxel::{TissueType, Voxel};

pub const SPRING_CONSTANT: f32 = 50.0;
pub const DAMPING: f32 = 0.5;
pub const MUSCLE_AMPLITUDE: f32 = 0.3;
pub const MUSCLE_FREQUENCY: f32 = 2.0;
pub const GRAVITY: f32 = -9.81;
pub const REST_LENGTH: f32 = 1.0;

pub struct PhysicsEngine {
    time: f32,
}

impl PhysicsEngine {
    pub fn new() -> Self {
        Self { time: 0.0 }
    }

    pub fn tick(&mut self, voxels: &mut Vec<Voxel>, dt: f32) {
        self.time += dt;

        // Reset forces
        for voxel in voxels.iter_mut() {
            voxel.reset_force();
            // Gravité
            voxel.apply_force([0.0, GRAVITY, 0.0]);
        }

        // Calcul des forces de ressort entre voxels voisins
        self.compute_spring_forces(voxels);

        // Application des forces musculaires
        self.compute_muscle_forces(voxels);

        // Mise à jour des positions
        for voxel in voxels.iter_mut() {
            voxel.update_physics(dt);
        }
    }

    fn compute_spring_forces(&self, voxels: &mut Vec<Voxel>) {
        let voxels_clone = voxels.clone();

        for i in 0..voxels.len() {
            for j in (i + 1)..voxels.len() {
                let voxel_i = &voxels_clone[i];
                let voxel_j = &voxels_clone[j];

                // Vérifier si les voxels sont voisins dans la grille
                let grid_dist = self.grid_distance(&voxel_i.grid_position, &voxel_j.grid_position);

                if grid_dist <= 1.5 {  // Voisins directs ou diagonaux
                    let mut rest_length = REST_LENGTH * grid_dist.sqrt();

                    // Ajustement de la longueur au repos pour les muscles
                    if voxel_i.tissue_type == TissueType::MuscleA || voxel_j.tissue_type == TissueType::MuscleA {
                        let phase = (self.time * MUSCLE_FREQUENCY * 2.0 * std::f32::consts::PI).sin();
                        rest_length *= 1.0 + MUSCLE_AMPLITUDE * phase;
                    } else if voxel_i.tissue_type == TissueType::MuscleB || voxel_j.tissue_type == TissueType::MuscleB {
                        let phase = (self.time * MUSCLE_FREQUENCY * 2.0 * std::f32::consts::PI + std::f32::consts::PI).sin();
                        rest_length *= 1.0 + MUSCLE_AMPLITUDE * phase;
                    }

                    // Calcul de la force du ressort
                    let dx = voxel_j.position[0] - voxel_i.position[0];
                    let dy = voxel_j.position[1] - voxel_i.position[1];
                    let dz = voxel_j.position[2] - voxel_i.position[2];

                    let distance = (dx * dx + dy * dy + dz * dz).sqrt();

                    if distance > 0.001 {
                        let force_magnitude = SPRING_CONSTANT * (distance - rest_length);

                        let force_x = force_magnitude * dx / distance;
                        let force_y = force_magnitude * dy / distance;
                        let force_z = force_magnitude * dz / distance;

                        // Ajout du damping
                        let dvx = voxel_j.velocity[0] - voxel_i.velocity[0];
                        let dvy = voxel_j.velocity[1] - voxel_i.velocity[1];
                        let dvz = voxel_j.velocity[2] - voxel_i.velocity[2];

                        let damping_x = DAMPING * dvx;
                        let damping_y = DAMPING * dvy;
                        let damping_z = DAMPING * dvz;

                        voxels[i].apply_force([force_x + damping_x, force_y + damping_y, force_z + damping_z]);
                        voxels[j].apply_force([-force_x - damping_x, -force_y - damping_y, -force_z - damping_z]);
                    }
                }
            }
        }
    }

    fn compute_muscle_forces(&self, voxels: &mut Vec<Voxel>) {
        for voxel in voxels.iter_mut() {
            match voxel.tissue_type {
                TissueType::MuscleA => {
                    let phase = (self.time * MUSCLE_FREQUENCY * 2.0 * std::f32::consts::PI).sin();
                    let force = phase * 5.0;
                    voxel.apply_force([force, 0.0, 0.0]);
                }
                TissueType::MuscleB => {
                    let phase = (self.time * MUSCLE_FREQUENCY * 2.0 * std::f32::consts::PI + std::f32::consts::PI).sin();
                    let force = phase * 5.0;
                    voxel.apply_force([force, 0.0, 0.0]);
                }
                _ => {}
            }
        }
    }

    fn grid_distance(&self, pos1: &[i32; 3], pos2: &[i32; 3]) -> f32 {
        let dx = (pos2[0] - pos1[0]) as f32;
        let dy = (pos2[1] - pos1[1]) as f32;
        let dz = (pos2[2] - pos1[2]) as f32;
        (dx * dx + dy * dy + dz * dz).sqrt()
    }
}