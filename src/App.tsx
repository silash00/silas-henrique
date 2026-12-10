import { LocaleProvider } from './context/LocaleContext';
import HomePage from './pages/HomePage';

function App() {
  return (
    <LocaleProvider>
      <HomePage />
    </LocaleProvider>
  );
}

export default App;
