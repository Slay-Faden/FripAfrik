export interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number; // e.g. 4.8
  listingsCount: number;
  responseTime: string; // e.g. "En moins de 1h"
  verified: boolean;
  location: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number; // in XOF / CFA or EUR (let's use FCFA or Euros, we can let user toggle, but FCFA/Euro is very authentic!)
  originalPrice?: number;
  size: string;
  brand: string;
  condition: 'Neuf avec étiquette' | 'Excellent état' | 'Très bon état' | 'Bon état';
  category: string;
  image: string;
  seller: Seller;
  fabrics: string[]; // e.g. ["Wax", "Coton"]
  location: string; // e.g. "Dakar", "Abidjan", "Douala", "Lomé"
  views: number;
  likes: number;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Message {
  id: string;
  sender: 'user' | 'seller';
  text: string;
  timestamp: string;
  offerAmount?: number;
  status?: 'accepted' | 'declined' | 'pending';
}

export interface BoutiqueReview {
  id: string;
  sellerId: string;
  rating: number; // 1 to 5 stars
  userName: string;
  comment: string;
  createdAt: string;
}

export interface SellerNotification {
  id: string;
  sellerId?: string;
  sellerName: string; // key to match seller name
  type: 'purchase' | 'review';
  text: string;
  createdAt: string;
  read: boolean;
  amount?: number;
  productTitle?: string;
  rating?: number;
}

