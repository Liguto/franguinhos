import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { KidsArea } from './KidsArea';
import { getKidsMode } from './kids';

const kidsMode = getKidsMode();

// Registro do Service Worker para suporte PWA oficial e instalação na tela inicial
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('Falha ao registrar Service Worker KRUUJ:', err);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {kidsMode ? <KidsArea mode={kidsMode} /> : <App />}
  </React.StrictMode>,
);
