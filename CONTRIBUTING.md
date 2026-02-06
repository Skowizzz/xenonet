# Contributing to Xenonet

First off, thank you for considering contributing to Xenonet! It's people like you that make Xenonet such a great tool for exploring artificial life.

## Code of Conduct

By participating in this project, you are expected to uphold our values of respect and collaboration. Please be kind and considerate to others.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, please include:

- A clear and descriptive title
- Steps to reproduce the behavior
- Expected behavior vs actual behavior
- Screenshots if applicable
- Your environment (OS, browser, Node version, Rust version)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- A clear and descriptive title
- A detailed description of the proposed feature
- Explain why this enhancement would be useful
- List any similar features in other projects

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. Ensure the test suite passes (`cargo test` in xenonet-engine)
4. Make sure your code follows the existing style
5. Issue that pull request!

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Rust and Cargo
- wasm-pack (`cargo install wasm-pack`)

### Local Development

1. Fork and clone the repository:
```bash
git clone https://github.com/your-username/xenonet.git
cd xenonet
```

2. Build the WASM module:
```bash
cd xenonet-engine
wasm-pack build --target web --out-dir ../xenonet-app/public/wasm
cd ..
```

3. Install dependencies and start:
```bash
cd xenonet-app
npm install
npm run dev
```

### Project Structure

```
xenonet/
├── xenonet-engine/       # Rust/WASM physics engine
│   └── src/
│       ├── voxel.rs     # Voxel definitions
│       ├── physics.rs   # Physics simulation
│       ├── xenobot.rs   # Xenobot structure
│       ├── genetics.rs  # Genetic algorithm
│       └── lib.rs       # WASM bindings
├── xenonet-app/         # React frontend
│   └── src/
│       ├── components/  # React components
│       ├── hooks/       # Custom hooks
│       └── stores/      # State management
└── screenshots/         # Documentation images
```

## Coding Conventions

### Rust Code (xenonet-engine)

- Use `cargo fmt` for formatting
- Use `cargo clippy` for linting
- Write tests for new functionality
- Document public APIs with doc comments

### JavaScript/React (xenonet-app)

- Use ESLint and Prettier for formatting
- Follow React best practices and hooks guidelines
- Keep components small and focused
- Use meaningful variable and function names

### Commit Messages

- Use the present tense ("Add feature" not "Added feature")
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit the first line to 72 characters or less
- Reference issues and pull requests liberally after the first line

Example:
```
Add neural network control for voxels

- Implement basic neural network structure
- Connect sensors to neural inputs
- Add UI controls for network visualization
Fixes #123
```

## Areas for Contribution

### High Priority

- Performance optimizations for larger organisms (100+ voxels)
- Additional fitness functions (jumping, swimming, stability)
- Better visualization controls (camera presets, recording)

### Good First Issues

- Add keyboard shortcuts for common actions
- Improve mobile responsiveness
- Add more color themes
- Documentation improvements

### Advanced Features

- Neural network control system
- Multi-objective optimization
- Environmental obstacles
- Multiplayer evolution battles

## Testing

### Rust Tests
```bash
cd xenonet-engine
cargo test
```

### Frontend Tests
```bash
cd xenonet-app
npm test
```

## Documentation

- Update README.md if you change functionality
- Add JSDoc comments for new functions
- Update inline comments for complex logic
- Include examples in documentation when helpful

## Recognition

Contributors will be recognized in:
- The project README
- Release notes for features/fixes
- A CONTRIBUTORS.md file (for regular contributors)

## Questions?

Feel free to open an issue with the label "question" or reach out through GitHub discussions.

Thank you for contributing to Xenonet! 🦾