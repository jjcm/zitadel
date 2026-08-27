"use client";

import { Lang } from "@/lib/i18n";
import dynamic from "next/dynamic";

// The language switcher is an optional footer control: load it after
// hydration so its listbox UI library stays off the first-load bundle.
const LanguageSwitcher = dynamic(() => import("./language-switcher").then((m) => m.LanguageSwitcher), {
  ssr: false,
  loading: () => <div className="h-[38px] w-[130px]" aria-hidden="true" />,
});

export function LanguageSwitcherLazy({ languages }: { languages: Lang[] }) {
  return <LanguageSwitcher languages={languages} />;
}
