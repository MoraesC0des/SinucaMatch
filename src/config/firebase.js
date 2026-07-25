import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCIx9PVKUDqG2KA0z3DAhLWasGWcjBgTds",
  authDomain: "sinuca-436b6.firebaseapp.com",
  projectId: "sinuca-436b6",
  storageBucket: "sinuca-436b6.firebasestorage.app",
  messagingSenderId: "281583548739",
  appId: "1:281583548739:web:7d394a41f8b9218f6157f6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
