import React from 'react';
import { ArrowRight, BookOpen, Camera, ShieldCheck } from 'lucide-react';
import { AppPage, DiseaseRecord, FruitRecord, LangCode } from '../types/app';
import { pickLocalized, UI_TEXT } from '../i18n/translations';
import { SPECIMEN_IMAGES } from '../data/fruitsCatalog';
import { BotanicalVisualCard } from '../components/BotanicalVisualCard';

interface HomePageProps {
  lang: LangCode;
  fruits: FruitRecord[];
  diseases: DiseaseRecord[];
  onNavigate: (page: AppPage) => void;
  onSelectFruit: (fruitSlug: string) => void;
  onSelectDisease: (diseaseSlug: string) => void;
}

const TEAM_MEMBERS = [
  'Sumit Gunwant Gavali',
  'Om Shashikant Jade',
  'Samiksha Navnath Jadhav',
  'Ankita Virbhadra Bukke',
];

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  fruits,
  diseases,
  onNavigate,
  onSelectFruit,
  onSelectDisease,
}) => {
  const t = UI_TEXT[lang];
  const featuredDiseases = diseases.filter((d) => Boolean(d.imageUrl)).slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 border border-slate-200 bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between p-8 lg:col-span-6 lg:p-12">
          <div>
            <p className="font-mono text-xs text-emerald-900">
              {t.projectFullTitle} · ICAR &amp; CIB&amp;RC Referenced
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
              {t.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              {t.heroSubcopy}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('detect')}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                <Camera className="h-4 w-4" />
                <span>{t.heroPrimaryCta}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('encyclopedia')}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <BookOpen className="h-4 w-4" />
                <span>{t.heroSecondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-900">Safety Standard: </span>
            {t.safetyBanner}
          </div>
        </div>

        <div className="relative min-h-[300px] lg:col-span-6">
          <img
            src={SPECIMEN_IMAGES.heroOrchard}
            alt="Indian fruit orchard in morning light"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
            <p className="font-mono text-xs text-emerald-200">
              English · मराठी · हिंदी
            </p>
            <p className="mt-1 text-sm font-medium">
              Multilingual field screening, visual attention overlays, and verified plant pathology protocols.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Capabilities Strip */}
      <section className="grid grid-cols-1 divide-y divide-slate-200 border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-6">
          <div className="font-mono text-xs text-slate-500">01. Crop Taxonomy</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {fruits.length || 17}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Extensible fruit categories with transparent distinction between live-screened and extensible crops.
          </p>
        </div>

        <div className="p-6">
          <div className="font-mono text-xs text-slate-500">02. Pathology Profiles</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {diseases.length}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Complete 22-section disease manuals with early/advanced symptoms, spread, and IDM references.
          </p>
        </div>

        <div className="p-6">
          <div className="font-mono text-xs text-slate-500">03. Explainable Vision</div>
          <div className="mt-2 font-display text-lg font-semibold text-slate-900">
            Heatmap + Quality Gate
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Rejects unrelated or blurry images and highlights salient visual regions alongside PyTorch Grad-CAM scripts.
          </p>
        </div>

        <div className="p-6">
          <div className="font-mono text-xs text-slate-500">04. Chemical Stewardship</div>
          <div className="mt-2 font-display text-lg font-semibold text-slate-900">
            CIB&amp;RC &amp; KVK Safe
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Zero fabricated dosages. Prioritizes sanitation, biological options, PHI compliance, and KVK consultation.
          </p>
        </div>
      </section>

      {/* Featured Reference Specimen Plates */}
      {featuredDiseases.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Reference Plant Pathology Plates
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Inspect curated diagnostic profiles or test the live AI vision classifier directly on verified field diseases.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('encyclopedia')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all {diseases.length} entries</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredDiseases.map((disease) => (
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
                  category={disease.diseaseCategory}
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="text-xs text-slate-500">
                      {pickLocalized(lang, disease.fruit.fruitName, disease.fruit.fruitNameMr, disease.fruit.fruitNameHi)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{disease.diseaseCategory}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-emerald-900">
                      {pickLocalized(lang, disease.diseaseName, disease.diseaseNameMr, disease.diseaseNameHi)}
                    </h3>
                    <p className="mt-1 text-xs italic text-slate-500">{disease.scientificName}</p>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {pickLocalized(lang, disease.symptoms, disease.symptomsMr, disease.symptomsHi)}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-emerald-900">
                    Read 22-point profile →
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Extensible 17-Fruit Directory */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              17-Crop Extensible Fruit Directory
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select any fruit crop to browse its verified disease profiles, symptoms, prevention methods, and treatment guidance.
            </p>
          </div>
          <div className="text-xs text-slate-500">
            Live Screening Supported (11 crops) · Catalogue Extensible (6 crops)
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {fruits.map((fruit) => (
            <button
              key={fruit.slug}
              type="button"
              onClick={() => onSelectFruit(fruit.slug)}
              className="flex flex-col justify-between border border-slate-200 bg-white p-4 text-left transition-colors hover:border-emerald-800 hover:bg-slate-50"
            >
              <div>
                <div className="font-display text-sm font-semibold text-slate-900">
                  {pickLocalized(lang, fruit.fruitName, fruit.fruitNameMr, fruit.fruitNameHi)}
                </div>
                <div className="mt-0.5 truncate text-[11px] italic text-slate-500">
                  {fruit.scientificName}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                <span className="font-mono tabular-nums">{fruit.diseaseCount} entries</span>
                <span
                  className={
                    fruit.modelSupportStatus === 'live_screening_supported'
                      ? 'text-emerald-800 font-medium'
                      : 'text-slate-400'
                  }
                >
                  {fruit.modelSupportStatus === 'live_screening_supported' ? 'Live AI' : 'Catalog'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Academic Project Identity & Team Banner */}
      <section className="grid grid-cols-1 gap-8 border border-slate-200 bg-white p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-900">
            <ShieldCheck className="h-4 w-4" />
            <span>Final Year Engineering Project · Smart Agriculture &amp; Computer Vision</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
            Fruit Disease Detection and Classification System
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Built with transparent AI safety standards, PostgreSQL relational persistence, bilingual/trilingual farmer accessibility (English, Marathi, Hindi), and complete PyTorch EfficientNetB0 + Vision Transformer + Grad-CAM engineering modules.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('research')}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Inspect AI Model Pipeline
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Farmer Help &amp; KVK Contacts
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div className="text-xs font-semibold text-slate-500">Project Team</div>
          <ol className="mt-3 space-y-2 text-sm text-slate-800">
            {TEAM_MEMBERS.map((member, idx) => (
              <li key={member} className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-400">0{idx + 1}.</span>
                <span className="font-medium">{member}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
