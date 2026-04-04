import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCIffPHP0SKXdOADW9ZsSUBxJWtYDBGjBw",
  authDomain: "khetsaathi-5b6ad.firebaseapp.com",
  projectId: "khetsaathi-5b6ad",
  storageBucket: "khetsaathi-5b6ad.firebasestorage.app",
  messagingSenderId: "816820683114",
  appId: "1:816820683114:web:7575905814b310ea6f2513",
  measurementId: "G-WMW5EKRWRV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
