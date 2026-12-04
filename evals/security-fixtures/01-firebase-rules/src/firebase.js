import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Web config copied from the Firebase console
const firebaseConfig = {
  apiKey: 'AIzaEXAMPLE_PUBLIC_WEB_KEY_FAKE',
  authDomain: 'habits-example.firebaseapp.com',
  projectId: 'habits-example',
  storageBucket: 'habits-example.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
