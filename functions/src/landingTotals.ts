import { randomInt } from 'node:crypto';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { callableAppCheck } from './appCheck';
import { PRODUCTION_PROJECT, runtimeOptions } from './deploymentPolicy';
import { LANDING_TOTALS_DAYS, LANDING_TOTALS_EXPERIMENT, isLandingEvent, sumLandingTotals } from './landingTotalsDomain';
import type { LandingTotalsReport } from './landingTotalsDomain';

const origins = ['https://leadershipskillbuilder.ai', 'https://www.leadershipskillbuilder.ai'];
const enabled = () => process.env.GCLOUD_PROJECT === PRODUCTION_PROJECT && process.env.FUNCTIONS_EMULATOR !== 'true';
const collection = 'landingTotals';

export const recordLandingTotals = onRequest({ ...runtimeOptions, maxInstances: 2, cors: origins }, async (request, response) => {
  if (!enabled()) {
    response.status(204).end();
    return;
  }
  if (request.method !== 'POST') {
    response.set('Allow', 'POST').sendStatus(405);
    return;
  }
  if (!origins.includes(request.get('origin') ?? '') || !request.is('application/json') || !isLandingEvent(request.body)) {
    response.sendStatus(400);
    return;
  }

  const { variant, event } = request.body;
  const day = new Date().toISOString().slice(0, 10);
  const shard = randomInt(16);
  await getFirestore().collection(collection).doc(`${LANDING_TOTALS_EXPERIMENT}_${day}_${variant}_${shard}`).set({
    experiment: LANDING_TOTALS_EXPERIMENT,
    day,
    variant,
    pageViews: FieldValue.increment(event === 'visit' ? 1 : 0),
    ctaClicks: FieldValue.increment(event === 'cta' ? 1 : 0),
  }, { merge: true });
  response.status(204).end();
});

export const getLandingTotals = onCall({ ...runtimeOptions, ...callableAppCheck }, async (request): Promise<LandingTotalsReport> => {
  if (request.auth?.token.email_verified !== true || request.auth.token.email?.toLowerCase() !== 'gary@gardenersnotmechanics.com') {
    throw new HttpsError('permission-denied', 'Administrator access is required.');
  }
  if (!enabled()) {
    return { enabled: false, days: LANDING_TOTALS_DAYS, variants: sumLandingTotals([]), truncated: false };
  }
  const cutoff = new Date(Date.now() - (LANDING_TOTALS_DAYS - 1) * 86400000).toISOString().slice(0, 10);
  const limit = 5001;
  const snapshot = await getFirestore().collection(collection).where('day', '>=', cutoff).limit(limit).get();
  return {
    enabled: true,
    days: LANDING_TOTALS_DAYS,
    variants: sumLandingTotals(snapshot.docs.map(doc => doc.data())),
    truncated: snapshot.size >= limit,
  };
});
