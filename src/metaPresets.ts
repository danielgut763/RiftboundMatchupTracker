import { isLegalFor } from "./catalog";
import type { Card } from "./types";

/**
 * Presets de Hidden e Combat Tricks mais usados por Legend em torneios (TopDeck.gg).
 * Gerado a partir de 4228 decks de campeonatos (priorizando eventos pós-Radiance).
 *
 * Para editar manualmente, basta adicionar/remover nomes de cartas nas listas abaixo:
 * cada entrada aceita `"Nome da Carta"` ou `["Nome da Carta", percentualDeUso]`.
 */
export const META_PRESETS_UPDATED = "2026-12-23";
export const META_PRESETS_SOURCE = "TopDeck.gg";

export type PresetItem = string | readonly [name: string, pct: number];

export interface LegendPreset {
  sample?: number;
  hidden: readonly PresetItem[];
  combatTricks: readonly PresetItem[];
}

export const META_PRESETS: Record<string, LegendPreset> = {
  "Ahri, Nine-Tailed Fox": {
    sample: 7,
    hidden: [["Back Off", 57], ["Fox-Fire", 57], ["Temporal Breach", 57], ["Zhonya's Hourglass", 57], ["Block", 29], ["Emperor's Divide", 29], ["Wages of Pain", 29]],
    combatTricks: [["Discipline", 100], ["Stupefy", 86], ["Decree of Insight", 71], ["Defy", 71], ["Not So Fast", 71], ["Decree of Focus", 57], ["Hush", 57], ["Vilemaw", 57]],
  },
  "Akali, Rogue Assassin": {
    sample: 82,
    hidden: [["Back Off", 89], ["Mischievous Marai", 66], ["Block", 61], ["Zhonya's Hourglass", 61]],
    combatTricks: [["Defy", 100], ["Discipline", 100], ["Long Sword", 95], ["Not So Fast", 90], ["Decree of Focus", 87], ["Hush", 73], ["Against the Odds", 57], ["Sterak's Gage", 54]],
  },
  "Ambessa, Matriarch of War": {
    sample: 25,
    hidden: [["Kennen, Keeper of Balance", 68], ["Hidden Blade", 44]],
    combatTricks: [["Guttural Roar", 88], ["Punch First", 88], ["Salvage", 88], ["Rengar, Trophy Hunter", 84], ["Repulse", 84], ["Vi, Peacekeeper", 76], ["Tactical Retreat", 72], ["Unyielding Spirit", 44]],
  },
  "Annie, Dark Child": {
    sample: 3,
    hidden: [],
    combatTricks: [["Star-Crossed", 100], ["Flash", 67], ["Hard Bargain", 67], ["Inferna", 67], ["Lunar Boon", 67], ["Possession", 67], ["Rebuke", 67], ["Rengar, Pouncing", 67]],
  },
  "Azir, Emperor of the Sands": {
    sample: 56,
    hidden: [["Guards!", 98], ["Back Off", 96], ["Hidden Blade", 95], ["Kennen, Keeper of Balance", 41]],
    combatTricks: [["Deathgrip", 100], ["Defy", 100], ["Discipline", 100], ["Salvage", 95], ["Decree of Focus", 91], ["Vi, Peacekeeper", 91], ["Hush", 77], ["Battle Preparations", 71]],
  },
  "Darius, Hand of Noxus": {
    sample: 1,
    hidden: [["Hidden Blade", 100]],
    combatTricks: [["Grand Strategem", 100], ["Inferna", 100], ["Rally the Troops", 100], ["Salvage", 100], ["Vi, Peacekeeper", 100]],
  },
  "Diana, Scorn of the Moon": {
    sample: 77,
    hidden: [["Tideturner", 99], ["Switcheroo", 57], ["Bedeviling Stranger", 23]],
    combatTricks: [["Gust", 100], ["Moonfall", 100], ["Stupefy", 100], ["Ride The Wind", 99], ["Star-Crossed", 99], ["Hard Bargain", 97], ["An Offer You Can't Refuse", 95], ["Decree of Insight", 94]],
  },
  "Draven, Glorious Executioner": {
    sample: 37,
    hidden: [["Tideturner", 92], ["Switcheroo", 86], ["Evelynn, Entrancing", 81], ["Pyke, Returned", 46], ["Edge of Night", 41], ["Pyke, Dockside Butcher", 38]],
    combatTricks: [["Spinning Axe", 100], ["Rebuke", 86], ["Ride The Wind", 76], ["Star-Crossed", 76], ["Gust", 73], ["Cleave", 54], ["Against the Odds", 51], ["Blood Rush", 51]],
  },
  "Ekko, Boy Who Shattered Time": {
    sample: 49,
    hidden: [["Pyke, Dockside Butcher", 76], ["Temporal Breach", 63]],
    combatTricks: [["Stupefy", 96], ["Decree of Insight", 94], ["Shock Blast", 88], ["Ekko, Revolutionary", 86], ["Decree of Rage", 71], ["Bellows Breath", 57], ["Inferna", 53], ["Retreat", 45]],
  },
  "Evelynn, Agony's Embrace": {
    sample: 138,
    hidden: [["Evelynn, Entrancing", 99], ["Pyke, Returned", 95], ["Edge of Night", 93], ["Switcheroo", 91], ["Gutter Guardian", 90], ["Bedeviling Stranger", 83], ["Momentary Companion", 49], ["Tornado Warrior", 27]],
    combatTricks: [["Rengar, Trophy Hunter", 93], ["Punch First", 88], ["Star-Crossed", 88], ["Hold 'Em", 81], ["Gust", 79], ["An Offer You Can't Refuse", 68], ["Abandon", 41], ["Unyielding Spirit", 30]],
  },
  "Ezreal, Prodigal Explorer": {
    sample: 29,
    hidden: [["Wages of Pain", 100]],
    combatTricks: [["Bellows Breath", 100], ["Gust", 100], ["Star-Crossed", 100], ["Stupefy", 100], ["An Offer You Can't Refuse", 90], ["Kha'Zix, Mutating Horror", 79], ["Hard Bargain", 76], ["Decree of Insight", 41]],
  },
  "Fiora, Grand Duelist": {
    sample: 27,
    hidden: [["Hidden Blade", 26]],
    combatTricks: [["Riposte", 100], ["Punch First", 96], ["Rengar, Trophy Hunter", 85], ["Repulse", 85], ["Sacrifice", 85], ["Salvage", 74], ["Divining Shells", 41], ["Unyielding Spirit", 30]],
  },
  "Garen, Might of Demacia": {
    sample: 2,
    hidden: [["Here to Help", 50]],
    combatTricks: [["Decisive Strike", 100], ["For Demacia!", 50], ["Overt Operation", 50], ["Rally the Troops", 50]],
  },
  "Irelia, Blade Dancer": {
    sample: 82,
    hidden: [["Tideturner", 95], ["Edge of Night", 60], ["Switcheroo", 39], ["Zhonya's Hourglass", 29], ["Pyke, Returned", 21]],
    combatTricks: [["Defiant Dance", 100], ["Defy", 100], ["Discipline", 100], ["Star-Crossed", 94], ["Not So Fast", 91], ["Ride The Wind", 87], ["Gust", 78], ["Hush", 73]],
  },
  "Ivern, Green Father": {
    sample: 27,
    hidden: [["Back Off", 85], ["Hidden Blade", 85], ["Emperor's Divide", 70], ["Block", 41]],
    combatTricks: [["Defy", 100], ["Hush", 93], ["Discipline", 81], ["Vilemaw", 81], ["Not So Fast", 70], ["Janna, Savior", 63], ["Call to Glory", 56], ["Decree of Focus", 56]],
  },
  "Jarvan IV, Exemplar of Demacia": {
    sample: 40,
    hidden: [["Hidden Blade", 20]],
    combatTricks: [["Punch First", 100], ["Jarvan IV, Martial Paragon", 93], ["Call to Glory", 90], ["Rengar, Trophy Hunter", 88], ["Salvage", 83], ["Vi, Peacekeeper", 80], ["Nidalee, Cat Form", 73], ["Repulse", 70]],
  },
  "Jax, Grandmaster At Arms": {
    sample: 13,
    hidden: [["Zhonya's Hourglass", 38], ["Back Off", 31]],
    combatTricks: [["Counter Strike", 100], ["Defy", 100], ["Jax, Unmatched", 100], ["Punch First", 100], ["Not So Fast", 92], ["Discipline", 85], ["Rengar, Trophy Hunter", 85], ["Decree of Focus", 38]],
  },
  "Jayce, Defender of Tomorrow": {
    sample: 43,
    hidden: [["Temporal Breach", 60], ["Wages of Pain", 26]],
    combatTricks: [["Bellows Breath", 91], ["Flurry of Blades", 77], ["Clairvoyance", 67], ["Repulse", 56], ["Stupefy", 30], ["Show of Strength", 26]],
  },
  "Jhin, Virtuoso": {
    sample: 36,
    hidden: [["Consult the Past", 94], ["Temporal Breach", 67]],
    combatTricks: [["Stupefy", 86], ["Decree of Insight", 83], ["Frigid Touch", 67], ["Thermo Beam", 64], ["Downstage Dramatics", 56], ["Bellows Breath", 44], ["Decree of Rage", 44]],
  },
  "Jinx, Loose Cannon": {
    sample: 3,
    hidden: [],
    combatTricks: [["Cleave", 67], ["Gust", 67], ["Hard Bargain", 67], ["Star-Crossed", 67]],
  },
  "K'Sante, Pride of Nazumah": {
    sample: 32,
    hidden: [["Block", 63], ["Back Off", 41], ["Zhonya's Hourglass", 41]],
    combatTricks: [["Defy", 100], ["Discipline", 97], ["Punch First", 97], ["Hush", 84], ["Ntofo Strikes", 81], ["Not So Fast", 78], ["Rengar, Trophy Hunter", 72], ["Decree of Focus", 56]],
  },
  "Kai'Sa, Daughter of the Void": {
    sample: 182,
    hidden: [["Temporal Breach", 91]],
    combatTricks: [["Stupefy", 100], ["Bellows Breath", 99], ["Hextech Ray", 99], ["Smoke Screen", 99], ["Decree of Insight", 92], ["Decree of Rage", 70], ["Lost to the Sands", 58], ["Thermo Beam", 49]],
  },
  "Kennen, Heart of the Tempest": {
    sample: 151,
    hidden: [["Switcheroo", 94], ["Bedeviling Stranger", 83], ["Tideturner", 68], ["Edge of Night", 43], ["Tornado Warrior", 42]],
    combatTricks: [["Star-Crossed", 99], ["Gust", 98], ["Ride The Wind", 93], ["An Offer You Can't Refuse", 90], ["Rebuke", 87], ["Hard Bargain", 74], ["Abandon", 62], ["Flash", 60]],
  },
  "Kha'Zix, Voidreaver": {
    sample: 50,
    hidden: [["Switcheroo", 86], ["Bedeviling Stranger", 48], ["Tideturner", 46], ["Evelynn, Entrancing", 44], ["Edge of Night", 28]],
    combatTricks: [["Kha'Zix, Mutating Horror", 100], ["Punch First", 100], ["Rengar, Trophy Hunter", 98], ["Star-Crossed", 98], ["Gust", 86], ["An Offer You Can't Refuse", 80], ["Unyielding Spirit", 64], ["Zed, Without a Sound", 64]],
  },
  "LeBlanc, Deceiver": {
    sample: 91,
    hidden: [["Hidden Blade", 80], ["Kennen, Keeper of Balance", 38]],
    combatTricks: [["Salvage", 91], ["Vi, Peacekeeper", 91], ["Deathgrip", 85], ["Sacrifice", 85], ["Decree of Insight", 70], ["Bellows Breath", 59]],
  },
  "Lee Sin, Blind Monk": {
    sample: 2,
    hidden: [["Back Off", 50], ["Block", 50], ["Here to Help", 50], ["Zhonya's Hourglass", 50]],
    combatTricks: [["Defy", 100], ["Punch First", 100], ["Unyielding Spirit", 100], ["Discipline", 50], ["En Garde", 50], ["Meditation", 50], ["Not So Fast", 50], ["Rengar, Trophy Hunter", 50]],
  },
  "Leona, Radiant Dawn": {
    sample: 11,
    hidden: [["Back Off", 100], ["Kennen, Keeper of Balance", 91], ["Zhonya's Hourglass", 82], ["Hidden Blade", 27]],
    combatTricks: [["Call to Glory", 91], ["Defy", 91], ["Vi, Peacekeeper", 91], ["Discipline", 82], ["Salvage", 82], ["Zenith Blade", 82], ["Not So Fast", 73], ["Hush", 55]],
  },
  "Lillia, Bashful Bloom": {
    sample: 97,
    hidden: [["Smoke and Mirrors", 96], ["Back Off", 29], ["Consult the Past", 20]],
    combatTricks: [["Defy", 100], ["Discipline", 100], ["Stupefy", 96], ["Decree of Insight", 90], ["Lilting Lullaby", 85], ["Battle Preparations", 82], ["Decree of Focus", 76], ["En Garde", 69]],
  },
  "Lucian, Purifier": {
    sample: 28,
    hidden: [],
    combatTricks: [["Relentless Pursuit", 100], ["Long Sword", 93], ["Punch First", 93], ["Unyielding Spirit", 57], ["Repulse", 46]],
  },
  "Lux, Lady of Luminosity": {
    sample: 6,
    hidden: [["Wages of Pain", 100], ["Hidden Blade", 33], ["Temporal Breach", 33]],
    combatTricks: [["Salvage", 83], ["Drag Under", 67], ["Stupefy", 67], ["Falling Comet", 50], ["Bellows Breath", 33], ["Clairvoyance", 33], ["Decree of Insight", 33], ["Imperial Decree", 33]],
  },
  "Master Yi, Wuju Bladesman": {
    sample: 74,
    hidden: [["Zhonya's Hourglass", 41], ["Back Off", 31], ["Elnuk Herd", 27]],
    combatTricks: [["Defy", 100], ["Discipline", 100], ["Punch First", 100], ["Rengar, Trophy Hunter", 100], ["En Garde", 95], ["Decree of Focus", 81], ["Alpha Strike", 78], ["Hush", 70]],
  },
  "Master Yi, Wuju Master": {
    sample: 43,
    hidden: [["Back Off", 95], ["Emperor's Divide", 77], ["Zhonya's Hourglass", 47], ["Elnuk Herd", 40]],
    combatTricks: [["Defy", 100], ["Discipline", 100], ["Alpha Strike", 98], ["Punch First", 98], ["Grim Resolve", 93], ["Not So Fast", 77], ["Decree of Focus", 74], ["Unyielding Spirit", 56]],
  },
  "Mel, Soul's Reflection": {
    sample: 37,
    hidden: [["Switcheroo", 78], ["Tideturner", 41]],
    combatTricks: [["Rebuttal", 100], ["Star-Crossed", 100], ["Stupefy", 97], ["An Offer You Can't Refuse", 92], ["Shock Blast", 86], ["Gust", 84], ["Decree of Insight", 81], ["Smoke Screen", 73]],
  },
  "Miss Fortune, Bounty Hunter": {
    sample: 7,
    hidden: [],
    combatTricks: [["Ride The Wind", 71], ["Bullet Time", 57], ["Punch First", 57], ["An Offer You Can't Refuse", 43], ["Flurry of Blades", 43], ["Grim Resolve", 43], ["Gust", 43], ["Hard Bargain", 43]],
  },
  "Mordekaiser, Iron Revenant": {
    sample: 85,
    hidden: [["Hidden Blade", 68], ["Pyke, Dockside Butcher", 25]],
    combatTricks: [["Salvage", 80], ["Vi, Peacekeeper", 79], ["Long Sword", 75], ["Imperial Decree", 61], ["Decree of Rage", 52], ["Shen, Kinkou", 48], ["Rengar, Pouncing", 35], ["Thermo Beam", 34]],
  },
  "Nasus, Curator of the Sands": {
    sample: 102,
    hidden: [["Temporal Breach", 94], ["Back Off", 59]],
    combatTricks: [["Defy", 100], ["Bellows Breath", 99], ["Find Your Center", 96], ["Discipline", 89], ["Not So Fast", 88], ["Decree of Insight", 86], ["Hush", 86], ["Stupefy", 74]],
  },
  "Orianna, Lady of Clockwork": {
    sample: 83,
    hidden: [["Back Off", 53], ["Zhonya's Hourglass", 31], ["Consult the Past", 24]],
    combatTricks: [["Defy", 99], ["Discipline", 96], ["Cloth Armor", 92], ["Decree of Insight", 90], ["Not So Fast", 86], ["Decree of Focus", 81], ["Hush", 78], ["Sterak's Gage", 65]],
  },
  "Ornn, Fire Below the Mountain": {
    sample: 40,
    hidden: [],
    combatTricks: [["Defy", 98], ["Sterak's Gage", 95], ["Decree of Focus", 88], ["Decree of Insight", 83], ["Cloth Armor", 78], ["Hush", 70], ["Not So Fast", 68]],
  },
  "Poppy, Keeper of the Hammer": {
    sample: 28,
    hidden: [["Kennen, Keeper of Balance", 61], ["Hidden Blade", 36]],
    combatTricks: [["Punch First", 93], ["Keeper's Verdict", 86], ["Repulse", 86], ["Rengar, Trophy Hunter", 82], ["Grim Resolve", 79], ["Vi, Peacekeeper", 68], ["Salvage", 61], ["Unyielding Spirit", 39]],
  },
  "Pyke, Bloodharbor Ripper": {
    sample: 37,
    hidden: [["Pyke, Dockside Butcher", 95], ["Switcheroo", 51], ["Tideturner", 41], ["Bedeviling Stranger", 24]],
    combatTricks: [["Star-Crossed", 92], ["Gust", 76], ["Lost to the Sands", 68], ["Void Seeker", 57], ["Decree of Rage", 49], ["Hard Bargain", 46], ["Cleave", 43], ["Abandon", 41]],
  },
  "Rek'sai, Void Burrower": {
    sample: 63,
    hidden: [["Hidden Blade", 29], ["Pyke, Dockside Butcher", 21]],
    combatTricks: [["Inferna", 97], ["Imperial Decree", 92], ["Salvage", 79], ["Rengar, Pouncing", 60], ["Blood Rush", 46], ["Long Sword", 46], ["Decree of Rage", 43], ["Cleave", 41]],
  },
  "Renata Glasc, Chem-Baroness": {
    sample: 6,
    hidden: [["Hidden Blade", 100], ["Hostile Takeover", 100], ["Kennen, Keeper of Balance", 83], ["Wages of Pain", 83], ["Temporal Breach", 33]],
    combatTricks: [["Salvage", 100], ["Bellows Breath", 83], ["Cloth Armor", 83], ["Decree of Insight", 83], ["Ki Barrier", 67], ["Stupefy", 67], ["Vi, Peacekeeper", 50], ["Deathgrip", 33]],
  },
  "Renekton, Butcher of the Sands": {
    sample: 21,
    hidden: [["Pyke, Dockside Butcher", 48], ["Mischievous Marai", 33]],
    combatTricks: [["Punch First", 100], ["Rengar, Trophy Hunter", 81], ["Inferna", 71], ["Decree of Rage", 67], ["Nidalee, Cat Form", 67], ["Long Sword", 48], ["Repulse", 38], ["Thermo Beam", 38]],
  },
  "Rengar, Pridestalker": {
    sample: 114,
    hidden: [["Elnuk Herd", 84], ["Pyke, Dockside Butcher", 72]],
    combatTricks: [["Rengar, Trophy Hunter", 100], ["Thrill of the Hunt", 100], ["Grim Apothecary", 99], ["Punch First", 99], ["Nidalee, Cat Form", 97], ["Inferna", 96]],
  },
  "Riven, The Exile": {
    sample: 262,
    hidden: [["Bedeviling Stranger", 97], ["Tideturner", 92], ["Switcheroo", 85], ["Zhonya's Hourglass", 76], ["Evelynn, Entrancing", 20]],
    combatTricks: [["Defy", 100], ["Discipline", 96], ["Star-Crossed", 94], ["Gust", 92], ["An Offer You Can't Refuse", 90], ["Rebuke", 90], ["Decree of Focus", 85], ["Not So Fast", 82]],
  },
  "Rumble, Mechanized Menace": {
    sample: 21,
    hidden: [["Temporal Breach", 67], ["Consult the Past", 43]],
    combatTricks: [["Stupefy", 90], ["Against the Odds", 81], ["Cloth Armor", 81], ["Decree of Insight", 76], ["Long Sword", 57], ["Thermo Beam", 48], ["Bellows Breath", 43], ["Cleave", 43]],
  },
  "Seraphine, Starry-Eyed Songstress": {
    sample: 59,
    hidden: [["Hidden Blade", 80], ["Wages of Pain", 53], ["Kennen, Keeper of Balance", 20]],
    combatTricks: [["Bellows Breath", 92], ["Imperial Decree", 88], ["Salvage", 86], ["Decree of Insight", 78], ["Stupefy", 58], ["Eclipse", 37], ["Vi, Peacekeeper", 27]],
  },
  "Sett, The Boss": {
    sample: 27,
    hidden: [["Hidden Blade", 22]],
    combatTricks: [["Call to Glory", 100], ["Punch First", 100], ["Vi, Peacekeeper", 96], ["Rengar, Trophy Hunter", 89], ["Repulse", 89], ["Salvage", 63], ["Nidalee, Cat Form", 33], ["Unyielding Spirit", 26]],
  },
  "Shen, Eye of Twilight": {
    sample: 25,
    hidden: [["Back Off", 80], ["Hidden Blade", 76], ["Disciple of Shen", 60], ["Emperor's Divide", 56], ["Kennen, Keeper of Balance", 48], ["Block", 28], ["Zhonya's Hourglass", 24]],
    combatTricks: [["Defy", 100], ["Discipline", 100], ["Not So Fast", 92], ["Salvage", 88], ["Decree of Focus", 72], ["Hush", 72], ["Shen, Kinkou", 68], ["Ki Barrier", 60]],
  },
  "Sivir, Battle Mistress": {
    sample: 10,
    hidden: [["Switcheroo", 20], ["Tideturner", 20]],
    combatTricks: [["Gust", 90], ["Punch First", 80], ["Lunar Boon", 70], ["Ride The Wind", 70], ["Flurry of Blades", 60], ["Hard Bargain", 60], ["Repulse", 40], ["Heedless Resurrection", 30]],
  },
  "Teemo, Swift Scout": {
    sample: 8,
    hidden: [["Teemo, Strategist", 100], ["Consult the Past", 88], ["Temporal Breach", 88], ["Sprite Call", 75], ["Switcheroo", 75], ["Teemo, Scout", 63], ["Tideturner", 63], ["Wages of Pain", 50]],
    combatTricks: [["Star-Crossed", 75], ["Acceptable Losses", 63], ["Decree of Insight", 63], ["Gust", 63], ["Abandon", 50], ["Existential Dread", 38], ["Hard Bargain", 25], ["Rebuke", 25]],
  },
  "Vex, Gloomist": {
    sample: 141,
    hidden: [["Switcheroo", 97], ["Bedeviling Stranger", 96], ["Back Off", 87], ["Tornado Warrior", 75], ["Evelynn, Entrancing", 62], ["Tideturner", 56], ["Edge of Night", 45], ["Pyke, Returned", 45]],
    combatTricks: [["Defy", 100], ["Star-Crossed", 96], ["Discipline", 92], ["Hush", 90], ["Decree of Focus", 87], ["Gust", 85], ["Not So Fast", 79], ["Rebuke", 79]],
  },
  "Vi, Piltover Enforcer": {
    sample: 35,
    hidden: [["Hidden Blade", 97], ["Kennen, Keeper of Balance", 86], ["Pyke, Dockside Butcher", 86]],
    combatTricks: [["Vi, Peacekeeper", 100], ["Salvage", 94], ["Long Sword", 91], ["Deathgrip", 83], ["Cleave", 60], ["Decree of Rage", 49], ["Grim Apothecary", 46], ["Rengar, Pouncing", 46]],
  },
  "Viktor, Herald of the Arcane": {
    sample: 38,
    hidden: [["Hidden Blade", 97], ["Wages of Pain", 82], ["Kennen, Keeper of Balance", 58], ["Facebreaker", 50], ["Temporal Breach", 21]],
    combatTricks: [["Salvage", 100], ["Bellows Breath", 97], ["Imperial Decree", 97], ["Stupefy", 95], ["Decree of Insight", 89], ["Vi, Peacekeeper", 58], ["Eclipse", 50], ["Blood Money", 45]],
  },
  "Volibear, Relentless Storm": {
    sample: 12,
    hidden: [],
    combatTricks: [["Sky Splitter", 100], ["Challenge", 83], ["Punch First", 75], ["Rengar, Trophy Hunter", 75], ["Repulse", 67], ["Thermo Beam", 67], ["Show of Strength", 50], ["Flurry of Blades", 42]],
  },
  "Yasuo, Unforgiven": {
    sample: 2,
    hidden: [["Switcheroo", 100], ["Tideturner", 100], ["Bedeviling Stranger", 50], ["Edge of Night", 50], ["Pyke, Returned", 50], ["Tornado Warrior", 50]],
    combatTricks: [["An Offer You Can't Refuse", 100], ["Decree of Focus", 100], ["Defy", 100], ["Discipline", 100], ["Gust", 100], ["Hush", 100], ["Last Breath", 100], ["Ride The Wind", 100]],
  },
  "Zed, Master of Shadows": {
    sample: 28,
    hidden: [["Switcheroo", 71], ["Bedeviling Stranger", 61], ["Tideturner", 57], ["Bushwhack", 21]],
    combatTricks: [["Star-Crossed", 96], ["Gust", 82], ["Zed, Without a Sound", 75], ["Rebuke", 71], ["Ride The Wind", 71], ["An Offer You Can't Refuse", 68], ["Abandon", 61], ["Hard Bargain", 54]],
  },
  "Ziggs, Hexplosives Expert": {
    sample: 26,
    hidden: [["Switcheroo", 23]],
    combatTricks: [["Star-Crossed", 92], ["Acceptable Losses", 65], ["Decree of Rage", 65], ["An Offer You Can't Refuse", 62], ["Gust", 58], ["Hard Bargain", 46], ["Ride The Wind", 31], ["Void Seeker", 31]],
  },
};

