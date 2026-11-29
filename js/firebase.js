// Initialisation Firebase : expose la base et les fonctions Firestore/Auth aux autres scripts.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, arrayUnion, runTransaction, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCAzdG02k6xz_cjZlO7mHvgE4Qtm48ZJZs",
    authDomain: "climb-up-fc.firebaseapp.com",
    projectId: "climb-up-fc",
    storageBucket: "climb-up-fc.firebasestorage.app",
    messagingSenderId: "871519294868",
    appId: "1:871519294868:web:3dca6788ef92dbad8c2b81",
    measurementId: "G-XK39EL0BTM"
};

const fireApp = initializeApp(firebaseConfig);

// Cache local (IndexedDB) : la configuration et les miniatures s'affichent
// immédiatement depuis l'appareil, puis sont mises à jour par le serveur.
let db;
try {
    db = initializeFirestore(fireApp, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });
} catch (error) {
    console.warn("Cache Firestore local indisponible, utilisation du mode réseau :", error);
    db = getFirestore(fireApp);
}
const auth = getAuth(fireApp);

Object.assign(window, {
    db, auth,
    doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, arrayUnion, runTransaction, collection, onSnapshot,
    onAuthStateChanged, signInWithEmailAndPassword, signOut
});
