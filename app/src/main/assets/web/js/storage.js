window.APEX_STORAGE = (() => {
  const KEY = 'apex_xi_save_v1';

  function defaultState() {
    return {
      version: 1,
      assetsReady: false,
      onboarded: false,
      profile: {
        managerName: '',
        clubName: 'Barcelona',
        clubLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png'
      },
      coins: 15000,
      gems: 150,
      lastDailyDate: '',
      formation: '4-3-3',
      squadIds: Array(11).fill(null),
      inventory: [],       // Array of player IDs owned in Ultimate Mode
      stats: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 },
      trophies: [],        // { id, name, logo, season, mode, date }
      usedScenarios: [],   // Scenario exclusion memory (last 45 scenario IDs)
      career: null         // Active Career Mode object
    };
  }

  let state = defaultState();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return state;
      const parsed = JSON.parse(raw);
      state = Object.assign(defaultState(), parsed);
      state.profile = Object.assign(defaultState().profile, parsed.profile || {});
      state.stats = Object.assign(defaultState().stats, parsed.stats || {});
      if (!Array.isArray(state.squadIds) || state.squadIds.length !== 11) {
        state.squadIds = Array(11).fill(null);
      }
      if (!Array.isArray(state.inventory)) state.inventory = [];
      if (!Array.isArray(state.trophies)) state.trophies = [];
      if (!Array.isArray(state.usedScenarios)) state.usedScenarios = [];
    } catch (e) {
      console.warn('Auto-save restore fallback:', e);
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Auto-save failed:', e);
    }
  }

  function resetAll() {
    localStorage.removeItem(KEY);
    state = defaultState();
    save();
    return state;
  }

  return {
    get: () => state,
    load,
    save,
    resetAll
  };
})();
