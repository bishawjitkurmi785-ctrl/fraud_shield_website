import { createRoot } from 'react-dom/client';
import '../index.css';
import { PaymentCheckPage } from '../pages/PaymentCheckPage.tsx';

createRoot(document.getElementById('root')!).render(<PaymentCheckPage />);
