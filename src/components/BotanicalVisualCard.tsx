import React, { useState } from 'react';

interface BotanicalVisualCardProps {
  imageUrl?: string;
  title: string;
  scientificName?: string;
  category?: string;
  aspectClass?: string;
}

export const BotanicalVisualCard: React.FC<BotanicalVisualCardProps> = ({
  imageUrl,
  title,
  scientificName,
  category,
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-100`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full ${aspectClass} flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F1F5F2] via-[#E8EFEA] to-[#DDE7E0] p-5 text-slate-800`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        className="pointer-events-none absolute -right-6 -bottom-6 h-44 w-44 text-emerald-900/10"
        fill="none"
      >
        <path
          d="M40 140C40 75 95 25 190 20C185 110 135 145 40 140Z"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path d="M40 140C90 100 135 65 190 20" stroke="currentColor" strokeWidth="2" />
        <path d="M90 102L115 62" stroke="currentColor" strokeWidth="1.5" />
        <path d="M112 85L152 80" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="155" cy="48" r="22" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>

      <div className="relative z-10 text-xs font-mono text-emerald-900/75">
        {category || 'Botanical Reference'}
      </div>
      <div className="relative z-10 max-w-[85%]">
        <div className="font-display text-lg font-semibold leading-snug text-slate-900">
          {title}
        </div>
        {scientificName && (
          <div className="mt-0.5 text-xs italic text-slate-600">{scientificName}</div>
        )}
      </div>
    </div>
  );
};
