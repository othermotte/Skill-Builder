const test = require('node:test');
const assert = require('node:assert/strict');
const { LANDING_TOTALS_EXPERIMENT, isLandingEvent, sumLandingTotals } = require('../functions/lib/landingTotalsDomain.js');

test('landing statistics accept a variant and event without identifying data', () => {
  assert.equal(isLandingEvent({ variant: 'a', event: 'visit' }), true);
  assert.equal(isLandingEvent({ variant: 'b', event: 'cta' }), true);
  assert.equal(isLandingEvent({ variant: 'a', event: 'visit', visitorId: 'example' }), false);
  assert.equal(isLandingEvent({ variant: 'c', event: 'visit' }), false);
  assert.equal(isLandingEvent({ variant: 'a', event: 'signup' }), false);
});

test('the landing report adds valid daily shards by variant', () => {
  const experiment = LANDING_TOTALS_EXPERIMENT;
  const report = sumLandingTotals([
    { experiment, variant: 'a', pageViews: 12, ctaClicks: 2 },
    { experiment, variant: 'a', pageViews: 7, ctaClicks: 1 },
    { experiment, variant: 'b', pageViews: 9, ctaClicks: 1 },
    { experiment, variant: 'b', pageViews: -2, ctaClicks: '12' },
    { experiment: 'different-experiment', variant: 'a', pageViews: 100, ctaClicks: 100 },
  ]);
  assert.deepEqual(report, {
    a: { pageViews: 19, ctaClicks: 3 },
    b: { pageViews: 9, ctaClicks: 1 },
  });
});
