// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";

// Pega tu config real aquí:
const firebaseConfig = {
  apiKey: "AIzaSyCqfOerP5AQ-3KmxGV3cePF8K3KgT-IzeA",
  authDomain: "testluces.firebaseapp.com",
  projectId: "testluces",
  storageBucket: "testluces.firebasestorage.app",
  messagingSenderId: "793810866161",
  appId: "1:793810866161:web:0dd796f22335d49ba4be50",
  measurementId: "G-FQ85L4SCR1"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

