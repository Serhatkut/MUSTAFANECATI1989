import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDcooqKU8SJX6OC1K_ET4d118xhPKqio_k",
  authDomain: "mustafanecati-1989-app.firebaseapp.com",
  projectId: "mustafanecati-1989-app",
  storageBucket: "mustafanecati-1989-app.firebasestorage.app",
  messagingSenderId: "46271459769",
  appId: "1:46271459769:web:d97480d61916802ea50668"
};

// Initialize Firebase only if it hasn't been initialized already
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export default app;
