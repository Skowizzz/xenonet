# Instructions d'Installation - Xenonet

## 🚀 Démarrage Rapide

L'application est maintenant **prête à l'emploi** !

### Accéder à l'application

1. **Ouvrez votre navigateur** et allez à : http://localhost:5173

2. **L'application devrait s'afficher** avec :
   - Une scène 3D avec grille
   - Un panneau de contrôle à gauche
   - Des Xenobots animés en temps réel

## 🎮 Utilisation

### Contrôles Principaux

1. **Randomize** : Génère un nouveau Xenobot aléatoire
2. **Play/Pause** : Démarre ou met en pause la simulation
3. **Evolve** : Lance une génération d'évolution
4. **Auto ON/OFF** : Active l'évolution automatique
5. **Speed** : Ajuste la vitesse de simulation (0.1x à 5x)

### Navigation 3D

- **Clic gauche + glisser** : Rotation de la caméra
- **Clic droit + glisser** : Déplacement latéral
- **Molette** : Zoom avant/arrière

## 🛠️ Dépannage

### Si l'application ne se charge pas

1. **Vérifiez la console du navigateur** (F12) pour les erreurs
2. **Rafraîchissez la page** (Ctrl+F5 ou Cmd+R)
3. **Assurez-vous que le serveur tourne** sur le port 5173

### Note sur le WASM

L'application utilise actuellement un **fallback JavaScript** qui simule le moteur physique.
Pour utiliser la version WASM complète :

```bash
# Installer rustup si ce n'est pas fait
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Ajouter la cible WASM
rustup target add wasm32-unknown-unknown

# Compiler le WASM
cd xenonet-engine
wasm-pack build --target web --out-dir ../xenonet-app/public/wasm

# Redémarrer l'application
cd ../xenonet-app
npm run dev
```

## 📊 Performances

- **FPS cible** : 60 FPS
- **Voxels max** : 1000 (avec InstancedMesh)
- **Optimisé pour** : Chrome, Firefox, Safari (dernières versions)

## 🔧 Configuration Requise

- **Navigateur moderne** avec support WebGL
- **GPU** avec accélération matérielle activée
- **RAM** : 2GB minimum recommandé

## 📱 Compatibilité

- ✅ Desktop (Windows, Mac, Linux)
- ⚠️ Mobile (performances réduites)
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🎯 Prochaines Étapes

1. **Expérimentez** avec différentes configurations de Xenobots
2. **Lancez l'évolution automatique** et observez les progrès
3. **Sauvegardez** vos meilleurs génomes
4. **Partagez** vos découvertes !

---

**L'application est maintenant opérationnelle !** 🎉

Visitez http://localhost:5173 pour commencer.