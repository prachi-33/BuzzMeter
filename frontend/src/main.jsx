import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { PredictProvider } from './context/PredictContext'

// Wrap the App in Context Provider and BrowserRouter
// - BrowserRouter allows us to have different URL pages (/predict, /result)
// - PredictProvider makes our shared state accessible anywhere
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <PredictProvider>
        <App />
      </PredictProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
