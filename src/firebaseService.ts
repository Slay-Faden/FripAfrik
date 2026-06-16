import { db } from './firebase';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Product, BoutiqueReview } from './types';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from './data';

/**
 * Syncs the products collection from Firestore.
 * If Firestore has no documents, it seeds it automatically with INITIAL_PRODUCTS.
 */
export const syncProducts = (onUpdate: (products: Product[]) => void) => {
  const productsRef = collection(db, 'products');
  
  return onSnapshot(
    productsRef,
    async (snapshot) => {
      if (snapshot.empty) {
        console.log('Base de données Firestore vide. Amorçage des produits initiaux...');
        for (const item of INITIAL_PRODUCTS) {
          try {
            await setDoc(doc(db, 'products', item.id), item);
          } catch (err) {
            console.error('Erreur lors de l’amorçage du produit:', err);
          }
        }
      } else {
        const items: Product[] = [];
        snapshot.forEach((docSnap) => {
          items.push(docSnap.data() as Product);
        });
        // Sort newest first client-side to keep layout beautiful
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        onUpdate(items);
      }
    },
    (err) => {
      console.error('Erreur de synchronisation Firestore (Produits):', err);
    }
  );
};

/**
 * Syncs the reviews collection from Firestore.
 * Seeds with INITIAL_REVIEWS if empty.
 */
export const syncReviews = (onUpdate: (reviews: BoutiqueReview[]) => void) => {
  const reviewsRef = collection(db, 'reviews');
  
  return onSnapshot(
    reviewsRef,
    async (snapshot) => {
      if (snapshot.empty) {
        console.log('Base de données Firestore vide. Amorçage des avis initiaux...');
        for (const review of INITIAL_REVIEWS) {
          try {
            await setDoc(doc(db, 'reviews', review.id), review);
          } catch (err) {
            console.error('Erreur lors de l’amorçage de l’avis:', err);
          }
        }
      } else {
        const items: BoutiqueReview[] = [];
        snapshot.forEach((docSnap) => {
          items.push(docSnap.data() as BoutiqueReview);
        });
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        onUpdate(items);
      }
    },
    (err) => {
      console.error('Erreur de synchronisation Firestore (Avis):', err);
    }
  );
};

/**
 * Adds a new product to Firestore
 */
export const addProductToFirestore = async (p: Product) => {
  await setDoc(doc(db, 'products', p.id), p);
};

/**
 * Adds a new review to Firestore
 */
export const addReviewToFirestore = async (r: BoutiqueReview) => {
  await setDoc(doc(db, 'reviews', r.id), r);
};
