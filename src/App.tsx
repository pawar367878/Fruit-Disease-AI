import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppPage, DiseaseRecord, FruitRecord, LangCode } from './types/app';
import { UI_TEXT } from './i18n/translations';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { DetectPage } from './pages/DetectPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { DiseaseDetailPage } from './pages/DiseaseDetailPage';
import { TreatmentsAndPreventionPage } from './pages/TreatmentsAndPreventionPage';
import { DashboardAndProfilePage } from './pages/DashboardAndProfilePage';
import { ResearchAndAboutPage } from './pages/ResearchAndAboutPage';

function AppShell() {
  const { user, profile } = useAuth();
  const [lang, setLang] = useState<LangCode>('en');
  const [page, setPage] = useState<AppPage>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [fruits, setFruits] = useState<FruitRecord[]>([]);
  const [diseases, setDiseases] = useState<DiseaseRecord[]>([]);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [activeFruitSlug, setActiveFruitSlug] = useState<string>('all');
  const [activeDiseaseSlug, setActiveDiseaseSlug] = useState<string>('apple-scab');
  const [treatmentDiseaseSlug, setTreatmentDiseaseSlug] = useState<string>('all');

  const t = UI_TEXT[lang];

  useEffect(() => {
    if (profile?.preferredLanguage && ['en', 'mr', 'hi'].includes(profile.preferredLanguage)) {
      setLang(profile.preferredLanguage as LangCode);
    }
  }, [profile?.preferredLanguage]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/fruits').then((r) => r.json()),
      fetch('/api/diseases').then((r) => r.json()),
    ])
      .then(([fruitsJson, diseasesJson]) => {
        if (!active) return;
        if (fruitsJson.error) throw new Error(fruitsJson.error);
        if (diseasesJson.error) throw new Error(diseasesJson.error);
        setFruits(fruitsJson.fruits || []);
        setDiseases(diseasesJson.diseases || []);
      })
      .catch((err: unknown) => {
        if (active) {
          setCatalogError(
            err instanceof Error ? err.message : 'Unable to load fruit disease knowledge base.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const navigate = (nextPage: AppPage) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFruitEncyclopedia = (fruitSlug: string) => {
    setActiveFruitSlug(fruitSlug);
    navigate('encyclopedia');
  };

  const openDiseaseDetail = (slug: string) => {
    setActiveDiseaseSlug(slug);
    navigate('disease_detail');
  };

  const openTreatments = (slug = 'all') => {
    setTreatmentDiseaseSlug(slug);
    navigate('treatments');
  };

  const openPrevention = (slug = 'all') => {
    setTreatmentDiseaseSlug(slug);
    navigate('prevention');
  };

  const navItems: Array<{ id: AppPage; label: string }> = [
    { id: 'detect', label: t.navDetect },
    { id: 'encyclopedia', label: t.navEncyclopedia },
    { id: 'treatments', label: t.navTreatments },
    { id: 'dashboard', label: t.navDashboard },
    { id: 'research', label: t.navResearch },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-lg font-bold tracking-tight text-emerald-950 whitespace-nowrap shrink-0"
          >
            {t.brandShort}
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            {navItems.map((item) => {
              const isActive =
                page === item.id ||
                (item.id === 'encyclopedia' && page === 'disease_detail') ||
                (item.id === 'treatments' && page === 'prevention') ||
                (item.id === 'research' && page === 'about');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-0.5 transition-colors ${
                    isActive
                      ? 'border-emerald-900 text-emerald-950 font-semibold'
                      : 'border-transparent hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button (+ mobile menu button on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(user ? 'profile' : 'dashboard')}
              className="whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              {user ? t.navAccount : t.navSignIn}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-700 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="text-left hover:text-emerald-900"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('prevention')}
                className="text-left hover:text-emerald-900"
              >
                {t.subnavPrevention}
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="text-left hover:text-emerald-900"
              >
                {t.subnavAboutHelp}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Workspace Utility Strip (Language Switcher & Secondary Guide Shortcuts) */}
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-xs">
          <div className="flex items-center gap-4 text-slate-600">
            <button
              type="button"
              onClick={() => navigate('prevention')}
              className={`whitespace-nowrap shrink-0 hover:text-emerald-900 ${
                page === 'prevention' ? 'font-semibold text-emerald-950' : ''
              }`}
            >
              {t.subnavPrevention}
            </button>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <button
              type="button"
              onClick={() => navigate('about')}
              className={`whitespace-nowrap shrink-0 hover:text-emerald-900 ${
                page === 'about' ? 'font-semibold text-emerald-950' : ''
              }`}
            >
              {t.subnavAboutHelp}
            </button>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline">/</span>
            <span className="hidden text-slate-500 sm:inline">
              Kisan Call Centre: <span className="font-mono font-medium text-slate-700">1800-180-1551</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">{t.languageLabel}:</span>
            <div className="flex items-center gap-1 rounded bg-slate-200/70 p-0.5">
              {(
                [
                  { code: 'en', label: 'English' },
                  { code: 'mr', label: 'मराठी' },
                  { code: 'hi', label: 'हिंदी' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    lang === opt.code
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1280px] px-6 pt-8">
        {catalogError && (
          <div className="mb-6 border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            {catalogError}
          </div>
        )}

        {page === 'home' && (
          <HomePage
            lang={lang}
            fruits={fruits}
            diseases={diseases}
            onNavigate={navigate}
            onSelectFruit={openFruitEncyclopedia}
            onSelectDisease={openDiseaseDetail}
          />
        )}

        {page === 'detect' && (
          <DetectPage
            lang={lang}
            onOpenDisease={openDiseaseDetail}
            onOpenTreatments={(slug) => openTreatments(slug || 'all')}
            onOpenPrevention={(slug) => openPrevention(slug || 'all')}
          />
        )}

        {page === 'encyclopedia' && (
          <EncyclopediaPage
            lang={lang}
            fruits={fruits}
            diseases={diseases}
            initialFruitSlug={activeFruitSlug}
            onSelectDisease={openDiseaseDetail}
          />
        )}

        {page === 'disease_detail' && (
          <DiseaseDetailPage
            lang={lang}
            diseaseSlug={activeDiseaseSlug}
            onBack={() => navigate('encyclopedia')}
            onOpenTreatments={(slug) => openTreatments(slug)}
            onOpenPrevention={(slug) => openPrevention(slug)}
          />
        )}

        {(page === 'treatments' || page === 'prevention') && (
          <TreatmentsAndPreventionPage
            lang={lang}
            mode={page}
            diseases={diseases}
            initialDiseaseSlug={treatmentDiseaseSlug}
            onSwitchMode={(m) => navigate(m)}
            onOpenDisease={openDiseaseDetail}
          />
        )}

        {(page === 'dashboard' || page === 'profile') && (
          <DashboardAndProfilePage
            lang={lang}
            mode={page}
            onChangeLang={setLang}
            onNavigate={navigate}
            onOpenDisease={openDiseaseDetail}
          />
        )}

        {(page === 'research' || page === 'about') && (
          <ResearchAndAboutPage
            lang={lang}
            mode={page}
            onSwitchMode={(m) => navigate(m)}
          />
        )}
      </main>

      {/* Clean Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-800">{t.projectFullTitle}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Sumit Gavali, Om Jade, Samiksha Jadhav, Ankita Bukke</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => navigate('detect')} className="hover:text-slate-900">
              {t.navDetect}
            </button>
            <button type="button" onClick={() => navigate('encyclopedia')} className="hover:text-slate-900">
              {t.navEncyclopedia}
            </button>
            <button type="button" onClick={() => navigate('prevention')} className="hover:text-slate-900">
              {t.subnavPrevention}
            </button>
            <button type="button" onClick={() => navigate('about')} className="hover:text-slate-900">
              {t.subnavAboutHelp}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
