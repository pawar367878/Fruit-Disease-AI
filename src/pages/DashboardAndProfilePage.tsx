import React, { useCallback, useEffect, useState } from 'react';
import { Camera, Loader2, LogOut, Trash2, User as UserIcon } from 'lucide-react';
import { AppPage, DashboardStats, LangCode, SavedPredictionRecord } from '../types/app';
import { UI_TEXT } from '../i18n/translations';
import { useAuth } from '../context/AuthContext';
import { HeatmapViewer } from '../components/HeatmapViewer';

interface DashboardAndProfilePageProps {
  lang: LangCode;
  mode: 'dashboard' | 'profile';
  onChangeLang: (lang: LangCode) => void;
  onNavigate: (page: AppPage) => void;
  onOpenDisease: (slug: string) => void;
}

export const DashboardAndProfilePage: React.FC<DashboardAndProfilePageProps> = ({
  lang,
  mode,
  onChangeLang,
  onNavigate,
  onOpenDisease,
}) => {
  const t = UI_TEXT[lang];
  const { user, profile, loading: authLoading, authError, signInWithGoogle, signOut, getIdToken, updateProfile } =
    useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<SavedPredictionRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<SavedPredictionRecord | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Profile form states
  const [displayName, setDisplayName] = useState('');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState('farmer');
  const [prefLang, setPrefLang] = useState<LangCode>(lang);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || '');
      setLocation(profile.location || '');
      setRole(profile.role || 'farmer');
      setPrefLang((profile.preferredLanguage as LangCode) || lang);
    }
  }, [profile, user, lang]);

  const loadDashboardAndHistory = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const [dashRes, histRes] = await Promise.all([
        fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/history', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!dashRes.ok || !histRes.ok) {
        throw new Error('Could not load saved diagnostic records from PostgreSQL.');
      }
      const dashJson = await dashRes.json();
      const histJson = await histRes.json();
      setStats(dashJson);
      setHistory(histJson.history || []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    if (user && mode === 'dashboard') {
      loadDashboardAndHistory();
    }
  }, [user, mode, loadDashboardAndHistory]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        if (selectedRecord?.id === id) setSelectedRecord(null);
        await loadDashboardAndHistory();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      await updateProfile({
        displayName,
        location,
        role,
        preferredLanguage: prefLang,
      });
      onChangeLang(prefLang);
      setProfileSavedMsg('Profile preferences saved to database.');
    } catch (err: unknown) {
      setProfileSavedMsg(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-600">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-900" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl border border-slate-200 bg-white p-10 text-center">
        <UserIcon className="mx-auto h-9 w-9 text-emerald-900" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
          {t.signInPromptTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t.signInPromptDesc}
        </p>
        {authError && (
          <div className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {authError}
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={signInWithGoogle}
            className="rounded-md bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {t.signInWithGoogle}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Continue as Guest to Detect
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'profile') {
    return (
      <div className="mx-auto max-w-2xl space-y-6 pb-16">
        <div className="flex items-center justify-between border-b border-slate-200 pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">User Profile &amp; Account</h1>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.signOut}</span>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5 border border-slate-200 bg-white p-7">
          <div>
            <label htmlFor="display-name" className="block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              id="display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="user-role" className="block text-xs font-semibold text-slate-700">
                User Role
              </label>
              <select
                id="user-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="farmer">Farmer / Orchard Grower</option>
                <option value="student">Agricultural / Engineering Student</option>
                <option value="researcher">Plant Pathology Researcher</option>
                <option value="agronomist">Agronomist / KVK Officer</option>
                <option value="general">General User</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-lang" className="block text-xs font-semibold text-slate-700">
                Preferred Language
              </label>
              <select
                id="pref-lang"
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as LangCode)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="en">English</option>
                <option value="mr">मराठी (Marathi)</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="farm-location" className="block text-xs font-semibold text-slate-700">
              District / Village / Orchard Location (Optional)
            </label>
            <input
              id="farm-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Nashik, Solapur, Ratnagiri, Pune"
              className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          {profileSavedMsg && (
            <div className="text-xs font-medium text-emerald-800">{profileSavedMsg}</div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-md bg-emerald-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-md border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Open Dashboard
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {t.dashboardTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as {profile?.displayName || user.displayName || user.email} · Real saved diagnostic metrics from PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>New Detection</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="border border-red-200 bg-red-50 p-4 text-xs text-red-800">{errorMsg}</div>
      )}

      {loadingData ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-900" />
        </div>
      ) : (
        <>
          {/* Real KPI Strip */}
          <section className="grid grid-cols-2 divide-y divide-slate-200 border border-slate-200 bg-white lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="p-6">
              <div className="text-xs text-slate-500">{t.totalPredictions}</div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {stats?.totalPredictions ?? 0}
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs text-slate-500">{t.healthyPredictions}</div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-800">
                {stats?.healthyPredictions ?? 0}
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs text-slate-500">{t.diseasedPredictions}</div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-red-700">
                {stats?.diseasedPredictions ?? 0}
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs text-slate-500">{t.uncertainPredictions}</div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-amber-700">
                {stats?.uncertainOrRejectedPredictions ?? 0}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* History Table */}
            <div className="space-y-4 lg:col-span-8">
              <div className="border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Prediction History
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {history.length} saved scans
                  </span>
                </div>

                {history.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-medium text-slate-900">No saved predictions yet</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Upload a fruit or leaf photograph or test a reference specimen on the Detect page to record your first analysis.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('detect')}
                      className="mt-4 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Run First Detection
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 font-semibold">Fruit</th>
                          <th className="px-4 py-3 font-semibold">Condition</th>
                          <th className="px-4 py-3 font-semibold">Severity</th>
                          <th className="px-4 py-3 text-right font-semibold">Confidence</th>
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {history.map((item) => (
                          <tr
                            key={item.id}
                            className={`transition-colors hover:bg-slate-50 ${
                              selectedRecord?.id === item.id ? 'bg-emerald-50/40' : ''
                            }`}
                          >
                            <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] tabular-nums text-slate-500">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-900">{item.fruitName}</td>
                            <td className="px-4 py-3 text-slate-700">{item.diseaseName}</td>
                            <td className="px-4 py-3 text-slate-600">{item.severityCategory}</td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                              {(item.confidenceScore * 100).toFixed(1)}%
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRecord(item)}
                                  className="font-semibold text-emerald-900 hover:underline"
                                >
                                  Inspect
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingId === item.id}
                                  onClick={() => handleDelete(item.id)}
                                  aria-label={`Delete prediction ${item.id}`}
                                  className="text-slate-400 hover:text-red-700 disabled:opacity-40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Selected Record Deep Inspection */}
              {selectedRecord && (
                <div className="space-y-4 border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-500">
                        Record #{selectedRecord.id} · {selectedRecord.modelName} ·{' '}
                        {new Date(selectedRecord.createdAt).toLocaleString()}
                      </div>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                        {selectedRecord.fruitName} — {selectedRecord.diseaseName}
                      </h3>
                    </div>
                    {selectedRecord.diseaseSlug && selectedRecord.diseaseSlug !== 'unknown' && (
                      <button
                        type="button"
                        onClick={() => onOpenDisease(selectedRecord.diseaseSlug)}
                        className="rounded-md bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Open Disease Guide
                      </button>
                    )}
                  </div>

                  {selectedRecord.visualObservations && (
                    <p className="text-sm text-slate-700">{selectedRecord.visualObservations}</p>
                  )}

                  {selectedRecord.originalImageData && (
                    <HeatmapViewer
                      imageSrc={selectedRecord.originalImageData}
                      regions={selectedRecord.attentionRegions || []}
                      labels={{
                        title: t.heatmapTitle,
                        original: t.heatmapOriginal,
                        heatmap: t.heatmapMap,
                        overlay: t.heatmapOverlay,
                        disclaimer: t.heatmapDisclaimer,
                      }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Most Frequently Detected Diseases */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Most Frequently Detected Diseases
                </h2>
                {!stats || stats.topDiseases.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Frequency statistics appear automatically once diseased specimens are saved to your account.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3.5">
                    {stats.topDiseases.map((d) => {
                      const maxCount = stats.topDiseases[0]?.count || 1;
                      const pct = Math.round((d.count / maxCount) * 100);
                      return (
                        <li key={`${d.fruitName}-${d.diseaseSlug}`}>
                          <div className="flex items-center justify-between text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                d.diseaseSlug !== 'unknown' && onOpenDisease(d.diseaseSlug)
                              }
                              className="truncate font-medium text-slate-900 hover:text-emerald-900 hover:underline"
                            >
                              {d.diseaseName} ({d.fruitName})
                            </button>
                            <span className="ml-2 font-mono tabular-nums text-slate-600">
                              {d.count}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full bg-slate-100">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full bg-emerald-800"
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-600">
                <div className="font-semibold text-slate-900">{t.kvkHelplineTitle}</div>
                <p className="mt-1.5">{t.kvkHelplineDesc}</p>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};
