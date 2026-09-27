// src/design/themes/inject.js
import { generateThemeCSS } from './index';

const styleTag = document.createElement('style');
styleTag.id = 'theme-tokens';
styleTag.textContent = generateThemeCSS();
document.head.appendChild(styleTag);