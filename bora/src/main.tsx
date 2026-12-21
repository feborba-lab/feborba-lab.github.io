import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { aplicarTema } from './ui/Ajustes.tsx';
import './styles.css';

// Tema salvo (o script do index.html já aplicou o essencial antes de desenhar).
try {
  const t = localStorage.getItem('bora.tema');
  aplicarTema(t === 'claro' || t === 'escuro' ? t : 'auto');
} catch { /* sem armazenamento local */ }

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

// Funcionar sem internet: service worker (só no app publicado).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL });
  });
}
