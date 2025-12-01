// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    // apiKey: "AIzaSyAXHnvNZkb00PXbG5JidbD4PbRgf7l6Lgg",
    // authDomain: "v2v-communication-d46c6.firebaseapp.com",
    // databaseURL: "https://v2v-communication-d46c6-default-rtdb.firebaseio.com",
    // projectId: "v2v-communication-d46c6",
    // storageBucket: "v2v-communication-d46c6.firebasestorage.app",
    // messagingSenderId: "536888356116",
    // appId: "1:536888356116:web:c6bbab9c6faae7c84e2601",
    // measurementId: "G-FXLP4KQXWM"
    apiKey: "AIzaSyB9ererNsNonAzH0zQo_GS79XPOyCoMxr4",
  authDomain: "waterdtection.firebaseapp.com",
  databaseURL: "https://waterdtection-default-rtdb.firebaseio.com",
  projectId: "waterdtection",
  storageBucket: "waterdtection.firebasestorage.app",
  messagingSenderId: "690886375729",
  appId: "1:690886375729:web:172c3a47dda6585e4e1810",
  measurementId: "G-TXF33Y6XY0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
