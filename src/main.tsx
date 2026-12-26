import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';

const PromoPage = lazy(() => import('./promo/PromoPage'));

const isPromoRoute =
  window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/promo';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isPromoRoute ? (
      <Suspense
        fallback={
          <div className="fixed inset-0 bg-[#F5F0E8]" aria-hidden="true" />
        }
      >
        <PromoPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
