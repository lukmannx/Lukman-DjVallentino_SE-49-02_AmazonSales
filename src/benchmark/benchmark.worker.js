import { runBenchmarkSuite } from './benchmarkRunner.js';

let cancelled = false;

self.onmessage = (event) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'cancel') {
    cancelled = true;
    return;
  }

  if (msg.type === 'start') {
    cancelled = false;
    const { cleanData, sizes, runsPerConfig, quickWorstMaxN } = msg.payload;

    try {
      const outcome = runBenchmarkSuite({
        cleanData,
        sizes,
        runsPerConfig,
        quickWorstMaxN,
        isCancelled: () => cancelled,
        onProgress: (info) => {
          self.postMessage({ type: 'progress', payload: info });
        }
      });

      if (outcome.cancelled) {
        self.postMessage({ type: 'cancelled' });
      } else {
        self.postMessage({ type: 'done', payload: outcome.results });
      }
    } catch (err) {
      self.postMessage({
        type: 'error',
        payload: err instanceof Error ? err.message : String(err)
      });
    }
  }
};
