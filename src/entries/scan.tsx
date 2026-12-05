import { createRoot } from 'react-dom/client';
import '../index.css';
import { ScanPage } from '../pages/ScanPage.tsx';

createRoot(document.getElementById('root')!).render(<ScanPage />);
