import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export async function createProfile(name) {
  await setDoc(doc(db, 'users', auth.currentUser.uid), {
    name,
    email: auth.currentUser.email,
    role: 'user',
    plan: 'free',
  });
}

// Settings screen sends whatever fields the form produced
export async function saveSettings(fields) {
  await updateDoc(doc(db, 'users', auth.currentUser.uid), fields);
}
