import { initializeApp } from 'firebase/app';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile,
  GoogleAuthProvider, signInWithPopup, deleteUser
} from 'firebase/auth';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  getFirestore, collection, doc, setDoc, getDoc, updateDoc,
  addDoc, query, getDocs, deleteDoc, serverTimestamp, orderBy
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// ═══════════════════════════════════════════════════
// Firebase Config — من .env (لا hardcoding أبداً)
// ═══════════════════════════════════════════════════
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

const isProduction = import.meta.env.VITE_APP_ENV === 'production';

// تحديد إذا كنا سنستخدم النسخة الوهمية (Local/Mock Mode — للتطوير فقط)
const isFirebaseMock = !isProduction && (
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey.includes('YOUR_REAL_KEY') ||
  firebaseConfig.projectId?.includes('your-project-id')
);

let app: any = null;
let auth: any = null;
let db: any = null;
let storage: any = null;
let appCheck: any = null;
let googleProvider: any = null;

if (!isFirebaseMock) {
  try {
    app        = initializeApp(firebaseConfig);
    auth       = getAuth(app);
    db         = getFirestore(app);
    storage    = getStorage(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY;
    if (appCheckSiteKey && !appCheckSiteKey.includes('YOUR_RECAPTCHA')) {
      appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    }
  } catch (e) {
    console.error('❌ فشل تهيئة Firebase:', e);
  }
} else {
  console.warn('⚠️ تطبيق Firebase يعمل في الوضع الافتراضي المحلي (Local/Mock Mode) لعدم توفر بيانات الاتصال الحقيقية.');
}

// ═══════════════════════════════════════════════════
// Real Firebase Auth Services
// ═══════════════════════════════════════════════════
const realFirebaseAuth = {
  signUp: async (email: string, password: string, displayName: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName });
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid:         cred.user.uid,
        email,
        displayName,
        phone:       '',
        location:    '',
        avatar:      '',
        createdAt:   serverTimestamp(),
        updatedAt:   serverTimestamp(),
      });
      return { success: true, user: cred.user };
    } catch (error: any) {
      return { success: false, error: _mapAuthError(error.code) };
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: cred.user };
    } catch (error: any) {
      return { success: false, error: _mapAuthError(error.code) };
    }
  },

  signInWithGoogle: async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user   = result.user;
      const snap   = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid:         user.uid,
          email:       user.email,
          displayName: user.displayName,
          phone:       user.phoneNumber || '',
          location:    '',
          avatar:      user.photoURL || '',
          createdAt:   serverTimestamp(),
          updatedAt:   serverTimestamp(),
        });
      }
      return { success: true, user };
    } catch (error: any) {
      return { success: false, error: _mapAuthError(error.code) };
    }
  },

  signOut:        async () => { await signOut(auth); return { success: true }; },
  deleteAccount:  async () => {
    try {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        return { success: false, error: 'لا يوجد مستخدم مسجل حالياً' };
      }
      const uid = currentUser.uid;
      const subCollections = ['cars', 'maintenance', 'diagnoses'];
      for (const sub of subCollections) {
        const snap = await getDocs(collection(db, 'users', uid, sub));
        await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
      }
      await deleteDoc(doc(db, 'users', uid));
      await deleteUser(currentUser);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: _mapAuthError(error.code) };
    }
  },
  getCurrentUser: ()         => auth ? auth.currentUser : null,
  onAuthChange:   (cb: any)  => auth ? onAuthStateChanged(auth, cb) : () => {},
};

// ═══════════════════════════════════════════════════
// Mock Firebase Auth Services (Local Storage)
// ═══════════════════════════════════════════════════
const mockAuthListeners: Set<(user: any) => void> = new Set();
let mockCurrentUser: any = null;

const triggerMockAuthChange = (user: any) => {
  mockCurrentUser = user;
  mockAuthListeners.forEach(cb => cb(user));
};

