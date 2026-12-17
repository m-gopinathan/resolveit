import { useEffect, useState } from 'react';
import api from './services/api';

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const { data } = await api.get('/health');
        if (isMounted) {
          setHealth(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || 'Unable to reach API');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkHealth();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Phase 0 Foundation
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">ResolveIT</h1>
          </div>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            MERN Stack
          </span>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          Collaborative bug tracking and issue management platform.
        </p>

        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Backend Health Check
          </h2>

          {loading && (
            <p className="mt-2 text-sm text-slate-600">Checking API connection...</p>
          )}

          {!loading && error && (
            <div className="mt-2 rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
              API unreachable: {error}
            </div>
          )}

          {!loading && health && (
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-medium text-emerald-700">{health.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Service</dt>
                <dd className="font-medium text-slate-900">{health.service}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Database</dt>
                <dd className="font-medium text-slate-900">{health.database?.state}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Environment</dt>
                <dd className="font-medium text-slate-900">{health.environment}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
