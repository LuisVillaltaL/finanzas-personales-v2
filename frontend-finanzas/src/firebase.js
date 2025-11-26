// src/firebase.js
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyD3Zyn1CKp3WMVQwwwrkRlqijt84L9rhqk",
  authDomain: "finanzas-personales-b396c.firebaseapp.com",
  projectId: "finanzas-personales-b396c",
  storageBucket: "finanzas-personales-b396c.appspot.com",
  messagingSenderId: "874514692225",
  appId: "1:874514692225:web:f120769d297731e4927580"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

googleProvider.setCustomParameters({
  prompt: 'select_account'
})
