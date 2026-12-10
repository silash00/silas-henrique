import { LuMoon, LuSun } from 'react-icons/lu';
import { useTheme } from '../context/useTheme';
import { useT } from '../i18n/useT';

export default function ThemeToggle() {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const t = useT();
  const Icon = isDarkMode ? LuSun : LuMoon;

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      aria-label={t(isDarkMode ? 'theme.toLight' : 'theme.toDark')}
      className="inline-flex size-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
    >
      <Icon className="size-[1.1rem]" aria-hidden />
    </button>
  );
}
