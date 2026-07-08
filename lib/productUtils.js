// lib/productUtils.js
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export function createProductSlug(name) {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function getAllProducts() {
  try {
    const snapshot = await getDocs(collection(db, 'products'));
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Firestore error:', error);
    return [];
  }
}

export async function getProductBySlug(slug) {
  try {
    const allProducts = await getAllProducts();
    return allProducts.find(p => createProductSlug(p.name) === slug) || null;
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}

export async function getProductById(productId) {
  try {
    const docRef = doc(db, 'products', productId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}