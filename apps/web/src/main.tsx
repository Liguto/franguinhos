import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { KidsArea } from './KidsArea';
import { BABY_EVENT, isBabyLocked } from './kids';

// Troca o site pela área Baby sem recarregar a página, para a tela cheia continuar.
const Root = () => {
  const [baby, setBaby] = React.useState(isBabyLocked);
  React.useEffect(() => {
    const lock = () => { window.scrollTo(0, 0); setBaby(true); };
    window.addEventListener(BABY_EVENT, lock);
    return () => window.removeEventListener(BABY_EVENT, lock);
  }, []);
  return baby ? <KidsArea /> : <App />;
};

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
    <Root />
  </React.StrictMode>,
);
