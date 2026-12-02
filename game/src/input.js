// Mouse + keyboard input: tools, seeds, beds, panels, breeding bar and screens.
import { ALL_CROPS, PLOT_COUNT, TOOLS, UPGRADES, VIEW_H, VIEW_W, plotRect } from './config.js';
import { ui } from './render.js';

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i++) {
    if (inRect(x, y, plotRect(i))) return i;
  }
  return -1;
}

export function attachInput(canvas, state, actions) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (ev) => {
    const p = toGame(ev);
    state.hoverPlot = state.screen === 'play' && !state.paused && !state.helpOpen ? plotAt(p.x, p.y) : -1;
    if (state.hoverPlot >= 0) {
      state.cursorPlot = state.hoverPlot;
      state.gardenerPlot = state.hoverPlot;
    }
  });

  canvas.addEventListener('mouseleave', () => { state.hoverPlot = -1; });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  canvas.addEventListener('wheel', (ev) => {
    if (state.screen !== 'play') return;
    ev.preventDefault();
    actions.cycleSeed(ev.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  canvas.addEventListener('mousedown', (ev) => {
    const p = toGame(ev);
    actions.userGesture();
    if (ev.button === 2) { actions.cycleTool(); return; }
    if (ev.button !== 0) return;
    handleClick(state, actions, p.x, p.y);
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) ev.preventDefault();
    actions.userGesture();
    if (key === 'm' || key === 'M') { actions.toggleMute(); return; }
    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') actions.startGame();
      return;
    }
    if (state.screen === 'summary') {
      if (key === 'Enter' || key === ' ') actions.closeSummary();
      return;
    }
    if (state.screen === 'win' || state.screen === 'yearend') {
      if (key === 'Enter') actions.playAgain();
      if (key === 'n' || key === 'N') actions.continueEndless();
      return;
    }
    if (key === 'h' || key === 'H') { actions.toggleHelp(); return; }
    if (key === 'p' || key === 'P' || key === 'Escape') {
      if (state.helpOpen) actions.toggleHelp();
      else actions.togglePause();
      return;
    }
    if (state.paused || state.helpOpen) {
      if (key === 'Enter') actions.togglePause();
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) { actions.setTool(tool.id); return; }
    if (key === 'q' || key === 'Q') { actions.cycleSeed(-1); return; }
    if (key === 'e' || key === 'E') { actions.cycleSeed(1); return; }
    if (key === 'b' || key === 'B') { actions.breed(); return; }
    if (key === ' ') { actions.endDay(); return; }
    if (key === 'ArrowLeft') actions.moveCursor(-1, 0);
    else if (key === 'ArrowRight') actions.moveCursor(1, 0);
    else if (key === 'ArrowUp') actions.moveCursor(0, -1);
    else if (key === 'ArrowDown') actions.moveCursor(0, 1);
    else if (key === 'Enter') actions.applyToolAt(state.cursorPlot);
  });
}

function handleClick(state, actions, x, y) {
  if (state.helpOpen) {
    if (inRect(x, y, ui.resume)) actions.toggleHelp();
    return;
  }
  if (state.screen === 'title') {
    if (inRect(x, y, ui.start)) actions.startGame();
    return;
  }
  if (state.screen === 'summary') {
    if (inRect(x, y, ui.summaryOk)) actions.closeSummary();
    return;
  }
  if (state.screen === 'win' || state.screen === 'yearend') {
    if (inRect(x, y, ui.again)) actions.playAgain();
    else if (inRect(x, y, ui.endless)) actions.continueEndless();
    return;
  }
  if (state.paused) {
    if (inRect(x, y, ui.resume)) actions.togglePause();
    else if (inRect(x, y, ui.titleBtn)) actions.toTitle();
    return;
  }
  if (inRect(x, y, ui.endDay)) { actions.endDay(); return; }
  if (inRect(x, y, ui.pause)) { actions.togglePause(); return; }
  if (inRect(x, y, ui.mute)) { actions.toggleMute(); return; }
  if (inRect(x, y, ui.help)) { actions.toggleHelp(); return; }
  for (let i = 0; i < ui.tools.length; i++) {
    if (inRect(x, y, ui.tools[i])) { actions.setTool(TOOLS[i].id); return; }
  }
  for (let i = 0; i < ui.buyBtns.length; i++) {
    if (inRect(x, y, ui.buyBtns[i])) { actions.buySeed(ALL_CROPS[i].id); return; }
  }
  for (let i = 0; i < ui.seedCards.length; i++) {
    if (inRect(x, y, ui.seedCards[i])) { actions.selectSeed(i); return; }
  }
  if (inRect(x, y, ui.sellAll)) { actions.sellAll(); return; }
  for (let i = 0; i < ui.harvestChips.length; i++) {
    if (inRect(x, y, ui.harvestChips[i])) { actions.sellCrop(ALL_CROPS[i].id); return; }
  }
  for (let i = 0; i < ui.upgrades.length; i++) {
    if (inRect(x, y, ui.upgrades[i])) { actions.buyUpgrade(UPGRADES[i].id); return; }
  }
  if (inRect(x, y, ui.breedA)) { actions.cycleBreedParent('A'); return; }
  if (inRect(x, y, ui.breedB)) { actions.cycleBreedParent('B'); return; }
  if (inRect(x, y, ui.breedBtn)) { actions.breed(); return; }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    state.cursorPlot = plot;
    state.gardenerPlot = plot;
    actions.applyToolAt(plot);
  }
}
