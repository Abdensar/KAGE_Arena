const I18N = {
  lang: "fr",
  dict: {
    fr: {
      "ui.lang": "FR",
      "ui.soundOn": "SON : ACTIVÉ",
      "ui.soundOff": "SON : COUPÉ",
      "menu.title": "LA VOIE DE KANEKI",
      "menu.story1": "Un samouraï solitaire marche sur le chemin des ombres.",
      "menu.story2": "Trois zones vous séparent du Shogun.",
      "menu.story3": "",
      "menu.story4": "Zone 1 — Cour de Village : 3 vagues, 3 otages, 2 Sensei.",
      "menu.story5": "Zone 2 — Abords de Bambou : 4 vagues, 4 otages, 1 Sensei.",
      "menu.story6": "Zone 3 — Sanctuaire Cramoisi : le Shogun vous attend.",
      "menu.story7": "",
      "menu.story8": "Libérez les otages. Vainquez tous les gardes. Trouvez le Sensei.",
      "menu.story9": "Alors seulement, la voie s'ouvrira.",
      "menu.controls1": "WASD déplacer   ·   K attaquer   ·   J parer   ·   E interagir   ·   R enregistrer",
      "menu.controls2": "V : Debug   ·   P : Pause   ·   ENTRÉE : Commencer",
      "menu.debugOn": "[MODE DEBUG ACTIVÉ]",
      "transition.continue": "Appuyez sur ENTRÉE pour continuer",
      "transition.next": "Suivant : ",
      "transition.zone1": "ZONE 1 TERMINÉE — Le Sensei vous soigne (+30 PV)\nHistoire : Le village est sauf, mais la route du nord mène aux bambous.",
      "transition.zone2": "ZONE 2 TERMINÉE — Sensei : Le Shogun vous attend\nHistoire : La forêt de bambous laisse place au sanctuaire. La bataille finale commence.",
      "victory.title": "VICTOIRE",
      "victory.subtitle": "Le Shogun est tombé.",
      "victory.score": "Score : ",
      "victory.guards": "Gardes vaincus au total : ",
      "victory.restart": "Appuyez sur ENTRÉE pour revenir à La Voie de Kaneki",
      "victory.epi1": "« Le Shogun est tombé », proclament les anciens.",
      "victory.epi2": "Pourtant, la voie reste incertaine.",
      "victory.epi3": "Votre voyage a traversé trois zones.",
      "victory.epi4": "Zone 1 : Cour de Village — où vous avez appris",
      "victory.epi5": "  la voie du samouraï et sauvé les innocents.",
      "victory.epi6": "Zone 2 : Abords de Bambou — où vous avez affûté",
      "victory.epi7": "  vos talents et gagné la confiance du Sensei.",
      "victory.epi8": "Zone 3 : Sanctuaire Cramoisi — où le Shogun est tombé.",
      "victory.epi9": "",
      "victory.epi10": "Mais de nouvelles menaces s'agitent dans l'ombre.",
      "victory.epi11": "Votre entraînement n'est jamais vraiment terminé.",
      "gameover.title": "PARTIE TERMINÉE",
      "gameover.stats": "Score {score}   ·   Vague {wave}",
      "gameover.restart": "Appuyez sur ENTRÉE pour recommencer la zone",
      "pause.title": "EN PAUSE",
      "pause.resume": "Reprendre : R / P",
      "pause.restart": "Recommencer la zone : M",
      "pause.menu": "Menu principal : ÉCHAP",
      "msg.paused": "En pause",
      "msg.resuming": "Reprise...",
      "msg.hostageRescued": "Otage libéré !",
      "msg.senseiHealed": "Le Sensei vous soigne +30 PV",
      "msg.zoneWave": "ZONE {zone} — VAGUE {wave} / {total}",
      "msg.victory": "VICTOIRE",
      "prompt.rescue": "Appuyez sur E pour libérer",
      "prompt.talk": "Appuyez sur E pour parler",
      "dialogue.village": "Sensei : Cherchez l'équilibre en vous. Le village veille sur la voie.",
      "dialogue.bamboo": "Sensei : Le bambou plie mais ne rompt pas. Votre entraînement continue.",
      "dialogue.shrine": "Sensei : Le Shogun vous attend. Votre épreuve finale commence ici.",
      "dialogue.default": "Sensei : Cherchez l'équilibre en vous.",
      "dialogue.zone1clear": "Sensei : Votre route continue vers les Abords de Bambou. Libérez les otages et trouvez le Sensei.",
      "dialogue.zone2clear": "Sensei : Le Shogun vous attend au Sanctuaire Cramoisi. Votre entraînement touche à sa fin.",
      "zone.village": "Cour de Village",
      "zone.bamboo": "Abords de Bambou",
      "zone.shrine": "Sanctuaire Cramoisi",
      "hud.hp": "PV",
      "hud.posture": "POSTURE",
      "hud.wave": "VAGUE {n}",
      "hud.score": "SCORE {n}",
      "hud.hidden": "CACHÉ",
      "hud.bossHp": "PV du Boss",
      "hud.victory": "VICTOIRE",
      "hud.gameOver": "PARTIE TERMINÉE",
      "hud.restart": "Appuyez sur ENTRÉE pour recommencer"
    },
    en: {
      "ui.lang": "EN",
      "ui.soundOn": "SOUND: ON",
      "ui.soundOff": "SOUND: OFF",
      "menu.title": "KANEKI'S PATH",
      "menu.story1": "A lone samurai walks the path of shadows.",
      "menu.story2": "Three zones stand between you and the Shogun.",
      "menu.story3": "",
      "menu.story4": "Zone 1 — Village Courtyard: 3 waves, 3 hostages, 2 Sensei.",
      "menu.story5": "Zone 2 — Bamboo Outskirts: 4 waves, 4 hostages, 1 Sensei.",
      "menu.story6": "Zone 3 — Crimson Shrine: The Shogun awaits.",
      "menu.story7": "",
      "menu.story8": "Rescue hostages. Defeat all guards. Seek the Sensei.",
      "menu.story9": "Only then the path forward opens.",
      "menu.controls1": "WASD move   ·   K attack   ·   J parry   ·   E interact   ·   R record",
      "menu.controls2": "V: Debug toggle   ·   P: Pause   ·   ENTER: Begin journey",
      "menu.debugOn": "[DEBUG MODE ON]",
      "transition.continue": "Press ENTER to continue",
      "transition.next": "Next: ",
      "transition.zone1": "ZONE 1 CLEARED — Sensei heals you (+30 HP)\nStory: The village is safe, but the path north leads to bamboo.",
      "transition.zone2": "ZONE 2 CLEARED — Sensei: The Shogun awaits\nStory: The bamboo forest gives way to the shrine. The final battle begins.",
      "victory.title": "VICTORY",
      "victory.subtitle": "The Shogun has fallen.",
      "victory.score": "Score: ",
      "victory.guards": "Total guards defeated: ",
      "victory.restart": "Press ENTER to return to Kaneki's Path",
      "victory.epi1": "\"The Shogun has fallen,\" the elders proclaim.",
      "victory.epi2": "Yet the path ahead remains uncertain.",
      "victory.epi3": "Your journey has spanned three zones.",
      "victory.epi4": "Zone 1: Village Courtyard - where you learned",
      "victory.epi5": "  the ways of the samurai and rescued the innocent.",
      "victory.epi6": "Zone 2: Bamboo Outskirts - where you honed",
      "victory.epi7": "  your skills and earned the Sensei's trust.",
      "victory.epi8": "Zone 3: Crimson Shrine - where the Shogun fell.",
      "victory.epi9": "",
      "victory.epi10": "But new threats may stir in the shadows.",
      "victory.epi11": "Your training is never truly complete.",
      "gameover.title": "GAME OVER",
      "gameover.stats": "Score {score}   ·   Wave {wave}",
      "gameover.restart": "Press ENTER to restart zone",
      "pause.title": "PAUSED",
      "pause.resume": "Resume: R / P",
      "pause.restart": "Restart zone: M",
      "pause.menu": "Main menu: ESC",
      "msg.paused": "Paused",
      "msg.resuming": "Resuming...",
      "msg.hostageRescued": "Hostage rescued!",
      "msg.senseiHealed": "Sensei healed +30 HP",
      "msg.zoneWave": "ZONE {zone} — WAVE {wave} / {total}",
      "msg.victory": "VICTORY",
      "prompt.rescue": "Press E to rescue",
      "prompt.talk": "Press E to talk",
      "dialogue.village": "Sensei: Seek balance within. The village watches over the path ahead.",
      "dialogue.bamboo": "Sensei: The bamboo bends but does not break. Your training continues.",
      "dialogue.shrine": "Sensei: The Shogun awaits. Your final test begins here.",
      "dialogue.default": "Sensei: Seek balance within.",
      "dialogue.zone1clear": "Sensei: Your path continues to Bamboo Outskirts. Rescue hostages and find the Sensei.",
      "dialogue.zone2clear": "Sensei: The Shogun awaits at Crimson Shrine. Your training is nearly complete.",
      "zone.village": "Village Courtyard",
      "zone.bamboo": "Bamboo Outskirts",
      "zone.shrine": "Crimson Shrine",
      "hud.hp": "HP",
      "hud.posture": "POSTURE",
      "hud.wave": "WAVE {n}",
      "hud.score": "SCORE {n}",
      "hud.hidden": "HIDDEN",
      "hud.bossHp": "Boss HP",
      "hud.victory": "VICTORY",
      "hud.gameOver": "GAME OVER",
      "hud.restart": "Press ENTER to restart"
    }
  },
  zoneKeys: {
    "Village Courtyard": "zone.village",
    "Bamboo Outskirts": "zone.bamboo",
    "Crimson Shrine": "zone.shrine"
  },
  init() {
    try {
      const saved = localStorage.getItem("kage-lang");
      this.lang = saved === "en" ? "en" : "fr";
    } catch (e) {
      this.lang = "fr";
    }
  },
  set(lang) {
    this.lang = lang === "en" ? "en" : "fr";
    try {
      localStorage.setItem("kage-lang", this.lang);
    } catch (e) {
      void e;
    }
  },
  toggle() {
    this.set(this.lang === "fr" ? "en" : "fr");
  },
  t(key, vars) {
    const table = this.dict[this.lang] || this.dict.fr;
    let text = table[key];
    if (text === undefined) text = this.dict.en[key];
    if (text === undefined) text = key;
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, (m, name) => (vars[name] !== undefined ? vars[name] : m));
    }
    return text;
  },
  zoneName(name) {
    const key = this.zoneKeys[name];
    return key ? this.t(key) : name;
  }
};

function t(key, vars) {
  return I18N.t(key, vars);
}

I18N.init();
