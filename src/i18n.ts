import { useSyncExternalStore } from "react";

export type Lang = "pt" | "en";
export const LANGS: Lang[] = ["pt", "en"];
const KEY = "rmt.lang";

const pt = {
  "nav.decks": "Decks",
  "nav.matchups": "Matchups",
  "lang.label": "Idioma",
  "common.export": "Exportar",
  "common.import": "Importar",
  "common.cancel": "Cancelar",
  "common.all": "Todos",

  "app.loadError": "Não foi possível carregar as cartas. Recarregue a página.",
  "app.loadingCards": "Carregando cartas...",
  "app.loadingData": "Carregando seus dados...",
  "app.fileTooBig": "Arquivo grande demais.",
  "app.invalidBackup": "Arquivo de backup inválido.",
  "app.confirmReplace": "Substituir todos os dados atuais pelo backup ({n} decks)?",
  "app.deleteFail": "Não foi possível excluir a conta.",
  "app.banner": "Há {n} deck(s) salvo(s) neste navegador (modo local).",
  "app.bannerSend": "Enviar para minha conta",
  "app.bannerIgnore": "Ignorar",
  "app.privacy":
    'Ao entrar, seus decks e anotações são salvos na nuvem (Supabase) e só você acessa. Guardamos apenas seu e-mail e ID de login. Use "Excluir conta" para apagar tudo.',

  "account.local": "Modo local",
  "account.google": "Entrar com Google",
  "account.loading": "Carregando...",
  "account.saving": "Salvando...",
  "account.saved": "Salvo na nuvem",
  "account.error": "Erro ao sincronizar",
  "account.retry": "Tentar de novo",
  "account.signOut": "Sair",
  "account.delete": "Excluir conta",
  "account.deleteConfirm": "Apagar sua conta e TODOS os seus dados na nuvem? Isso não pode ser desfeito.",
  "account.fallback": "conta",

  "section.main": "Main deck",
  "section.side": "Sideboard",
  "section.battlefields": "Battlefields",
  "section.runes": "Runes",

  "deck.select": "— selecione um deck —",
  "deck.new": "Novo deck",
  "deck.import": "Importar lista",
  "deck.rename": "Renomear",
  "deck.copy": "Copiar lista",
  "deck.delete": "Apagar",
  "deck.copied": "Lista copiada.",
  "deck.namePrompt": "Nome do deck:",
  "deck.newNamePrompt": "Novo nome:",
  "deck.deleteConfirm": 'Apagar "{name}" e suas matchups?',
  "deck.limit": "Limite de {n} decks.",
  "deck.empty": "Crie ou importe um deck para começar.",
  "deck.pickLegend": "Escolha a Legend do deck",
  "deck.cards": "Cartas",
  "deck.help":
    'Clique na carta adiciona ao main (o primeiro champion da Legend vira o Chosen Champion). Use "+ Side" para o sideboard. O pool só mostra cartas legais para a Legend.',
  "deck.changeLegend": "Trocar Legend (limpa o deck)",
  "deck.count": "{n}/{min}+ cartas",
  "deck.signatures": "Signatures {n}/{max}",
  "deck.legal": "Deck legal.",
  "deck.chosen": "Chosen Champion",
  "deck.chosenHint": "Clique num champion unit da Legend no pool.",
  "deck.autoRunes": "Auto 6/6",
  "deck.emptySection": "Vazio.",
  "deck.sideHint": 'Use "+ Side" no pool ou "→ Side" no main.',
  "deck.moveToSide": "Mover 1 para o sideboard",
  "deck.moveToMain": "Mover 1 para o main",
  "deck.toSide": "→ Side",
  "deck.toMain": "→ Main",
  "deck.pick": "Escolher",
  "deck.addMain": "+ Main",
  "deck.addSide": "+ Side",
  "deck.add": "+ Add",

  "block.dupBf": "Battlefield repetido.",
  "block.bf": "Já tem {n} battlefields.",
  "block.runes": "Já tem {n} runes.",
  "block.copies": "Limite de {n} cópias (main + side).",
  "block.sigs": "Limite de {n} Signatures.",
  "block.side": "Sideboard cheio ({n}).",

  "rule.noLegend": "Sem Legend.",
  "rule.noChampion": "Falta o Chosen Champion (champion unit com a tag da Legend).",
  "rule.champTag": "Chosen Champion {name} não tem a tag {tag}.",
  "rule.size": "Deck com {n} cartas (mínimo {min}, contando o Chosen Champion).",
  "rule.side": "Sideboard com {n} (máximo {max}).",
  "rule.runes": "Runes: {n}/{max} (exatamente {max}).",
  "rule.bf": "Battlefields: precisa de {max} diferentes (tem {n}).",
  "rule.unknown": "Carta desconhecida ({id}).",
  "rule.copies": "{name}: {n} cópias (máximo {max}, main + sideboard).",
  "rule.illegal": "{name} não é legal para a Legend (domínio/signature).",
  "rule.sigs": "{n} Signature cards (máximo {max} no total).",
  "rule.domain": "{name} fora do domínio da Legend.",

  "pool.search": "Buscar nome, texto ou tag...",
  "pool.kinds": "Tipo de interação",
  "kind.hidden": "Hidden",
  "kind.reaction": "Reaction",
  "kind.action": "Action",
  "pool.none": "Nenhuma carta encontrada.",
  "pool.showing": "Mostrando {n} de {total}. Refine a busca.",

  "import.title": "Importar lista (copia e cola)",
  "import.help":
    'Aceita o formato do riftbound.org / Piltover Archive (seções Legend, Chosen champion, Main deck, Battlefields, Runes, Sideboard), linhas "3 Nome" ou "3x Nome", com ou sem código (OGN-043/298), ou uma lista simples sem seções.',
  "import.name": "Nome do deck (opcional)",
  "import.defaultName": "Deck importado",
  "import.legend": "Legend",
  "import.champion": "Champion",
  "import.main": "Main",
  "import.side": "Side",
  "import.bf": "Battlefields",
  "import.runes": "Runes",
  "import.unresolved": "Não reconhecidas ({n}):",
  "import.btn": "Importar",
  "import.noLegend": "Nenhuma Legend reconhecida na lista.",
  "import.inferred": "Chosen Champion inferido: {name}.",

  "mu.empty": "Selecione um deck (com Legend definida) na aba Decks para usar os matchups.",
  "mu.myDeck": "Meu deck:",
  "mu.pdf": "Exportar PDF ({n})",
  "mu.pdfTitle": "Uma matchup por página, só as que têm informação",
  "mu.pdfBusy": "Gerando PDF...",
  "mu.pdfNone": "Nenhuma matchup com informações para exportar.",
  "mu.pdfFail": "Falha ao gerar o PDF.",
  "mu.opponent": "Oponente",
  "mu.change": "Trocar",
  "mu.close": "Fechar",
  "mu.filter": "Filtrar Legend...",
  "mu.games": "{n}j",
  "mu.score": "Placar:",
  "mu.win": "V",
  "mu.loss": "D",
  "mu.plan": "Plano de jogo",
  "mu.planPh": "Como jogar esse matchup, mulligan, side in/out...",
  "mu.notes": "Anotações",
  "mu.notesPh": "O que o oponente faz, cartas-chave, timings perigosos...",
  "mu.hidden": "Hidden ({n})",
  "mu.hiddenEmpty": "Nenhuma marcada. Clique numa carta abaixo para marcar em Hidden.",
  "mu.notePh": "Nota (ex: segura mana para isso no bf 2)",
  "mu.tricks": "Combat Tricks ({n})",
  "mu.tricksEmpty": "Nenhuma marcada. Clique numa carta abaixo para marcar em Combat Tricks.",
  "mu.tricksNotePh": "Nota (ex: +3 Might no combate, segura 2 energia)",
  "mu.autofill": "Autopreencher (+{n})",
  "mu.autofillDone": "Meta preenchido",
  "mu.autofillNone": "Sem comuns no meta",
  "mu.autofillTitle": "Adiciona as mais usadas em campeonatos ({n} decks via TopDeck.gg) sem apagar suas notas",
  "mu.autofillTitleNoSample": "Adiciona as cartas sugeridas do preset sem apagar suas notas",
  "mu.metaPctTitle": "Presente em {p}% dos decks de campeonato desta Legend (TopDeck.gg)",
  "mu.candidates": "Cartas do oponente ({d})",
  "mu.markTarget": "Clique marca:",
  "mu.targetHidden": "Hidden",
  "mu.targetTricks": "Combat Tricks",
  "mu.markHidden": "+ Hidden",
  "mu.unmarkHidden": "- Hidden",
  "mu.markTrick": "+ Trick",
  "mu.unmarkTrick": "- Trick",
  "mu.mark": "Marcar",
  "mu.unmark": "Remover",
  "mu.sideTitle": "Sideboard",
  "mu.sideOut": "Sai — Main deck (-{n})",
  "mu.sideIn": "Entra — Sideboard (+{n})",
  "mu.sideBalanced": "Balanceado ({n} ↔ {n})",
  "mu.sideUnbalanced": "Desbalanceado (-{out} / +{in})",
  "mu.sideClear": "Limpar",
  "mu.sideOutEmpty": "Nenhuma carta marcada para sair. Clique nas cartas do main deck abaixo.",
  "mu.sideInEmpty": "Nenhuma carta marcada para entrar. Clique nas cartas do sideboard abaixo.",
  "mu.sideMainPool": "Cartas do Main deck ({n})",
  "mu.sideSidePool": "Cartas do Sideboard ({n})",
  "mu.sideNoMain": "Seu main deck está vazio. Adicione cartas na aba Decks.",
  "mu.sideNoSide": "Seu sideboard está vazio. Adicione cartas ao sideboard na aba Decks.",
  "mu.sideNotePh": "Nota (ex: só no play, se ver remoção)",
  "mu.sideTakeOut": "-1 Sair",
  "mu.sideBringIn": "+1 Entrar",
  "mu.sideUndo": "Desfazer",
  "mu.sideNotInMain": "fora do main",
  "mu.sideNotInSide": "fora do side",
  "mu.sideExceeds": "só tem {n}",

  "pdf.matchup": "Matchup {i}/{n}",
  "pdf.cont": "continuacao",
  "pdf.vs": "vs {name}",
  "pdf.winrate": "Winrate {p}% ({n} jogos)",
  "pdf.plan": "Plano de jogo",
  "pdf.notes": "Anotacoes",
  "pdf.sideboard": "Sideboard (-{out} / +{in})",
  "pdf.sideOut": "Sai (Main deck)",
  "pdf.sideIn": "Entra (Sideboard)",
  "pdf.hidden": "Hidden ({n})",
  "pdf.tricks": "Combat Tricks ({n})",
  "pdf.note": "Nota: {s}",
  "pdf.page": "Pag. {n}",
  "pdf.file": "matchups",
  "pdf.locale": "pt-BR",
} as const;

