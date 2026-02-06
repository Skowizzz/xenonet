use crate::xenobot::{Genome, Xenobot};
use crate::physics::PhysicsEngine;
use rand::seq::SliceRandom;
use rand::Rng;

pub const POPULATION_SIZE: usize = 10;
pub const SIMULATION_TIME: f32 = 10.0; // Durée de simulation par génération
pub const SIMULATION_DT: f32 = 0.01;   // Pas de temps de simulation
pub const MUTATION_RATE: f32 = 0.05;
pub const ELITE_SIZE: usize = 2;

pub struct GeneticAlgorithm {
    pub population: Vec<Xenobot>,
    pub generation: u32,
    pub best_fitness: f32,
    pub best_genome: Option<Genome>,
}

impl GeneticAlgorithm {
    pub fn new() -> Self {
        let mut population = Vec::new();
        for _ in 0..POPULATION_SIZE {
            let genome = Genome::random();
            population.push(Xenobot::from_genome(genome));
        }

        Self {
            population,
            generation: 0,
            best_fitness: 0.0,
            best_genome: None,
        }
    }

    pub fn evolve(&mut self) -> Vec<f32> {
        self.generation += 1;

        // Évaluer la fitness de chaque individu
        let mut fitness_scores = Vec::new();
        for i in 0..self.population.len() {
            let mut xenobot = self.population[i].clone();
            let fitness = self.evaluate_fitness(&mut xenobot);
            self.population[i].fitness = fitness;
            fitness_scores.push(fitness);
        }

        // Trier par fitness
        self.population.sort_by(|a, b| {
            b.fitness.partial_cmp(&a.fitness).unwrap_or(std::cmp::Ordering::Equal)
        });

        // Mettre à jour le meilleur génome
        if self.population[0].fitness > self.best_fitness {
            self.best_fitness = self.population[0].fitness;
            self.best_genome = Some(self.population[0].genome.clone());
        }

        // Créer la nouvelle génération
        let mut new_population = Vec::new();

        // Garder les élites
        for i in 0..ELITE_SIZE {
            new_population.push(Xenobot::from_genome(self.population[i].genome.clone()));
        }

        // Générer le reste de la population par crossover et mutation
        let mut rng = rand::thread_rng();
        while new_population.len() < POPULATION_SIZE {
            // Sélection par tournoi
            let parent1 = self.tournament_selection();
            let parent2 = self.tournament_selection();

            // Crossover
            let mut child_genome = parent1.genome.crossover(&parent2.genome);

            // Mutation
            if rng.gen::<f32>() < 0.8 {
                child_genome.mutate(MUTATION_RATE);
            }

            new_population.push(Xenobot::from_genome(child_genome));
        }

        self.population = new_population;
        fitness_scores
    }

    fn evaluate_fitness(&self, xenobot: &mut Xenobot) -> f32 {
        let mut physics = PhysicsEngine::new();
        let mut local_xenobot = xenobot.clone();

        // Simuler pendant SIMULATION_TIME secondes
        let steps = (SIMULATION_TIME / SIMULATION_DT) as usize;
        for _ in 0..steps {
            physics.tick(&mut local_xenobot.voxels, SIMULATION_DT);
        }

        // Calculer la fitness
        local_xenobot.calculate_fitness();
        local_xenobot.fitness
    }

    fn tournament_selection(&self) -> &Xenobot {
        let mut rng = rand::thread_rng();
        let tournament_size = 3;

        let mut tournament: Vec<&Xenobot> = self
            .population
            .choose_multiple(&mut rng, tournament_size)
            .collect();

        tournament.sort_by(|a, b| {
            b.fitness.partial_cmp(&a.fitness).unwrap_or(std::cmp::Ordering::Equal)
        });

        tournament[0]
    }

    pub fn get_best_xenobot(&self) -> Xenobot {
        if let Some(best_genome) = &self.best_genome {
            Xenobot::from_genome(best_genome.clone())
        } else {
            Xenobot::from_genome(self.population[0].genome.clone())
        }
    }
}