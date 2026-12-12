import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { localeFromPath } from './i18n';
import './index.css';

const container = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App initialLocale={localeFromPath(window.location.pathname)} />
  </React.StrictMode>
);

// Production HTML is prerendered (see scripts/prerender.mjs); the dev server
// serves an empty root
if (container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}
