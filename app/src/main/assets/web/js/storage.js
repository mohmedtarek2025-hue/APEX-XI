window.APEX_STORAGE = (() => {
  const KEY = 'apex_xi_save_v2';
  const OLD_KEY = 'apex_xi_save_v1';

  function defaultState() {
    return {
      version: 2,
      assetsReady: false,
      onboarded: false,
      soundOn: true,
      profile: {
        managerName: '',
        clubName: 'Barcelona',
        clubLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png'
      },
      coins: 6000,
      gems: 60,
      lastDailyDate: '',
      formation: '4-3-3',
      squadIds: Array(11).fill(null),
      inventory: [],
      stats: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, winStreak: 0 },
      trophies: [],
      usedComboHashes: [], // Cooldown memory up to 300 entries
      activeCup: null,     // Active 3-stage knockout cup bracket
      career: null
    };
  }

  let state = defaultState();

  function load() {
    try {
      let raw = localStorage.getItem(KEY);
      if (!raw) {
        // Soft-migrate profile & trophies from v1 if user updated APK, but reset old bugged career/exploit coins
        const oldRaw = localStorage.getItem(OLD_KEY);
        if (oldRaw) {
          const old = JSON.parse(oldRaw);
          state = defaultState();
          if (old.onboarded && old.profile && old.profile.managerName) {
            state.onboarded = true;
            state.profile = Object.assign(state.profile, old.profile);
          }
          if (Array.isArray(old.trophies)) state.trophies = old.trophies.slice(0, 20);
          save();
          return state;
        }
        return state;
      }
      const parsed = JSON.parse(raw);
      state = Object.assign(defaultState(), parsed);
      state.profile = Object.assign(defaultState().profile, parsed.profile || {});
      state.stats = Object.assign(defaultState().stats, parsed.stats || {});
      if (!Array.isArray(state.squadIds) || state.squadIds.length !== 11) state.squadIds = Array(11).fill(null);
      if (!Array.isArray(state.inventory)) state.inventory = [];
      if (!Array.isArray(state.trophies)) state.trophies = [];
      if (!Array.isArray(state.usedComboHashes)) state.usedComboHashes = [];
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
    localStorage.removeItem(OLD_KEY);
    state = defaultState();
    save();
    return state;
  }

  return { get: () => state, load, save, resetAll };
})();