const mockFirebaseAuth = {
  signUp: async (email: string, _password: string, displayName: string) => {
    const user = { uid: 'mock-user-123', email, displayName };
    localStorage.setItem(`mock_profile_${user.uid}`, JSON.stringify({
      uid: user.uid,
      email,
      displayName,
      phone: '',
      location: '',
      avatar: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    triggerMockAuthChange(user);
    return { success: true, user };
  },

  signIn: async (email: string, _password: string) => {
    const user = { uid: 'mock-user-123', email, displayName: 'مستخدم افتراضي' };
    const saved = localStorage.getItem(`mock_profile_${user.uid}`);
    if (!saved) {
      localStorage.setItem(`mock_profile_${user.uid}`, JSON.stringify({
        uid: user.uid,
        email,
        displayName: 'مستخدم افتراضي',
        phone: '',
        location: '',
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
    }
    triggerMockAuthChange(user);
    return { success: true, user };
  },

  signInWithGoogle: async () => {
    const user = { uid: 'mock-user-google', email: 'google.user@example.com', displayName: 'مستخدم جوجل' };
    const saved = localStorage.getItem(`mock_profile_${user.uid}`);
    if (!saved) {
      localStorage.setItem(`mock_profile_${user.uid}`, JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        phone: '',
        location: '',
        avatar: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
    }
    triggerMockAuthChange(user);
    return { success: true, user };
  },

  signOut: async () => {
    triggerMockAuthChange(null);
    return { success: true };
  },

  deleteAccount: async () => {
    if (mockCurrentUser?.uid) {
      const uid = mockCurrentUser.uid;
      localStorage.removeItem(`mock_profile_${uid}`);
      localStorage.removeItem(`mock_cars_${uid}`);
      localStorage.removeItem(`mock_maintenance_${uid}`);
      localStorage.removeItem(`mock_diagnoses_${uid}`);
    }
    triggerMockAuthChange(null);
    return { success: true };
  },

  getCurrentUser: () => mockCurrentUser,
  onAuthChange: (cb: any) => {
    mockAuthListeners.add(cb);
    // استدعاء المستمع بالحالة الحالية فوراً
    cb(mockCurrentUser);
    return () => mockAuthListeners.delete(cb);
  },
};

// ═══════════════════════════════════════════════════
// Real User Services
// ═══════════════════════════════════════════════════
const realUserService = {
  getProfile: async (uid: string) => {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      return snap.exists()
        ? { success: true,  data: snap.data() }
        : { success: false, error: 'المستخدم غير موجود' };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  updateProfile: async (uid: string, data: any) => {
    try {
      await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
      return { success: true };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  uploadAvatar: async (uid: string, file: File) => {
    try {
      const storageRef = ref(storage, `avatars/${uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await realUserService.updateProfile(uid, { avatar: url });
      return { success: true, url };
    } catch (e: any) { return { success: false, error: e.message }; }
  },
};

// ═══════════════════════════════════════════════════
// Mock User Services (Local Storage)
// ═══════════════════════════════════════════════════
const mockUserService = {
  getProfile: async (uid: string) => {
    const saved = localStorage.getItem(`mock_profile_${uid}`);
    if (saved) {
      return { success: true, data: JSON.parse(saved) };
    }
    return { success: true, data: { uid, displayName: 'ضيف', email: 'guest@superherocar.com' } };
  },

  updateProfile: async (uid: string, data: any) => {
    const saved = localStorage.getItem(`mock_profile_${uid}`);
    const current = saved ? JSON.parse(saved) : { uid, displayName: 'ضيف', email: 'guest@superherocar.com' };
    const updated = { ...current, ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem(`mock_profile_${uid}`, JSON.stringify(updated));
    return { success: true };
  },

  uploadAvatar: async (uid: string, file: File) => {
    const url = URL.createObjectURL(file) || 'https://via.placeholder.com/150';
    await mockUserService.updateProfile(uid, { avatar: url });
    return { success: true, url };
  },
};

// ═══════════════════════════════════════════════════
// Real Cars Services
// ═══════════════════════════════════════════════════
const realCarService = {
  addCar: async (uid: string, carData: any) => {
    try {
      const ref = await addDoc(collection(db, 'users', uid, 'cars'), {
        ...carData, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      return { success: true, id: ref.id };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  getCars: async (uid: string) => {
    try {
      const q    = query(collection(db, 'users', uid, 'cars'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return { success: true, cars: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  updateCar: async (uid: string, carId: string, data: any) => {
    try {
      await updateDoc(doc(db, 'users', uid, 'cars', carId), { ...data, updatedAt: serverTimestamp() });
      return { success: true };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  deleteCar: async (uid: string, carId: string) => {
    try {
      await deleteDoc(doc(db, 'users', uid, 'cars', carId));
      return { success: true };
    } catch (e: any) { return { success: false, error: e.message }; }
  },
};

// ═══════════════════════════════════════════════════
// Mock Cars Services (Local Storage)
// ═══════════════════════════════════════════════════
const mockCarService = {
  addCar: async (uid: string, carData: any) => {
    const carsKey = `mock_cars_${uid}`;
    const saved = localStorage.getItem(carsKey);
    const cars = saved ? JSON.parse(saved) : [];
    const newCar = { id: `car_${Date.now()}`, ...carData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    cars.push(newCar);
    localStorage.setItem(carsKey, JSON.stringify(cars));
    return { success: true, id: newCar.id };
  },

  getCars: async (uid: string) => {
    const carsKey = `mock_cars_${uid}`;
    const saved = localStorage.getItem(carsKey);
    const cars = saved ? JSON.parse(saved) : [];
    return { success: true, cars };
  },

  updateCar: async (uid: string, carId: string, data: any) => {
    const carsKey = `mock_cars_${uid}`;
    const saved = localStorage.getItem(carsKey);
    if (!saved) return { success: false, error: 'السيارة غير موجودة' };
    let cars = JSON.parse(saved);
    cars = cars.map((c: any) => c.id === carId ? { ...c, ...data, updatedAt: new Date().toISOString() } : c);
    localStorage.setItem(carsKey, JSON.stringify(cars));
    return { success: true };
  },

  deleteCar: async (uid: string, carId: string) => {
    const carsKey = `mock_cars_${uid}`;
    const saved = localStorage.getItem(carsKey);
    if (!saved) return { success: false, error: 'السيارة غير موجودة' };
    let cars = JSON.parse(saved);
    cars = cars.filter((c: any) => c.id !== carId);
    localStorage.setItem(carsKey, JSON.stringify(cars));
    return { success: true };
  },
};

// ═══════════════════════════════════════════════════
// Real Maintenance Services
// ═══════════════════════════════════════════════════
const realMaintenanceService = {
  addRecord: async (uid: string, record: any) => {
    try {
      const ref = await addDoc(collection(db, 'users', uid, 'maintenance'), {
        ...record, createdAt: serverTimestamp(),
      });
      return { success: true, id: ref.id };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  getRecords: async (uid: string) => {
    try {
      const q    = query(collection(db, 'users', uid, 'maintenance'), orderBy('date', 'desc'));
      const snap = await getDocs(q);
      return { success: true, records: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  deleteRecord: async (uid: string, recordId: string) => {
    try {
      await deleteDoc(doc(db, 'users', uid, 'maintenance', recordId));
      return { success: true };
    } catch (e: any) { return { success: false, error: e.message }; }
  },
};

// ═══════════════════════════════════════════════════
// Mock Maintenance Services (Local Storage)
// ═══════════════════════════════════════════════════
const mockMaintenanceService = {
  addRecord: async (uid: string, record: any) => {
    const recordsKey = `mock_maintenance_${uid}`;
    const saved = localStorage.getItem(recordsKey);
    const records = saved ? JSON.parse(saved) : [];
    const newRecord = { id: `rec_${Date.now()}`, ...record, createdAt: new Date().toISOString() };
    records.push(newRecord);
    localStorage.setItem(recordsKey, JSON.stringify(records));
    return { success: true, id: newRecord.id };
  },

  getRecords: async (uid: string) => {
    const recordsKey = `mock_maintenance_${uid}`;
    const saved = localStorage.getItem(recordsKey);
    const records = saved ? JSON.parse(saved) : [];
    return { success: true, records };
  },

  deleteRecord: async (uid: string, recordId: string) => {
    const recordsKey = `mock_maintenance_${uid}`;
    const saved = localStorage.getItem(recordsKey);
    if (!saved) return { success: false, error: 'السجل غير موجود' };
    let records = JSON.parse(saved);
    records = records.filter((r: any) => r.id !== recordId);
    localStorage.setItem(recordsKey, JSON.stringify(records));
    return { success: true };
  },
};

// ═══════════════════════════════════════════════════
// Real Diagnosis Services
// ═══════════════════════════════════════════════════
const realDiagnosisService = {
  saveDiagnosis: async (uid: string, result: any) => {
    try {
      const ref = await addDoc(collection(db, 'users', uid, 'diagnoses'), {
        ...result, createdAt: serverTimestamp(),
      });
      return { success: true, id: ref.id };
    } catch (e: any) { return { success: false, error: e.message }; }
  },

  getHistory: async (uid: string) => {
    try {
      const q    = query(collection(db, 'users', uid, 'diagnoses'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return { success: true, diagnoses: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
    } catch (e: any) { return { success: false, error: e.message }; }
  },
};

// ═══════════════════════════════════════════════════
// Mock Diagnosis Services (Local Storage)
// ═══════════════════════════════════════════════════
const mockDiagnosisService = {
  saveDiagnosis: async (uid: string, result: any) => {
    const diagnosesKey = `mock_diagnoses_${uid}`;
    const saved = localStorage.getItem(diagnosesKey);
    const diagnoses = saved ? JSON.parse(saved) : [];
    const newDiagnosis = { id: `diag_${Date.now()}`, ...result, createdAt: new Date().toISOString() };
    diagnoses.push(newDiagnosis);
    localStorage.setItem(diagnosesKey, JSON.stringify(diagnoses));
    return { success: true, id: newDiagnosis.id };
  },

  getHistory: async (uid: string) => {
    const diagnosesKey = `mock_diagnoses_${uid}`;
    const saved = localStorage.getItem(diagnosesKey);
    const diagnoses = saved ? JSON.parse(saved) : [];
    return { success: true, diagnoses };
  },
};

// ═══════════════════════════════════════════════════
// تحويل أخطاء Firebase لعربي
// ═══════════════════════════════════════════════════
function _mapAuthError(code: string): string {
  const map: Record<string, string> = {
    'auth/user-not-found':        'البريد الإلكتروني غير مسجل',
    'auth/wrong-password':        'كلمة المرور غير صحيحة',
    'auth/email-already-in-use':  'البريد مستخدم بالفعل',
    'auth/weak-password':         'كلمة المرور ضعيفة — 6 أحرف على الأقل',
    'auth/invalid-email':         'البريد الإلكتروني غير صحيح',
    'auth/too-many-requests':     'محاولات كثيرة — انتظر قليلاً',
    'auth/network-request-failed':'تحقق من اتصال الإنترنت',
    'auth/popup-closed-by-user':  'تم إغلاق نافذة تسجيل الدخول',
    'auth/requires-recent-login': 'لأسباب أمنية، يرجى تسجيل الخروج ثم تسجيل الدخول مجدداً قبل حذف الحساب',
  };
  return map[code] ?? 'حدث خطأ — حاول مجدداً';
}

// تصدير الخدمات المناسبة حسب وضع التشغيل
export const firebaseAuth = isFirebaseMock ? mockFirebaseAuth : realFirebaseAuth;
export const userService = isFirebaseMock ? mockUserService : realUserService;
export const carService = isFirebaseMock ? mockCarService : realCarService;
export const maintenanceService = isFirebaseMock ? mockMaintenanceService : realMaintenanceService;
export const diagnosisService = isFirebaseMock ? mockDiagnosisService : realDiagnosisService;

export { auth, db, storage, appCheck };
export default app;