const norm = (s: string) => s.toLowerCase().replace(/['’]/g, "'").replace(/\s+/g, " ").trim();

export interface ResolvedPresetCard {
  card: Card;
  pct: number | null;
}

export interface ResolvedLegendPreset {
  sample: number | null;
  hidden: ResolvedPresetCard[];
  combatTricks: ResolvedPresetCard[];
}

export function getLegendPreset(legend: Card | null, cards: Card[]): ResolvedLegendPreset | null {
  if (!legend) return null;
  const raw = META_PRESETS[legend.name];
  if (!raw) return null;
  const byName = new Map<string, Card>();
  for (const c of cards) {
    if (c.type === "Legend" || c.type === "Rune" || c.type === "Battlefield") continue;
    if (!isLegalFor(c, legend)) continue;
    byName.set(norm(c.name), c);
  }
  const resolveList = (items: readonly PresetItem[]): ResolvedPresetCard[] => {
    const out: ResolvedPresetCard[] = [];
    const seen = new Set<string>();
    for (const item of items) {
      const [name, pct] = typeof item === "string" ? [item, null] : item;
      const card = byName.get(norm(name));
      if (!card || seen.has(card.oracleId)) continue;
      seen.add(card.oracleId);
      out.push({ card, pct });
    }
    return out;
  };
  return {
    sample: raw.sample ?? null,
    hidden: resolveList(raw.hidden),
    combatTricks: resolveList(raw.combatTricks),
  };
}
