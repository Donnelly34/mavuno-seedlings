// src/design/tokens/index.js
//
// Side-effect-only import. No JS exports — this file's entire job is
// loading foundation.css into the document once, on first import.
//
// Safe to import from anywhere without tree-shaking concerns (see the
// earlier barrel-import warning): there's nothing here to shake. A
// single CSS import has no evaluation graph to accidentally drag along.
import './foundation.css';