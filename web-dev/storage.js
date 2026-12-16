'use strict';
(() => {
  const namespace = 'cenizas-web-dev:';
  const modeKey = namespace + 'mode';
  const scenarioPrefix = namespace + 'scenario:';
  const mode = sessionStorage.getItem(modeKey);
  const scenario = mode === 'scenario';
  const books = mode === 'books' || mode === 'books-pixel';
  const storage = scenario ? sessionStorage : localStorage;
  const prefix = scenario
    ? scenarioPrefix
    : namespace + (books ? 'books:' : mode === 'consolidated' ? 'consolidated:' : 'campaign:');

  window.CenizasDevStorage = Object.freeze({
    getItem: (key) => storage.getItem(prefix + key),
    setItem: (key, value) => storage.setItem(prefix + key, value),
    removeItem: (key) => storage.removeItem(prefix + key),
  });

  window.CenizasWebDev = Object.freeze({
    startCampaign() {
      sessionStorage.removeItem(modeKey);
    },
    isConsolidated: () => mode === 'consolidated' || books,
    isBooks: () => books,
    isBooksPixel: () => mode === 'books-pixel',
    startBooksPixel() {
      sessionStorage.setItem(modeKey, 'books-pixel');
    },
    startBooks() {
      sessionStorage.setItem(modeKey, 'books');
    },
    isScenario: () => scenario,
    startConsolidated() {
      sessionStorage.setItem(modeKey, 'consolidated');
    },
    startScenario(character, state) {
      for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = sessionStorage.key(i);
        if (key.startsWith(scenarioPrefix)) sessionStorage.removeItem(key);
      }
      sessionStorage.setItem(scenarioPrefix + 'cenizas-character-v1', JSON.stringify(character));
      sessionStorage.setItem(scenarioPrefix + 'cenizas-campaign-v2', JSON.stringify(state));
      sessionStorage.setItem(modeKey, 'scenario');
    },
  });
})();
