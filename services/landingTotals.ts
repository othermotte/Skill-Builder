import { httpsCallable } from 'firebase/functions';
import { freemiumEnabled, functions, stagingEnabled } from '../firebaseConfig';
import type { LandingEvent, LandingTotalsReport } from '../functions/src/landingTotalsDomain';
import { experiment } from './experiment';

const preferenceKey = 'skillBuilderLandingStatistics';
const productionHosts = ['leadershipskillbuilder.ai', 'www.leadershipskillbuilder.ai'];
const endpoint = 'https://europe-west1-leadership-skill-builder-7aba5.cloudfunctions.net/recordLandingTotals';
let preference: boolean | undefined;
const counted = new Set<LandingEvent['event']>();

export function landingStatisticsAllowed() {
  if (preference !== undefined) return preference;
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'on' || saved === 'off') return saved === 'on';
  } catch { return false; }
  return experiment().consent !== false;
}

export function setLandingStatisticsAllowed(allow: boolean) {
  preference = allow;
  try { localStorage.setItem(preferenceKey, allow ? 'on' : 'off'); } catch { /* Apply the preference for this page. */ }
}

export function trackLandingTotal(event: LandingEvent['event']) {
  if (!freemiumEnabled || stagingEnabled || !productionHosts.includes(location.hostname) || counted.has(event)) return;
  const { qa, shownVariant } = experiment();
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (qa || browser.webdriver || browser.globalPrivacyControl === true || browser.doNotTrack === '1' ||
      /bot\b|crawler|spider|headless/i.test(browser.userAgent) || !landingStatisticsAllowed()) return;

  if (event === 'cta') trackLandingTotal('visit');
  counted.add(event);
  const body: LandingEvent = { variant: shownVariant, event };
  void fetch(endpoint, {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify(body),
  }).catch(() => { /* Statistics must not interrupt sign-up or practice. */ });
}

export async function loadLandingTotals() {
  return (await httpsCallable<unknown, LandingTotalsReport>(functions, 'getLandingTotals')({})).data;
}
