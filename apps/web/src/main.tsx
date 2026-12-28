import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { KidsArea } from './KidsArea';
import { isBabyLocked } from './kids';

const babyLocked = isBabyLocked();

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
    {babyLocked ? <KidsArea /> : <App />}
  </React.StrictMode>,
);
