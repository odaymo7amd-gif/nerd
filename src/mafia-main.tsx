import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MafiaCards from './pages/MafiaCards.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MafiaCards />
  </StrictMode>,
);
