import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './design.css';
import App from './App';
import { loader } from '@monaco-editor/react';

loader.config({ paths: { vs: "/monaco/vs" } });

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
