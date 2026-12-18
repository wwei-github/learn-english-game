import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import './core/theme/storybook.css';
import App from './App';

void ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
