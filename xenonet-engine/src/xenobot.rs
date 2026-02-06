use crate::voxel::{TissueType, Voxel};
use rand::Rng;
use serde::{Deserialize, Serialize};

pub const GRID_SIZE: usize = 5;

#[derive(Clone, Serialize, Deserialize)]
pub struct Genome {
    pub grid: [[[TissueType; GRID_SIZE]; GRID_SIZE]; GRID_SIZE],
}

impl Genome {
    pub fn random() -> Self {
        let mut rng = rand::thread_rng();
        let mut grid = [[[TissueType::Empty; GRID_SIZE]; GRID_SIZE]; GRID_SIZE];

        // Générer un amas aléatoire de voxels connectés
        let center = GRID_SIZE / 2;
        let mut to_process = vec![(center, center, center)];
        let mut processed = std::collections::HashSet::new();

        while let Some((x, y, z)) = to_process.pop() {
            if processed.contains(&(x, y, z)) {
                continue;
            }
            processed.insert((x, y, z));

            // Assigner un type de tissu aléatoire
            grid[x][y][z] = match rng.gen_range(0..4) {
                0 => TissueType::Rigid,
                1 => TissueType::MuscleA,
                2 => TissueType::MuscleB,
                _ => TissueType::Empty,
            };

            if grid[x][y][z] != TissueType::Empty {
                // Ajouter les voisins avec une probabilité
                for dx in -1..=1 {
                    for dy in -1..=1 {
                        for dz in -1..=1 {
                            if dx == 0 && dy == 0 && dz == 0 {
                                continue;
                            }
                            let nx = x as i32 + dx;
                            let ny = y as i32 + dy;
                            let nz = z as i32 + dz;

                            if nx >= 0 && nx < GRID_SIZE as i32
                                && ny >= 0 && ny < GRID_SIZE as i32
                                && nz >= 0 && nz < GRID_SIZE as i32
                            {
                                if rng.gen::<f32>() < 0.3 {
                                    to_process.push((nx as usize, ny as usize, nz as usize));
                                }
                            }
                        }
                    }
                }
            }
        }

        // S'assurer qu'il y a au moins quelques voxels
        let mut count = 0;
        for x in 0..GRID_SIZE {
            for y in 0..GRID_SIZE {
                for z in 0..GRID_SIZE {
                    if grid[x][y][z] != TissueType::Empty {
                        count += 1;
                    }
                }
            }
        }

        if count < 3 {
            // Ajouter quelques voxels au centre si trop peu
            grid[center][center][center] = TissueType::Rigid;
            grid[center + 1][center][center] = TissueType::MuscleA;
            grid[center][center + 1][center] = TissueType::MuscleB;
        }

        Genome { grid }
    }

    pub fn mutate(&mut self, mutation_rate: f32) {
        let mut rng = rand::thread_rng();

        for x in 0..GRID_SIZE {
            for y in 0..GRID_SIZE {
                for z in 0..GRID_SIZE {
                    if rng.gen::<f32>() < mutation_rate {
                        self.grid[x][y][z] = match rng.gen_range(0..4) {
                            0 => TissueType::Rigid,
                            1 => TissueType::MuscleA,
                            2 => TissueType::MuscleB,
                            _ => TissueType::Empty,
                        };
                    }
                }
            }
        }
    }

    pub fn crossover(&self, other: &Genome) -> Genome {
        let mut rng = rand::thread_rng();
        let mut grid = [[[TissueType::Empty; GRID_SIZE]; GRID_SIZE]; GRID_SIZE];

        for x in 0..GRID_SIZE {
            for y in 0..GRID_SIZE {
                for z in 0..GRID_SIZE {
                    grid[x][y][z] = if rng.gen::<bool>() {
                        self.grid[x][y][z]
                    } else {
                        other.grid[x][y][z]
                    };
                }
            }
        }

        Genome { grid }
    }
}

#[derive(Clone)]
pub struct Xenobot {
    pub genome: Genome,
    pub voxels: Vec<Voxel>,
    pub fitness: f32,
    pub initial_center_x: f32,
}

impl Xenobot {
    pub fn from_genome(genome: Genome) -> Self {
        let mut voxels = Vec::new();
        let mut total_x = 0.0;
        let mut count = 0;

        for x in 0..GRID_SIZE {
            for y in 0..GRID_SIZE {
                for z in 0..GRID_SIZE {
                    if genome.grid[x][y][z] != TissueType::Empty {
                        let voxel = Voxel::new(
                            genome.grid[x][y][z],
                            [x as i32, y as i32, z as i32],
                        );
                        total_x += voxel.position[0];
                        count += 1;
                        voxels.push(voxel);
                    }
                }
            }
        }

        let initial_center_x = if count > 0 {
            total_x / count as f32
        } else {
            0.0
        };

        Self {
            genome,
            voxels,
            fitness: 0.0,
            initial_center_x,
        }
    }

    pub fn calculate_fitness(&mut self) {
        // Fitness = distance parcourue sur l'axe X depuis le centre initial
        let mut total_x = 0.0;
        let count = self.voxels.len() as f32;

        if count > 0.0 {
            for voxel in &self.voxels {
                total_x += voxel.position[0];
            }
            let current_center_x = total_x / count;
            self.fitness = (current_center_x - self.initial_center_x).abs();
        } else {
            self.fitness = 0.0;
        }
    }

    pub fn get_center(&self) -> [f32; 3] {
        if self.voxels.is_empty() {
            return [0.0, 0.0, 0.0];
        }

        let mut center = [0.0, 0.0, 0.0];
        for voxel in &self.voxels {
            center[0] += voxel.position[0];
            center[1] += voxel.position[1];
            center[2] += voxel.position[2];
        }
        let count = self.voxels.len() as f32;
        center[0] /= count;
        center[1] /= count;
        center[2] /= count;
        center
    }
}