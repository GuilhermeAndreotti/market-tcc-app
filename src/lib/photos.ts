import { API_URL, http } from './http';

const firebase = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** Carregado sob demanda: sem Firebase configurado, ele nem é baixado. */
async function uploadToFirebase(file: File): Promise<string> {
  const { getApps, initializeApp } = await import('firebase/app');
  const { getDownloadURL, getStorage, ref, uploadBytes } =
    await import('firebase/storage');
  const app = getApps()[0] ?? initializeApp(firebase);
  const target = ref(getStorage(app), `images/${crypto.randomUUID()}`);
  await uploadBytes(target, file, { contentType: file.type });
  return getDownloadURL(target);
}

async function uploadToApi(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const { data } = await http.post<{ url: string }>('/uploads', body);
  return data.url;
}

export const uploadPhoto = firebase.storageBucket
  ? uploadToFirebase
  : uploadToApi;

export const photoUrl = (image: string) =>
  image.startsWith('/') ? `${API_URL}${image}` : image;
