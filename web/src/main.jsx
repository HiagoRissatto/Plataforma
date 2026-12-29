import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App.jsx';
import { Avisos } from './components/ui.jsx';
import './styles/app.css';
createRoot(document.getElementById('root')).render(<><App /><MotionConfig reducedMotion="user"><Avisos /></MotionConfig></>);
