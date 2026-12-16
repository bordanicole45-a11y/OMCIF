import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const Root = import.meta.env.PROD && /^\/admin\/?$/.test(location.pathname)
  ? React.lazy(() => import('./components/AdminPortal.jsx')) : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <React.Suspense fallback={<p>Loading…</p>}><Root /></React.Suspense>
  </React.StrictMode>
);
