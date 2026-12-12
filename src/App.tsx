import { LocaleProvider } from './context/LocaleContext';
import type { Locale } from './context/locale';
import HomePage from './pages/HomePage';

function App({ initialLocale }: { initialLocale: Locale }) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <HomePage />
    </LocaleProvider>
  );
}

export default App;
