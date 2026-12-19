import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/animations.css';

const container = document.getElementById('root');
if (container) {
	createRoot(container).render(<App />);
}
