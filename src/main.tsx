import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const rootEl = document.getElementById('root')!;
const root = createRoot(rootEl);

async function renderApp() {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('fixture')) {
    const { ScreenshotFixtureApp } = await import('./dev/ScreenshotFixtureApp');
    root.render(
      <StrictMode>
        <ScreenshotFixtureApp />
      </StrictMode>
    );
    return;
  }

  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void renderApp();
