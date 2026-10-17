import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SeatingPlanner } from './components/SeatingPlanner';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SeatingPlanner />
  </StrictMode>
);
