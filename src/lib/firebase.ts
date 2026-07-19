import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBbFWy6hpARahsXKOYBFwgoVCQiSnsjkQo",
  authDomain: "gen-lang-client-0413911668.firebaseapp.com",
  projectId: "gen-lang-client-0413911668",
  storageBucket: "gen-lang-client-0413911668.firebasestorage.app",
  messagingSenderId: "7784673686",
  appId: "1:7784673686:web:b5ba606d1416fd8276edb7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with the specific custom database ID provisioned for this applet
export const db = getFirestore(app, "ai-studio-lifeosai-af8c2bd2-6585-4029-b020-7edb5e9f883d");

// Validate Connection to Firestore on boot
export async function validateFirestoreConnection(): Promise<boolean> {
  try {
    // Attempt a light check from server to confirm connection is healthy
    await getDocFromServer(doc(db, "_test_connection_", "validate"));
    console.log("Firestore connection verified successfully.");
    return true;
  } catch (error: any) {
    if (error instanceof Error && error.message.includes("offline")) {
      console.error("Firestore client appears offline. Verify configuration.", error);
    } else {
      console.log("Firestore connection test completed (expected permissions behavior check).");
    }
    return false;
  }
}
