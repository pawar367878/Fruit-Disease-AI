import React, { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Loader2, ShieldAlert } from 'lucide-react';
import { DiseaseDetailRecord, LangCode } from '../types/app';
import { pickLocalized, UI_TEXT } from '../i18n/translations';
import { BotanicalVisualCard } from '../components/BotanicalVisualCard';

interface DiseaseDetailPageProps {
  lang: LangCode;
  diseaseSlug: string;
  onBack: () => void;
  onOpenTreatments: (slug: string) => void;
  onOpenPrevention: (slug: string) => void;
}

export const DiseaseDetailPage: React.FC<DiseaseDetailPageProps> = ({
  lang,
  diseaseSlug,
  onBack,
  onOpenTreatments,
  onOpenPrevention,
}) => {
  const t = UI_TEXT[lang];
  const [detail, setDetail] = useState<DiseaseDetailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`/api/diseases/${encodeURIComponent(diseaseSlug)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Disease record not found.');
        if (active) setDetail(data.disease);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load disease profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [diseaseSlug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-900" />
        <p className="mt-3 text-sm">Loading 22-section plant pathology profile...</p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="border border-slate-200 bg-white p-10 text-center">
        <p className="font-display text-lg font-semibold text-slate-900">{error || 'Record not found'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Encyclopedia
        </button>
      </div>
    );
  }

  const chemicalTreatments = detail.treatments.filter((tr) => tr.treatmentType === 'chemical');
  const bioTreatments = detail.treatments.filter((tr) => tr.treatmentType === 'biological');
  const nonChemTreatments = detail.treatments.filter((tr) => tr.treatmentType === 'non_chemical');

  return (
    <div className="space-y-8 pb-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Encyclopedia</span>
      </button>

      {/* Header & Specimen Plate */}
      <section className="grid grid-cols-1 items-stretch gap-6 border border-slate-200 bg-white lg:grid-cols-12">
        <div className="p-7 lg:col-span-7 lg:p-9">
          <div className="text-xs text-slate-500">
            {pickLocalized(lang, detail.fruit.fruitName, detail.fruit.fruitNameMr, detail.fruit.fruitNameHi)}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{detail.diseaseCategory}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>
              {detail.verificationStatus === 'verified'
                ? 'Verified ICAR / KVK Reference'
                : 'Information Not Yet Verified'}
            </span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {pickLocalized(lang, detail.diseaseName, detail.diseaseNameMr, detail.diseaseNameHi)}
          </h1>
          <p className="mt-1 text-sm italic text-slate-600">{detail.scientificName}</p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">02. Causal Organism</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{detail.causalOrganism}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">03. Affected Fruit</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {pickLocalized(lang, detail.fruit.fruitName, detail.fruit.fruitNameMr, detail.fruit.fruitNameHi)} ({detail.fruit.scientificName})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">04. Affected Plant Parts</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{detail.affectedPlantParts}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">05. Disease Category</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{detail.diseaseCategory}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenTreatments(detail.slug)}
              className="whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {t.openTreatmentGuide}
            </button>
            <button
              type="button"
              onClick={() => onOpenPrevention(detail.slug)}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.openPreventionGuide}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <BotanicalVisualCard
            imageUrl={detail.imageUrl}
            title={pickLocalized(lang, detail.diseaseName, detail.diseaseNameMr, detail.diseaseNameHi)}
            scientificName={detail.scientificName}
            category={`${detail.fruit.fruitName} · ${detail.diseaseCategory}`}
            aspectClass="h-full min-h-[240px]"
          />
        </div>
      </section>

      {/* Complete 22-Point Structured Knowledge Base */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* 06-10: Pathology & Symptoms */}
          <section className="space-y-5 border border-slate-200 bg-white p-7">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                06. {t.sections22.introduction}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.introduction, detail.introductionMr, detail.introductionHi)}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                07. {t.sections22.mainCauses}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.mainCauses, detail.mainCausesMr, detail.mainCausesHi)}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                08. {t.sections22.symptoms}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.symptoms, detail.symptomsMr, detail.symptomsHi)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  09. {t.sections22.earlySymptoms}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {pickLocalized(lang, detail.earlySymptoms, detail.earlySymptomsMr, detail.earlySymptomsHi)}
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  10. {t.sections22.advancedSymptoms}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {pickLocalized(lang, detail.advancedSymptoms, detail.advancedSymptomsMr, detail.advancedSymptomsHi)}
                </p>
              </div>
            </div>
          </section>

          {/* 11-16: Epidemiology & Crop Impact */}
          <section className="space-y-5 border border-slate-200 bg-white p-7">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                11. {t.sections22.spread}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.spreadMechanism, detail.spreadMechanismMr, detail.spreadMechanismHi)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  12. {t.sections22.environment}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {pickLocalized(lang, detail.favorableEnvironment, detail.favorableEnvironmentMr, detail.favorableEnvironmentHi)}
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  13. {t.sections22.weather}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{detail.suitableWeather}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  14. {t.sections22.fruitDamage}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{detail.fruitDamage}</p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  15. {t.sections22.qualityImpact}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{detail.qualityImpact}</p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  16. {t.sections22.yieldImpact}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{detail.yieldImpact}</p>
              </div>
            </div>
          </section>

          {/* 17-21: Management & Verified Treatment Protocols */}
          <section className="space-y-5 border border-slate-200 bg-white p-7">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                17. {t.sections22.prevention}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.preventionMethods, detail.preventionMethodsMr, detail.preventionMethodsHi)}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                18. {t.sections22.cultural}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.culturalManagement, detail.culturalManagementMr, detail.culturalManagementHi)}
              </p>
              {nonChemTreatments.map((tr) => (
                <div key={tr.id} className="mt-3 bg-slate-50 p-4 text-xs text-slate-700">
                  <div className="font-semibold text-slate-900">{tr.productName}</div>
                  <p className="mt-1">
                    {pickLocalized(lang, tr.approvedUsage, tr.approvedUsageMr, tr.approvedUsageHi)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                19. {t.sections22.biological}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.biologicalManagement, detail.biologicalManagementMr, detail.biologicalManagementHi)}
              </p>
              {bioTreatments.map((tr) => (
                <div key={tr.id} className="mt-3 bg-slate-50 p-4 text-xs text-slate-700">
                  <div className="font-semibold text-slate-900">{tr.productName} ({tr.activeIngredient})</div>
                  <p className="mt-1">
                    {pickLocalized(lang, tr.approvedUsage, tr.approvedUsageMr, tr.approvedUsageHi)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                20. {t.sections22.chemical}
              </h2>
              <div className="mt-3 flex items-start gap-2.5 border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>{t.medicineSafetyWarningBody}</span>
              </div>

              {chemicalTreatments.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  No verified chemical recommendation available. Please consult your local agricultural expert or KVK.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {chemicalTreatments.map((tr) => (
                    <div key={tr.id} className="border border-slate-200 bg-slate-50/70 p-5 text-xs">
                      <div className="font-display text-sm font-semibold text-slate-900">
                        {tr.productName}
                      </div>
                      <div className="mt-1 text-slate-500">
                        Active Ingredient: {tr.activeIngredient} · Formulation: {tr.formulation} · Crop: {tr.targetCrop}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-800">
                        {pickLocalized(lang, tr.approvedUsage, tr.approvedUsageMr, tr.approvedUsageHi)}
                      </p>
                      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold text-slate-700">Label Dosage</dt>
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
                        <div className="sm:col-span-2">
                          <dt className="font-semibold text-slate-700">Resistance Management</dt>
                          <dd className="mt-0.5 text-slate-600">{tr.resistanceManagement}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="font-semibold text-slate-700">Official Registration Reference</dt>
                          <dd className="mt-0.5 text-slate-600">
                            {tr.officialSource} · Last verified {tr.verificationDate}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                21. {t.sections22.integrated}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {pickLocalized(lang, detail.integratedManagement, detail.integratedManagementMr, detail.integratedManagementHi)}
              </p>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Differential Diagnosis, Severity Reference & 22. Sources */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              {t.sections22.similarDiseases}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {detail.similarDiseasesNote}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              {t.sections22.severityGuidance}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {detail.severityGuidance}
            </p>
          </div>

          <div className="border border-slate-200 bg-white p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              22. {t.sections22.references}
            </h2>
            <ul className="mt-3 space-y-4">
              {detail.referenceSources.map((src, idx) => (
                <li key={`${src.name}-${idx}`} className="border-t border-slate-100 pt-3 first:border-t-0 first:pt-0 text-xs">
                  <div className="font-semibold text-slate-900">{src.name}</div>
                  <div className="mt-0.5 text-slate-600">{src.documentRef}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-500">
                    Published {src.publicationDate} · Checked {src.lastChecked} ·{' '}
                    {src.verificationStatus === 'verified' ? 'Verified' : 'Requires Verification'}
                  </div>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-medium text-emerald-900 hover:underline"
                    >
                      <span>Official portal</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-slate-200 bg-slate-50 p-6 text-xs leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-900">{t.kvkHelplineTitle}</div>
            <p className="mt-1.5">{t.kvkHelplineDesc}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};
