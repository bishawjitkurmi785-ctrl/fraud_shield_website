import { createRoot } from 'react-dom/client';
import '../index.css';
import { LearnPage } from '../pages/LearnPage.tsx';

createRoot(document.getElementById('root')!).render(<LearnPage />);
