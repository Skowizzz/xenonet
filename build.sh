#!/bin/bash

# Script de build pour Xenonet

echo "Building Xenonet Engine (WASM)..."

# Se déplacer dans le dossier du moteur
cd xenonet-engine

# Compiler en WASM
wasm-pack build --target web --out-dir pkg

# Retourner au dossier racine
cd ..

echo "WASM build complete!"

# Si l'application React existe, copier les fichiers WASM
if [ -d "xenonet-app" ]; then
    echo "Copying WASM files to React app..."
    mkdir -p xenonet-app/public/wasm
    cp -r xenonet-engine/pkg/* xenonet-app/public/wasm/
    echo "Copy complete!"
fi

echo "Build process finished!"