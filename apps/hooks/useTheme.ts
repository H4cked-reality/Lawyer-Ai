import { getPalette } from '@/constants/design';
import { STRINGS } from '@/constants/strings';
import { usePreferences } from '@/contexts/PreferencesContext';

/** Colours and copy for the current theme and language. */
export function useTheme() {
  const { dark, language } = usePreferences();
  return { dark, language, colors: getPalette(dark), t: STRINGS[language] };
}
