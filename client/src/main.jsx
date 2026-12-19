import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const adminPage = location.hostname === 'admin.omcif.com' || /^\/admin\/?$/.test(location.pathname);
if (adminPage) document.title = 'OMCIF · Access requests';
const Root = import.meta.env.PROD && adminPage
  ? React.lazy(() => import('./components/AdminPortal.jsx')) : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <React.Suspense fallback={<p>Loading…</p>}><Root /></React.Suspense>
  </React.StrictMode>
);
