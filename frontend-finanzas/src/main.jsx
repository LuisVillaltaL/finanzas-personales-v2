import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { FinanzasProvider } from './context/FinanzasContext' 
import 'bootstrap/dist/css/bootstrap.min.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <FinanzasProvider>
        <App />
      </FinanzasProvider>
    </AuthProvider>
  </React.StrictMode>
)
