// Configuración de variables de entorno
const isProduction = import.meta.env.PROD;

export const config = {
  API_URL: isProduction 
    ? `https://us-central1-finanzas-personales-b396-3209a.cloudfunctions.net/api`
    : 'http://localhost:4000',
  
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyD3Zyn1CKp3WMVQwwwrkRlqijt84L9rhqk",
    authDomain: "finanzas-personales-b396-3209a.firebaseapp.com",
    projectId: "finanzas-personales-b396-3209a",
    storageBucket: "finanzas-personales-b396-3209a.appspot.com",
    messagingSenderId: "874514692225",
    appId: "1:874514692225:web:f120769d297731e4927580"
  }
};
