mod genetics;
mod physics;
mod voxel;
mod xenobot;

use genetics::GeneticAlgorithm;
use physics::PhysicsEngine;
use voxel::TissueType;
use wasm_bindgen::prelude::*;
use xenobot::{Genome, Xenobot};

// Macro pour loguer dans la console du navigateur
macro_rules! log {
    ($($t:tt)*) => {
        web_sys::console::log_1(&format!($($t)*).into());
    }
}

#[wasm_bindgen]
pub struct XenonetEngine {
    current_xenobot: Option<Xenobot>,
    physics_engine: PhysicsEngine,
    genetic_algorithm: GeneticAlgorithm,
    is_evolving: bool,
    evolution_progress: f32,
}

#[wasm_bindgen]
impl XenonetEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        // Initialiser le générateur aléatoire pour WASM
        log!("Initializing Xenonet Engine...");

        Self {
            current_xenobot: None,
            physics_engine: PhysicsEngine::new(),
            genetic_algorithm: GeneticAlgorithm::new(),
            is_evolving: false,
            evolution_progress: 0.0,
        }
    }

    #[wasm_bindgen]
    pub fn randomize(&mut self) {
        log!("Generating random xenobot...");
        let genome = Genome::random();
        self.current_xenobot = Some(Xenobot::from_genome(genome));
    }

    #[wasm_bindgen]
    pub fn tick(&mut self, dt: f32) {
        if let Some(xenobot) = &mut self.current_xenobot {
            self.physics_engine.tick(&mut xenobot.voxels, dt);
            xenobot.calculate_fitness();
        }
    }

    #[wasm_bindgen]
    pub fn get_positions(&self) -> Vec<f32> {
        if let Some(xenobot) = &self.current_xenobot {
            let mut positions = Vec::new();
            for voxel in &xenobot.voxels {
                // Position x, y, z
                positions.push(voxel.position[0]);
                positions.push(voxel.position[1]);
                positions.push(voxel.position[2]);
                // Type de tissu (encodé comme float)
                positions.push(match voxel.tissue_type {
                    TissueType::Rigid => 0.0,
                    TissueType::MuscleA => 1.0,
                    TissueType::MuscleB => 2.0,
                    TissueType::Empty => 3.0,
                });
            }
            positions
        } else {
            Vec::new()
        }
    }

    #[wasm_bindgen]
    pub fn evolve(&mut self) {
        log!("Starting evolution...");
        self.is_evolving = true;

        let fitness_scores = self.genetic_algorithm.evolve();

        // Afficher les meilleurs scores
        if !fitness_scores.is_empty() {
            log!("Generation {}: Best fitness = {:.2}, Average = {:.2}",
                self.genetic_algorithm.generation,
                fitness_scores[0],
                fitness_scores.iter().sum::<f32>() / fitness_scores.len() as f32
            );
        }

        // Mettre à jour le xenobot actuel avec le meilleur de la génération
        self.current_xenobot = Some(self.genetic_algorithm.get_best_xenobot());

        self.is_evolving = false;
    }

    #[wasm_bindgen]
    pub fn get_generation(&self) -> u32 {
        self.genetic_algorithm.generation
    }

    #[wasm_bindgen]
    pub fn get_best_fitness(&self) -> f32 {
        self.genetic_algorithm.best_fitness
    }

    #[wasm_bindgen]
    pub fn get_current_fitness(&self) -> f32 {
        if let Some(xenobot) = &self.current_xenobot {
            xenobot.fitness
        } else {
            0.0
        }
    }

    #[wasm_bindgen]
    pub fn is_evolving(&self) -> bool {
        self.is_evolving
    }

    #[wasm_bindgen]
    pub fn get_voxel_count(&self) -> usize {
        if let Some(xenobot) = &self.current_xenobot {
            xenobot.voxels.len()
        } else {
            0
        }
    }

    #[wasm_bindgen]
    pub fn load_best(&mut self) {
        log!("Loading best genome...");
        if let Some(best_genome) = &self.genetic_algorithm.best_genome {
            self.current_xenobot = Some(Xenobot::from_genome(best_genome.clone()));
        }
    }

    #[wasm_bindgen]
    pub fn save_genome(&self) -> String {
        if let Some(xenobot) = &self.current_xenobot {
            serde_json::to_string(&xenobot.genome).unwrap_or_default()
        } else {
            String::new()
        }
    }

    #[wasm_bindgen]
    pub fn load_genome(&mut self, json: &str) {
        if let Ok(genome) = serde_json::from_str::<Genome>(json) {
            self.current_xenobot = Some(Xenobot::from_genome(genome));
            log!("Genome loaded successfully");
        } else {
            log!("Failed to load genome");
        }
    }
}

// Fonction utilitaire pour initialiser le panic handler
#[wasm_bindgen(start)]
pub fn main() {
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();
}