import { initializeApp } from 'firebase/app';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDDo4TJdBCzu-GVxE_KvdhbtMqm7NCQW30",
  authDomain: "nebulavault-434c6.firebaseapp.com",
  databaseURL: "https://nebulavault-434c6-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nebulavault-434c6",
  storageBucket: "nebulavault-434c6.firebasestorage.app",
  messagingSenderId: "817404186346",
  appId: "1:817404186346:web:694da48f8005004ac99193",
  measurementId: "G-145GZ3HDQZ"
};

// Initialize Firebase
let app;
let db: ReturnType<typeof getDatabase>;

try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  
  // For local development with emulator
  if (window.location.hostname === 'localhost') {
    connectDatabaseEmulator(db, 'localhost', 9000);
    console.log('Using Firebase Emulator');
  }
  
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { db };