export type Key = keyof typeof pt;

const en: Record<Key, string> = {
  "nav.decks": "Decks",
  "nav.matchups": "Matchups",
  "lang.label": "Language",
  "common.export": "Export",
  "common.import": "Import",
  "common.cancel": "Cancel",
  "common.all": "All",

  "app.loadError": "Could not load the cards. Reload the page.",
  "app.loadingCards": "Loading cards...",
  "app.loadingData": "Loading your data...",
  "app.fileTooBig": "File is too large.",
  "app.invalidBackup": "Invalid backup file.",
  "app.confirmReplace": "Replace all current data with the backup ({n} decks)?",
  "app.deleteFail": "Could not delete the account.",
  "app.banner": "{n} deck(s) are saved in this browser (local mode).",
  "app.bannerSend": "Upload to my account",
  "app.bannerIgnore": "Dismiss",
  "app.privacy":
    'When you sign in, your decks and notes are stored in the cloud (Supabase) and only you can access them. We only keep your email and login ID. Use "Delete account" to erase everything.',

  "account.local": "Local mode",
  "account.google": "Sign in with Google",
  "account.loading": "Loading...",
  "account.saving": "Saving...",
  "account.saved": "Saved to cloud",
  "account.error": "Sync error",
  "account.retry": "Retry",
  "account.signOut": "Sign out",
  "account.delete": "Delete account",
  "account.deleteConfirm": "Delete your account and ALL your cloud data? This cannot be undone.",
  "account.fallback": "account",

  "section.main": "Main deck",
  "section.side": "Sideboard",
  "section.battlefields": "Battlefields",
  "section.runes": "Runes",

  "deck.select": "— select a deck —",
  "deck.new": "New deck",
  "deck.import": "Import list",
  "deck.rename": "Rename",
  "deck.copy": "Copy list",
  "deck.delete": "Delete",
  "deck.copied": "List copied.",
  "deck.namePrompt": "Deck name:",
  "deck.newNamePrompt": "New name:",
  "deck.deleteConfirm": 'Delete "{name}" and its matchups?',
  "deck.limit": "Limit of {n} decks.",
  "deck.empty": "Create or import a deck to get started.",
  "deck.pickLegend": "Pick the deck's Legend",
  "deck.cards": "Cards",
  "deck.help":
    'Clicking a card adds it to the main deck (the first champion of the Legend becomes the Chosen Champion). Use "+ Side" for the sideboard. The pool only shows cards that are legal for the Legend.',
  "deck.changeLegend": "Change Legend (clears the deck)",
  "deck.count": "{n}/{min}+ cards",
  "deck.signatures": "Signatures {n}/{max}",
  "deck.legal": "Legal deck.",
  "deck.chosen": "Chosen Champion",
  "deck.chosenHint": "Click a champion unit of the Legend in the pool.",
  "deck.autoRunes": "Auto 6/6",
  "deck.emptySection": "Empty.",
  "deck.sideHint": 'Use "+ Side" in the pool or "→ Side" on the main deck.',
  "deck.moveToSide": "Move 1 to the sideboard",
  "deck.moveToMain": "Move 1 to the main deck",
  "deck.toSide": "→ Side",
  "deck.toMain": "→ Main",
  "deck.pick": "Pick",
  "deck.addMain": "+ Main",
  "deck.addSide": "+ Side",
  "deck.add": "+ Add",

  "block.dupBf": "Duplicate battlefield.",
  "block.bf": "You already have {n} battlefields.",
  "block.runes": "You already have {n} runes.",
  "block.copies": "Limit of {n} copies (main + side).",
  "block.sigs": "Limit of {n} Signatures.",
  "block.side": "Sideboard is full ({n}).",

  "rule.noLegend": "No Legend.",
  "rule.noChampion": "Missing Chosen Champion (a champion unit with the Legend's tag).",
  "rule.champTag": "Chosen Champion {name} does not have the {tag} tag.",
  "rule.size": "Deck has {n} cards (minimum {min}, counting the Chosen Champion).",
  "rule.side": "Sideboard has {n} (maximum {max}).",
  "rule.runes": "Runes: {n}/{max} (exactly {max}).",
  "rule.bf": "Battlefields: needs {max} different ones (has {n}).",
  "rule.unknown": "Unknown card ({id}).",
  "rule.copies": "{name}: {n} copies (maximum {max}, main + sideboard).",
  "rule.illegal": "{name} is not legal for the Legend (domain/signature).",
  "rule.sigs": "{n} Signature cards (maximum {max} in total).",
  "rule.domain": "{name} is outside the Legend's domains.",

  "pool.search": "Search name, text or tag...",
  "pool.kinds": "Interaction type",
  "kind.hidden": "Hidden",
  "kind.reaction": "Reaction",
  "kind.action": "Action",
  "pool.none": "No cards found.",
  "pool.showing": "Showing {n} of {total}. Narrow your search.",

  "import.title": "Import list (copy and paste)",
  "import.help":
    'Accepts the riftbound.org / Piltover Archive format (Legend, Chosen champion, Main deck, Battlefields, Runes, Sideboard sections), "3 Name" or "3x Name" lines, with or without a code (OGN-043/298), or a plain list without sections.',
  "import.name": "Deck name (optional)",
  "import.defaultName": "Imported deck",
  "import.legend": "Legend",
  "import.champion": "Champion",
  "import.main": "Main",
  "import.side": "Side",
  "import.bf": "Battlefields",
  "import.runes": "Runes",
  "import.unresolved": "Not recognized ({n}):",
  "import.btn": "Import",
  "import.noLegend": "No Legend recognized in the list.",
  "import.inferred": "Chosen Champion inferred: {name}.",

  "mu.empty": "Select a deck (with a Legend set) in the Decks tab to use matchups.",
  "mu.myDeck": "My deck:",
  "mu.pdf": "Export PDF ({n})",
  "mu.pdfTitle": "One matchup per page, only those with information",
  "mu.pdfBusy": "Generating PDF...",
  "mu.pdfNone": "No matchups with information to export.",
  "mu.pdfFail": "Failed to generate the PDF.",
  "mu.opponent": "Opponent",
  "mu.change": "Change",
  "mu.close": "Close",
  "mu.filter": "Filter Legend...",
  "mu.games": "{n}g",
  "mu.score": "Score:",
  "mu.win": "W",
  "mu.loss": "L",
  "mu.plan": "Game plan",
  "mu.planPh": "How to play this matchup, mulligan, side in/out...",
  "mu.notes": "Notes",
  "mu.notesPh": "What the opponent does, key cards, dangerous timings...",
  "mu.hidden": "Hidden ({n})",
  "mu.hiddenEmpty": "None marked. Click a card below to mark as Hidden.",
  "mu.notePh": "Note (e.g. holds mana for this at bf 2)",
  "mu.tricks": "Combat Tricks ({n})",
  "mu.tricksEmpty": "None marked. Click a card below to mark as a Combat Trick.",
  "mu.tricksNotePh": "Note (e.g. +3 Might in combat, holds 2 energy)",
  "mu.autofill": "Auto-fill (+{n})",
  "mu.autofillDone": "Meta filled",
  "mu.autofillNone": "None common in meta",
  "mu.autofillTitle": "Adds the most played cards from tournaments ({n} decks via TopDeck.gg) without removing your notes",
  "mu.autofillTitleNoSample": "Adds preset suggested cards without removing your notes",
  "mu.metaPctTitle": "Played in {p}% of tournament decks for this Legend (TopDeck.gg)",
  "mu.candidates": "Opponent's cards ({d})",
  "mu.markTarget": "Click marks:",
  "mu.targetHidden": "Hidden",
  "mu.targetTricks": "Combat Tricks",
  "mu.markHidden": "+ Hidden",
  "mu.unmarkHidden": "- Hidden",
  "mu.markTrick": "+ Trick",
  "mu.unmarkTrick": "- Trick",
  "mu.mark": "Mark",
  "mu.unmark": "Remove",
  "mu.sideTitle": "Sideboard",
  "mu.sideOut": "Out — Main deck (-{n})",
  "mu.sideIn": "In — Sideboard (+{n})",
  "mu.sideBalanced": "Balanced ({n} ↔ {n})",
  "mu.sideUnbalanced": "Unbalanced (-{out} / +{in})",
  "mu.sideClear": "Clear",
  "mu.sideOutEmpty": "No cards marked to take out. Click cards from your main deck below.",
  "mu.sideInEmpty": "No cards marked to bring in. Click cards from your sideboard below.",
  "mu.sideMainPool": "Main deck cards ({n})",
  "mu.sideSidePool": "Sideboard cards ({n})",
  "mu.sideNoMain": "Your main deck is empty. Add cards in the Decks tab.",
  "mu.sideNoSide": "Your sideboard is empty. Add cards to the sideboard in the Decks tab.",
  "mu.sideNotePh": "Note (e.g. only on the play, if they show removal)",
  "mu.sideTakeOut": "-1 Out",
  "mu.sideBringIn": "+1 In",
  "mu.sideUndo": "Undo",
  "mu.sideNotInMain": "not in main",
  "mu.sideNotInSide": "not in side",
  "mu.sideExceeds": "only {n} in deck",

  "pdf.matchup": "Matchup {i}/{n}",
  "pdf.cont": "continued",
  "pdf.vs": "vs {name}",
  "pdf.winrate": "Win rate {p}% ({n} games)",
  "pdf.plan": "Game plan",
  "pdf.notes": "Notes",
  "pdf.sideboard": "Sideboard (-{out} / +{in})",
  "pdf.sideOut": "Out (Main deck)",
  "pdf.sideIn": "In (Sideboard)",
  "pdf.hidden": "Hidden ({n})",
  "pdf.tricks": "Combat Tricks ({n})",
  "pdf.note": "Note: {s}",
  "pdf.page": "Page {n}",
  "pdf.file": "matchups",
  "pdf.locale": "en-US",
};

const dict: Record<Lang, Record<Key, string>> = { pt, en };

function detect(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* storage unavailable */
  }
  return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
}

let current: Lang = detect();
const listeners = new Set<() => void>();

function applyDocument() {
  if (typeof document !== "undefined") document.documentElement.lang = current === "pt" ? "pt-BR" : "en";
}
applyDocument();

export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* ignore */
  }
  applyDocument();
  listeners.forEach((l) => l());
}

export const getLang = () => current;

export type Params = Record<string, string | number>;

export function t(key: Key, params?: Params): string {
  const raw = dict[current][key] ?? dict.en[key] ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_m, name: string) => (name in params ? String(params[name]) : `{${name}}`));
}

export interface Msg {
  key: Key;
  params?: Params;
}
export const tm = (m: Msg) => t(m.key, m.params);

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang);
}
