import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { errorNameOf, logProblem } from './diagnostics/log';
import { installGlobalErrorHandlers } from './ui/globalErrors';

installGlobalErrorHandlers(window);

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('root element is missing');
}

createRoot(rootElement, {
  // 受け皿（ErrorBoundary）が受け止めた不具合は、受け皿が種類の名前だけを記録に出す。
  // React の既定の記録（例外の文を含む）は使わない（NFR7.2）。
  onCaughtError: () => undefined,
  onUncaughtError: (error) => logProblem({ event: 'render', errorName: errorNameOf(error) }),
  onRecoverableError: (error) => logProblem({ event: 'render', errorName: errorNameOf(error) }),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
