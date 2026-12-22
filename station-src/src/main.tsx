import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import {StationProvider} from './store';
import './styles/base.css';
import './themes/themes.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StationProvider><App /></StationProvider>
  </StrictMode>,
);
