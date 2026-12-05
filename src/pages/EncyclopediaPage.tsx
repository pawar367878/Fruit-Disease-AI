import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { DiseaseRecord, FruitRecord, LangCode } from '../types/app';
import { pickLocalized, UI_TEXT } from '../i18n/translations';
import { BotanicalVisualCard } from '../components/BotanicalVisualCard';

interface EncyclopediaPageProps {
  lang: LangCode;
  fruits: FruitRecord[];
  diseases: DiseaseRecord[];
  initialFruitSlug?: string;
  onSelectDisease: (slug: string) => void;
}

const CATEGORIES = ['all', 'Fungal', 'Bacterial', 'Viral', 'Healthy'] as const;

export const EncyclopediaPage: React.FC<EncyclopediaPageProps> = ({
  lang,
  fruits,
  diseases,
  initialFruitSlug = 'all',
  onSelectDisease,
}) => {
  const t = UI_TEXT[lang];
  const [selectedFruit, setSelectedFruit] = useState<string>(initialFruitSlug);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [symptomQuery, setSymptomQuery] = useState<string>('');

  const filteredDiseases = useMemo(() => {
    return diseases.filter((d) => {
      if (selectedFruit !== 'all' && d.fruit.slug !== selectedFruit) return false;
      if (selectedCategory !== 'all' && d.diseaseCategory !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = [
          d.diseaseName,
          d.diseaseNameMr,
          d.diseaseNameHi,
          d.scientificName,
          d.causalOrganism,
          d.fruit.fruitName,
          d.fruit.fruitNameMr,
          d.fruit.fruitNameHi,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (symptomQuery.trim()) {
        const s = symptomQuery.trim().toLowerCase();
        const symHay = [
          d.symptoms,
          d.symptomsMr,
          d.symptomsHi,
          d.earlySymptoms,
          d.advancedSymptoms,
        ]
          .join(' ')
          .toLowerCase();
        if (!symHay.includes(s)) return false;
      }

      return true;
    });
  }, [diseases, selectedFruit, selectedCategory, searchQuery, symptomQuery]);

  const activeFruitObj = fruits.find((f) => f.slug === selectedFruit);

  return (
    <div className="space-y-8 pb-16">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Farmer Disease Encyclopedia &amp; Symptom Finder
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Search verified fruit disease profiles by crop, pathogen category, scientific name, or visible field symptom. Every profile includes all 22 plant pathology sections in English, Marathi, and Hindi.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-4 border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-md border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="relative md:col-span-4">
            <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={symptomQuery}
              onChange={(e) => setSymptomQuery(e.target.value)}
              placeholder={t.symptomSearchPlaceholder}
              className="w-full rounded-md border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by fruit"
              value={selectedFruit}
              onChange={(e) => setSelectedFruit(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            >
              <option value="all">{t.allFruits}</option>
              {fruits.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {pickLocalized(lang, f.fruitName, f.fruitNameMr, f.fruitNameHi)} ({f.diseaseCount})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-100 p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'all' ? t.allCategories : cat}
              </button>
            ))}
          </div>

          <div className="font-mono text-xs tabular-nums text-slate-500">
            Showing {filteredDiseases.length} of {diseases.length} verified records
          </div>
        </div>
      </div>

      {activeFruitObj && (
        <div className="border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">
            {activeFruitObj.scientificName} ·{' '}
            {activeFruitObj.modelSupportStatus === 'live_screening_supported'
              ? 'Live Vision Screening Supported'
              : 'Extensible Catalogue Entry (Expandable for Custom Training)'}
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
            {pickLocalized(lang, activeFruitObj.fruitName, activeFruitObj.fruitNameMr, activeFruitObj.fruitNameHi)}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {pickLocalized(lang, activeFruitObj.description, activeFruitObj.descriptionMr, activeFruitObj.descriptionHi)}
          </p>
        </div>
      )}

      {filteredDiseases.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching disease records found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing the symptom filter or selecting All 17 Fruits. For extensible crops without disease profiles yet, new verified classes can be added directly to the PostgreSQL catalogue.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedFruit('all');
              setSelectedCategory('all');
              setSearchQuery('');
              setSymptomQuery('');
            }}
            className="mt-4 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDiseases.map((disease) => (
            <button
              key={disease.slug}
              type="button"
              onClick={() => onSelectDisease(disease.slug)}
              className="group flex flex-col border border-slate-200 bg-white text-left transition-colors hover:border-emerald-800"
            >
              <BotanicalVisualCard
                imageUrl={disease.imageUrl}
                title={pickLocalized(lang, disease.diseaseName, disease.diseaseNameMr, disease.diseaseNameHi)}
                scientificName={disease.scientificName}
                category={`${disease.fruit.fruitName} · ${disease.diseaseCategory}`}
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="text-xs text-slate-500">
                    {pickLocalized(lang, disease.fruit.fruitName, disease.fruit.fruitNameMr, disease.fruit.fruitNameHi)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{disease.diseaseCategory}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>
                      {disease.verificationStatus === 'verified' ? 'Verified' : 'Requires Verification'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-emerald-900">
                    {pickLocalized(lang, disease.diseaseName, disease.diseaseNameMr, disease.diseaseNameHi)}
                  </h3>
                  <div className="mt-0.5 text-xs italic text-slate-500">{disease.causalOrganism}</div>
                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {pickLocalized(lang, disease.symptoms, disease.symptomsMr, disease.symptomsHi)}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-emerald-900">
                  Open full 22-section guide →
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
