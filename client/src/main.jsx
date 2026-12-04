// src/main.jsx
import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { Loader } from '@/components/ui/Loader';
import { AnimatePresence } from 'framer-motion';
import './index.css';

function AppRoot() {
  const [loading, setLoading] = useState(true);

  return (
    <ThemeProvider>
      <AuthProvider>
        <AnimatePresence mode="wait">
          {loading ? (
            <Loader key="loader" onComplete={() => setLoading(false)} />
          ) : (
            <AppRoutes key="app" />
          )}
        </AnimatePresence>
      </AuthProvider>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppRoot />
  </React.StrictMode>
);