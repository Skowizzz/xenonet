# Xenonet - Artificial Life Simulator

<div align="center">

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Rust](https://img.shields.io/badge/Rust-WebAssembly-orange.svg)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r3f-black.svg)](https://threejs.org/)

An advanced WebAssembly-powered artificial life simulator featuring evolving Xenobots with real-time 3D visualization.

[**Live Demo**](https://xenonet-app.vercel.app) | [**Documentation**](./INSTALLATION.md) | [**Report Bug**](https://github.com/Skowizzz/xenonet/issues)

![Xenonet Demo](./screenshots/demo.gif)

</div>

## Features

- 🚀 **Physics Engine**: Rust-based physics simulation compiled to WebAssembly
- 🧬 **Genetic Algorithm**: Evolution of Xenobots with fitness based on locomotion
- 🎨 **3D Visualization**: Real-time rendering using React Three Fiber with instanced meshes
- 🔄 **Auto-Evolution**: Automatic generation advancement with fitness tracking
- 💾 **LocalStorage**: Persistent storage of best genomes across sessions
- ⚡ **Performance Optimized**: 60 FPS rendering with hundreds of voxels

## Tech Stack

- **Core Engine**: Rust + WebAssembly
- **Frontend**: React + Vite
- **3D Graphics**: Three.js + React Three Fiber
- **Styling**: Tailwind CSS
- **State Management**: Zustand

## Installation

### Prerequisites

- Node.js 18+ and npm
- Rust and Cargo
- wasm-pack (`cargo install wasm-pack`)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/Skowizzz/xenonet.git
cd xenonet
```

2. Install Rust dependencies and build WASM:
```bash
cd xenonet-engine
wasm-pack build --target web --out-dir ../xenonet-app/public/wasm
cd ..
```

3. Install Node dependencies:
```bash
cd xenonet-app
npm install
```

4. Start the development server:
```bash
npm run dev
```

5. Open http://localhost:5173 in your browser

## Quick Build Script

For convenience, use the build script:
```bash
chmod +x build.sh
./build.sh
cd xenonet-app && npm run dev
```

## Usage

### Controls

- **Randomize**: Generate a random Xenobot configuration
- **Play/Pause**: Start or pause the physics simulation
- **Evolve**: Run one generation of genetic evolution
- **Auto-Evolution**: Continuously evolve generations automatically
- **Speed Slider**: Adjust simulation speed (0.1x to 5x)
- **Load Best**: Load the best genome from current session
- **Load Saved**: Load previously saved genome from LocalStorage

### Tissue Types

- 🔵 **Blue (Rigid)**: Structural tissue providing shape
- 🔴 **Red (Muscle A)**: Contractile tissue with phase 0
- 🟢 **Green (Muscle B)**: Contractile tissue with phase π (opposite to A)

### Fitness Function

Xenobots are evaluated based on their ability to move along the X-axis. The fitness score represents the distance traveled from the initial center position.

## Architecture

### Rust Engine (`xenonet-engine/`)

- **voxel.rs**: Voxel structure with physics properties
- **physics.rs**: Spring-mass physics simulation
- **xenobot.rs**: Xenobot entity and genome representation
- **genetics.rs**: Genetic algorithm implementation
- **lib.rs**: WASM bindings and API

### React Frontend (`xenonet-app/`)

- **Scene3D**: Three.js scene with lighting and camera
- **VoxelRenderer**: Optimized instanced mesh rendering
- **Controls**: UI panel for simulation control
- **useXenonetEngine**: WASM integration hook
- **useSimulationStore**: Global state management

## Performance

- Instanced rendering for up to 1000 voxels
- 60 FPS target with adaptive quality
- Efficient WASM memory management
- Optimized spring force calculations

## Development

### Building for Production

```bash
cd xenonet-app
npm run build
```

The build output will be in `xenonet-app/dist/`

### Running Tests

```bash
cd xenonet-engine
cargo test
```

## Screenshots

<div align="center">
<table>
  <tr>
    <td align="center">
      <img src="./screenshots/main-interface.png" width="400" alt="Main Interface"/>
      <br />
      <em>Main Interface</em>
    </td>
    <td align="center">
      <img src="./screenshots/evolution-progress.png" width="400" alt="Evolution Progress"/>
      <br />
      <em>Evolution in Action</em>
    </td>
  </tr>
</table>
</div>

## Future Enhancements

- [ ] Multiple fitness functions (speed, jumping, stability)
- [ ] Larger grid sizes and more complex organisms
- [ ] Neural network control for voxels
- [ ] Multiplayer evolution competitions
- [ ] Export/import genome libraries
- [ ] Advanced materials (sensors, neurons)
- [ ] Environmental challenges (obstacles, terrain)

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT License - See [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by the work on Xenobots at Tufts University and UVM
- Built with amazing open-source technologies: Rust, WebAssembly, React, and Three.js
- Special thanks to the artificial life research community

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Skowizzz/xenonet&type=Date)](https://star-history.com/#Skowizzz/xenonet&Date)

---

<div align="center">
Made with ❤️ by <a href="https://github.com/Skowizzz">Adrien Aubourg</a>
</div>