import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import App from './App';
import ThemeProvider from './design/ThemeProvider';

import './index.css';
import './design/tokens/foundation.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element #root was not found.');
}

// HashRouter is deliberate: GitHub Pages serves static files only and has no
// SPA rewrite, so path-based deep links would 404 on refresh. Hash URLs
// (`/#/shop/av-001`) always resolve to the deployed index.html.
ReactDOM.createRoot(root).render(
  <HashRouter>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </HashRouter>
);
