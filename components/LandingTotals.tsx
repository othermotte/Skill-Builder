import { useCallback, useEffect, useState } from 'react';
import type { LandingTotalsReport } from '../functions/src/landingTotalsDomain';
import { loadLandingTotals } from '../services/landingTotals';

export function LandingTotals() {
  const [report, setReport] = useState<LandingTotalsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setReport(await loadLandingTotals());
    } catch {
      setError('Landing-page results could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <section className="rounded-2xl border border-gray-200 p-6 space-y-5" aria-labelledby="landing-totals-heading">
      <div className="flex flex-wrap justify-between gap-4">
        <h2 id="landing-totals-heading" className="text-xl font-bold">Landing-page comparison</h2>
        <button onClick={() => void refresh()} disabled={loading} className="text-sm underline disabled:opacity-50">
          {loading ? 'Refreshing…' : 'Refresh results'}
        </button>
      </div>
      <p className="text-sm text-gray-600">
        Shared totals for the last {report?.days ?? 90} days. Repeat visits count as new page views.
        Each page load can record one free-start click. Preview, staging, recognised automation and opted-out visits are excluded.
      </p>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {report && !report.enabled && <p className="text-sm text-gray-500">Live statistics are available in production.</p>}
      {report?.enabled && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Aggregate page views and free-start clicks by landing-page version</caption>
            <thead>
              <tr className="border-b border-gray-200">
                <th scope="col" className="py-3 pr-3">Measure</th>
                <th scope="col" className="py-3 pr-3">A: Assessment and practice</th>
                <th scope="col" className="py-3">B: Knowing versus doing</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <th scope="row" className="py-3 pr-3 font-medium">Page views</th>
                <td>{report.variants.a.pageViews}</td>
                <td>{report.variants.b.pageViews}</td>
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-3 font-medium">Free-start clicks</th>
                <td>{report.variants.a.ctaClicks}</td>
                <td>{report.variants.b.ctaClicks}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {report?.truncated && <p role="alert" className="text-sm text-amber-800">Reporting limit reached. These figures are partial.</p>}
      <p className="text-sm text-gray-500">These totals include visits from all sources and are independent of the optional journey report.</p>
    </section>
  );
}
