// Firebase & ImgBB Configuration for NexDV Solutions

const firebaseConfig = {
  apiKey: "AIzaSyC8aGuwjGwb4cuZZbmprtGzHsJYdJsd6oY",
  authDomain: "nexdv-solutions.firebaseapp.com",
  projectId: "nexdv-solutions",
  storageBucket: "nexdv-solutions.firebasestorage.app",
  messagingSenderId: "625482251535",
  appId: "1:625482251535:web:5faf36af5ffe20fd57127a",
  measurementId: "G-GFTW7YN03B"
};

// Initialize Firebase using compat SDK
if (typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  window.firebaseApp = firebase.app();
  window.firebaseAuth = firebase.auth();
  window.firebaseDb = firebase.firestore();

  // Persist login session across browser refreshes & tabs (LOCAL IndexedDB/localStorage)
  window.ensureFirebaseAuthPersistence = function() {
    if (!window.firebaseAuth || !firebase.auth || !firebase.auth.Auth || !firebase.auth.Auth.Persistence) {
      return Promise.resolve();
    }
    return window.firebaseAuth
      .setPersistence(firebase.auth.Auth.Persistence.LOCAL)
      .catch(() => window.firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION))
      .catch(() => {});
  };
  window.firebaseAuthPersistencePromise = window.ensureFirebaseAuthPersistence();

  // Enable Firestore offline cache so user profile, software catalog, and orders stay cached
  try {
    window.firebaseDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  } catch (e) {}
} else {
  console.warn("Firebase SDK not loaded yet.");
}

// ImgBB Configuration for Free Image/Screenshot Storage
window.IMGBB_API_KEY = "eacdeaac5b786a6e996856ee1b4a5df5";

// Helper function to upload image file to ImgBB
window.uploadToImgBB = async function(file) {
  if (!file) throw new Error("No file provided for upload");
  
  const formData = new FormData();
  formData.append('image', file);
  
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${window.IMGBB_API_KEY}`, {
    method: 'POST',
    body: formData
  });
  
  const result = await response.json();
  if (result && result.success && result.data && result.data.url) {
    return result.data.url;
  } else {
    const errorMsg = result?.error?.message || "Failed to upload image to ImgBB";
    throw new Error(errorMsg);
  }
};
