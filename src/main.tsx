import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ProveedorApp } from './state/AppContext';
import { ProveedorAvisos } from './state/Avisos';
import { ProveedorPreferencias } from './state/Preferencias';
import { ProveedorSesion } from './state/Sesion';
import './styles/global.css';
import './styles/print.css';

const raiz = document.getElementById('root');
if (!raiz) throw new Error('No se encuentra el elemento #root');

createRoot(raiz).render(
  <StrictMode>
    <ProveedorPreferencias>
      <ProveedorApp>
        <ProveedorSesion>
          <ProveedorAvisos>
            <App />
          </ProveedorAvisos>
        </ProveedorSesion>
      </ProveedorApp>
    </ProveedorPreferencias>
  </StrictMode>,
);
