import { createRoot } from 'react-dom/client';
import '../index.css';
import { HomePage } from '../pages/HomePage.tsx';

createRoot(document.getElementById('root')!).render(<HomePage />);
