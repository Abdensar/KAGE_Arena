# KAGE: Arena (Version Française)

**Prototype de comportements de direction (Steering Behaviors)** — Le sentier de Kaneki à travers trois zones de danger croissant.

![Menu du Jeu](Recordes/Menu.png)

[Regarder la vidéo de gameplay](Recordes/final%20result.mp4)

---

## MON EXPÉRIENCE

**Pourquoi j'ai créé ce jeu :**
Je me suis intéressé aux récents jeux sur les samouraïs et les ninjas, ce qui m'a donné l'envie de concevoir ma propre version. Ce qui m'a pris le plus de temps fut la partie graphique : trouver les personnages, définir les mouvements et créer les zones avec leurs arrière-plans et objets, afin d'offrir une esthétique authentique « samouraï/ninja ».

**Le plus grand défi :**
La difficulté majeure a été la gestion des jetons (tokens) et la précision du code, afin de minimiser le nombre de fichiers lus ou utilisés. Il a également fallu être extrêmement rigoureux lors de la vérification de chaque tâche pour éviter des erreurs obscures, en sachant toujours précisément quel fichier ou quelle tâche corriger.

**Ma fierté :**
Je suis particulièrement fier d'avoir réussi à simuler une structure de niveau digne d'un RPG.

**Utilisation des IA :**
J'ai utilisé *opencode* avec *freellmApi* (principalement *deepseek-v4.1-flash-free* et *nvidia/nemotron-3.5-lightning:free*) pour le développement du code, ainsi que pour m'aider à organiser et structurer les tâches du projet.

---

## Comportements de Direction (Steering Behaviors)

| Comportement | Comment le voir avec V | Description |
|----------|-----------------|-------------|
| **Seek** | Touche `V` | Atteindre une position cible |
| **Arrive** | Touche `V` | Ralentir en douceur à l'approche de la cible |
| **Pursue** | Touche `V` | Poursuivre une cible en mouvement |
| **Separate** | Touche `V` | Éviter les autres véhicules |
| **Avoid** | Touche `V` | Éviter les obstacles |

Appuyez sur **V** pour activer l'overlay de débogage affichant la force désirée (cyan), la force de direction (orange), la vélocité (verte) et le rayon de détection.

---

## Systèmes

- **Discrétion** : Se cacher dans les buissons (Appuyer sur E près des otages). Les assassinats rapportent +200 pts.
- **Monde** : Terrain de 2400×1400 avec 3 zones, accessoires solides, effets ambiants et caméra adaptée.
- **Combat** : K pour attaquer, J pour parer (avec fenêtre de timing), *hitstop* à l'impact, recul et boss avec gestion des dégâts spécifique.
- **Shogun** : Boss avec 50 PV, puissance 20, état `isBoss` pour empêcher l'assassinat instantané.
- **HUD** : Barres de PV/Posture, vague/zone, PV du boss, dialogues et score.

---

## Commandes

| Touche | Action |
|-----|--------|
| WASD | Déplacer |
| K | Attaquer |
| J | Parer |
| E | Interagir |
| R | Enregistrer (vidéo) |
| V | Basculer mode débogage |
| P | Pause/Reprendre |
| L | Changer langue (FR/EN) |
| M | Recommencer la zone |
| ÉCHAP | Menu principal |

---

## Lancement

```bash
python -m http.server 8001
```
Ouvrez http://localhost:8001 et effectuez un rafraîchissement forcé (Ctrl+F5).