// Seconds of active foreground play. The clock alone can never open an ad.
globalThis.AdConfig = Object.freeze({
  interstitial: true,
  firstLevel: 4,
  levelGaps: Object.freeze([3, 4]),
  launchSeconds: 30,
  minActiveSeconds: 180,
  afterRewardSeconds: 300
});
