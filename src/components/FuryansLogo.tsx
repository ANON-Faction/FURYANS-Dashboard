import { useState } from 'react';

interface FuryansLogoProps {
  className?: string;
}

export function FuryansLogo({ className = 'w-8 h-8' }: FuryansLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`${className} rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0`}
        aria-hidden="true"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" />
          <path d="M9 12h6" />
          <path d="M9 8h6" />
          <path d="M9 16V8" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shrink-0`}
    >
      <img
        src="./furyans-icon.gif"
        alt="FURYANS Emblem"
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
      />
    </div>
  );
}
