import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, ShieldAlert } from 'lucide-react';
import { DiseaseRecord, LangCode, TreatmentWithDisease } from '../types/app';
import { pickLocalized, UI_TEXT } from '../i18n/translations';

interface TreatmentsAndPreventionPageProps {
  lang: LangCode;
  mode: 'treatments' | 'prevention';
  diseases: DiseaseRecord[];
  initialDiseaseSlug?: string;
  onSwitchMode: (mode: 'treatments' | 'prevention') => void;
  onOpenDisease: (slug: string) => void;
}

export const TreatmentsAndPreventionPage: React.FC<TreatmentsAndPreventionPageProps> = ({
  lang,
  mode,
  diseases,
  initialDiseaseSlug = 'all',
  onSwitchMode,
  onOpenDisease,
}) => {
  const t = UI_TEXT[lang];
  const [treatments, setTreatments] = useState<TreatmentWithDisease[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDiseaseSlug, setSelectedDiseaseSlug] = useState<string>(initialDiseaseSlug);
  const [selectedType, setSelectedType] = useState<'all' | 'non_chemical' | 'biological' | 'chemical'>('all');

  useEffect(() => {
    setSelectedDiseaseSlug(initialDiseaseSlug);
  }, [initialDiseaseSlug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/treatments')
      .then((r) => r.json())
      .then((data) => {
        if (active) setTreatments(data.treatments || []);
      })
      .catch((err) => console.error('Failed to load treatments:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredTreatments = useMemo(() => {
    return treatments.filter((tr) => {
      if (selectedDiseaseSlug !== 'all' && tr.diseaseSlug !== selectedDiseaseSlug) return false;
      if (selectedType !== 'all' && tr.treatmentType !== selectedType) return false;
      return true;
    });
  }, [treatments, selectedDiseaseSlug, selectedType]);

  const filteredDiseasesForPrevention = useMemo(() => {
    return diseases.filter((d) => {
      if (d.diseaseCategory === 'Healthy') return false;
      if (selectedDiseaseSlug !== 'all' && d.slug !== selectedDiseaseSlug) return false;
      return true;
    });
  }, [diseases, selectedDiseaseSlug]);

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {mode === 'treatments'
              ? 'Verified Treatment & Medicine Information'
              : 'Farmer Disease Prevention & Orchard Care Guide'}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
            {mode === 'treatments'
              ? 'Responsible non-chemical, biological, and CIB&RC / ICAR-referenced chemical guidance with strict label, PHI, PPE, and resistance stewardship.'
              : 'Proactive field sanitation, irrigation, canopy ventilation, seasonal vigilance, and KVK consultation checklists.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onSwitchMode('treatments')}
            className={`whitespace-nowrap shrink-0 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'treatments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Treatment &amp; Medicines
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('prevention')}
            className={`whitespace-nowrap shrink-0 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'prevention' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Prevention Guide
          </button>
        </div>
      </div>

      {/* Mandatory Agricultural & Pesticide Safety Notice */}
      <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <div className="font-display text-sm font-semibold">{t.medicineSafetyWarningTitle}</div>
          <p className="mt-1">{t.medicineSafetyWarningBody}</p>
        </div>
      </div>

      {/* Disease Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-700" htmlFor="disease-filter">
            Filter by Disease:
          </label>
          <select
            id="disease-filter"
            value={selectedDiseaseSlug}
            onChange={(e) => setSelectedDiseaseSlug(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="all">All Catalogued Diseases</option>
            {diseases
              .filter((d) => d.diseaseCategory !== 'Healthy')
              .map((d) => (
                <option key={d.slug} value={d.slug}>
                  {pickLocalized(lang, d.fruit.fruitName, d.fruit.fruitNameMr, d.fruit.fruitNameHi)} —{' '}
                  {pickLocalized(lang, d.diseaseName, d.diseaseNameMr, d.diseaseNameHi)}
                </option>
              ))}
          </select>
        </div>

        {mode === 'treatments' && (
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-slate-100 p-1">
            {(['all', 'non_chemical', 'biological', 'chemical'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedType === type ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type === 'all'
                  ? 'All Types'
                  : type === 'non_chemical'
                    ? 'Non-Chemical'
                    : type === 'biological'
                      ? 'Biological'
                      : 'Chemical Reference'}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === 'treatments' ? (
        loading ? (
          <div className="flex items-center justify-center py-16 text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-900" />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTreatments.map((tr) => (
              <article key={tr.id} className="border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      {pickLocalized(lang, tr.fruitName, tr.fruitNameMr, tr.fruitNameHi)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => onOpenDisease(tr.diseaseSlug)}
                        className="font-medium text-emerald-900 hover:underline"
                      >
                        {pickLocalized(lang, tr.diseaseName, tr.diseaseNameMr, tr.diseaseNameHi)}
                      </button>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="uppercase">{tr.treatmentType.replace('_', ' ')}</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {tr.productName}
                    </h2>
                    <div className="mt-0.5 text-xs text-slate-600">
                      Active Ingredient: <span className="font-medium text-slate-900">{tr.activeIngredient}</span> · Formulation: {tr.formulation}
                    </div>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {tr.verificationStatus === 'verified' ? 'Verified' : 'Requires Verification'} · {tr.verificationDate}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {pickLocalized(lang, tr.approvedUsage, tr.approvedUsageMr, tr.approvedUsageHi)}
                </p>

                <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="font-semibold text-slate-700">Approved Label Dosage</dt>
                    <dd className="mt-0.5 text-slate-600">{tr.labelDosage}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-700">Pre-Harvest Interval (PHI)</dt>
                    <dd className="mt-0.5 text-slate-600">{tr.preHarvestInterval}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-700">Re-Entry Interval (REI)</dt>
                    <dd className="mt-0.5 text-slate-600">{tr.reEntryInterval}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-700">Protective Equipment (PPE)</dt>
                    <dd className="mt-0.5 text-slate-600">{tr.ppeRequirements}</dd>
                  </div>
                </dl>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-slate-800">Safety Precautions: </span>
                    <span className="text-slate-600">
                      {pickLocalized(lang, tr.safetyPrecautions, tr.safetyPrecautionsMr, tr.safetyPrecautionsHi)}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Resistance Management: </span>
                    <span className="text-slate-600">{tr.resistanceManagement}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Source: {tr.officialSource}</span>
                  {tr.sourceUrl && (
                    <a
                      href={tr.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-900 hover:underline"
                    >
                      <span>Official portal</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-8">
          {/* Core 6-Point Farmer Orchard Prevention Pillars */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Disease-Free Planting Material',
                body: 'Always source certified tissue-culture plantlets or ICAR / SAU-certified nursery grafts to block soil-borne wilts (Panama, Guava Wilt) and viral diseases (PRSV, HLB).',
              },
              {
                num: '02',
                title: 'Orchard Sanitation & Tool Hygiene',
                body: 'Collect and bury or compost fallen infected leaves and mummified fruits. Sterilize pruning secateurs between trees—essential for Pomegranate Bacterial Blight (Telya).',
              },
              {
                num: '03',
                title: 'Drip Irrigation & Field Drainage',
                body: 'Switch from flood or overhead watering to drip irrigation so foliage stays dry overnight and soil-borne pathogens do not wash down orchard rows.',
              },
              {
                num: '04',
                title: 'Canopy Pruning & Sunlight Airflow',
                body: 'Open dense canopies during dormancy or post-harvest so morning dew evaporates rapidly, cutting fungal infection periods for Downy Mildew, Scab, and Anthracnose.',
              },
              {
                num: '05',
                title: 'Weekly Scouting & Weather Vigilance',
                body: 'Inspect undersides of lower leaves after unseasonal rain, heavy fog, or sudden temperature drops. Catching early symptoms reduces chemical need dramatically.',
              },
              {
                num: '06',
                title: 'When to Contact a KVK Specialist',
                body: 'Consult your nearest Krishi Vigyan Kendra or call Kisan Call Centre (1800-180-1551) whenever wilting, yellow mottling, oily spots, or rapid fruit cracking appear.',
              },
            ].map((item) => (
              <div key={item.num} className="border border-slate-200 bg-white p-6">
                <div className="font-mono text-xs text-emerald-900">{item.num}.</div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </section>

          {/* Crop-Specific Prevention Directory */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Disease-Specific Prevention Protocols
            </h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filteredDiseasesForPrevention.map((d) => (
                <div key={d.slug} className="border border-slate-200 bg-white p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        {pickLocalized(lang, d.fruit.fruitName, d.fruit.fruitNameMr, d.fruit.fruitNameHi)} · {d.diseaseCategory}
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                        {pickLocalized(lang, d.diseaseName, d.diseaseNameMr, d.diseaseNameHi)}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDisease(d.slug)}
                      className="whitespace-nowrap shrink-0 text-xs font-semibold text-emerald-900 hover:underline"
                    >
                      Full guide →
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
                    <div>
                      <span className="font-semibold text-slate-900">Prevention: </span>
                      {pickLocalized(lang, d.preventionMethods, d.preventionMethodsMr, d.preventionMethodsHi)}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Cultural Care: </span>
                      {pickLocalized(lang, d.culturalManagement, d.culturalManagementMr, d.culturalManagementHi)}
                    </div>
                    <div className="text-slate-500">
                      <span className="font-semibold text-slate-700">High-Risk Weather: </span>
                      {d.suitableWeather}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
