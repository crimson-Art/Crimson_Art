import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';

// Safety check for the root element to prevent runtime crash if HTML is malformed
const rootElement = document.getElementById('root');

if (rootElement) {
  // Using React.StrictMode for better development warnings
  ReactDOM.createRoot(rootElement).render(
    <App />
  );
} else {
  console.error("FATAL: Failed to find the root element with id 'root'. App cannot mount.");
}