import { Product, Seller } from './types';

export const SELLERS: Seller[] = [
  {
    id: 's1',
    name: 'Mame Diarra Fripe',
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=150&auto=format&fit=crop',
    rating: 4.9,
    listingsCount: 142,
    responseTime: 'En moins de 15 min',
    verified: true,
    location: 'Dakar, Sénégal'
  },
  {
    id: 's2',
    name: 'Yasmine Vintage Chic',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    rating: 4.8,
    listingsCount: 89,
    responseTime: 'En moins de 1h',
    verified: true,
    location: 'Abidjan, Côte d’Ivoire'
  },
  {
    id: 's3',
    name: 'Atelier Kofi Retro',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    rating: 4.7,
    listingsCount: 54,
    responseTime: 'En moins de 3h',
    verified: false,
    location: 'Lomé, Togo'
  },
  {
    id: 's4',
    name: 'Amadou Select',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
    rating: 4.9,
    listingsCount: 204,
    responseTime: 'En moins d’une heure',
    verified: true,
    location: 'Bamako, Mali'
  },
  {
    id: 's5',
    name: 'Le Vestiaire de Ngozi',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    rating: 4.6,
    listingsCount: 37,
    responseTime: 'En moins de 2h',
    verified: false,
    location: 'Douala, Cameroun'
  }
];

export const CATEGORIES = [
  'Tout',
  'Robes & Jupes',
  'Chemises & Vestes',
  'Wax & Pagne',
  'T-Shirts & Tops',
  'Pantalons & Shorts',
  'Accessoires & Sacs',
  'Meubles & Déco'
];

export const LOCATIONS = [
  'Toutes les villes',
  'Dakar',
  'Abidjan',
  'Lomé',
  'Bamako',
  'Cotonou',
  'Ouagadougou',
  'Niamey',
  'Conakry',
  'Yaoundé',
  'Douala',
  'Libreville',
  'Kinshasa',
  'N\'Djamena'
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Robe Vintage Ankara Originale',
    description: 'Magnifique robe cintrée vintage en véritable tissu Ankara (Wax hollandais). Motifs vibrants, super agréable à porter en été. Coupe évasée très élégante des années 90, avec finitions faites main.',
    price: 18500, // FCFA (~28 EUR)
    originalPrice: 35000,
    size: 'M / 38',
    brand: 'Ankara Vintage',
    condition: 'Excellent état',
    category: 'Wax & Pagne',
    image: 'https://images.unsplash.com/photo-1581375811776-be1131bda945?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[0],
    fabrics: ['Coton', 'Wax'],
    location: 'Dakar',
    views: 312,
    likes: 45,
    createdAt: '2026-06-12'
  },
  {
    id: 'p2',
    title: 'Veste en Jean Denim Custom Épaulettes Wax',
    description: 'Veste unisexe rétro oversize en denim épais, customisée à Lomé avec des inserts en tissu Wax sur les épaulettes et le col. Pièce unique chinée en friperie et upgradée avec amour.',
    price: 15000,
    originalPrice: 28000,
    size: 'L / 42',
    brand: 'Custom Fripe',
    condition: 'Très bon état',
    category: 'Chemises & Vestes',
    image: 'https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[2],
    fabrics: ['Denim', 'Wax', 'Coton'],
    location: 'Lomé',
    views: 189,
    likes: 32,
    createdAt: '2026-06-14'
  },
  {
    id: 'p3',
    title: 'Chemise en Soie Imprimée Baroque Rétro',
    description: 'Une vraie pépite ! Chemise fluide 100% soie avec des motifs géométriques et dorés baroques d’inspiration vintage. Manches bouffantes et boutons en laiton dorés.',
    price: 22000,
    originalPrice: 45000,
    size: 'S / 36',
    brand: 'Gianni Vintage',
    condition: 'Neuf avec étiquette',
    category: 'Chemises & Vestes',
    image: 'https://images.unsplash.com/photo-1607345366478-f9b936d8f58c?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[1],
    fabrics: ['Soie'],
    location: 'Abidjan',
    views: 420,
    likes: 88,
    createdAt: '2026-06-15'
  },
  {
    id: 'p4',
    title: 'Ensemble Jupe et Top Kente Style',
    description: 'Incroyable ensemble vintage deux pièces d’inspiration Kente traditionnel. Couleurs vives et texture tissée dense de grande qualité. Parfait pour les grandes occasions ou dépareillé.',
    price: 25000,
    originalPrice: 50000,
    size: 'M / 38',
    brand: 'Création Artisanale',
    condition: 'Excellent état',
    category: 'Wax & Pagne',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[1],
    fabrics: ['Coton Tissé', 'Kente'],
    location: 'Abidjan',
    views: 154,
    likes: 29,
    createdAt: '2026-06-11'
  },
  {
    id: 'p5',
    title: 'T-Shirt Rétro Coupe Boxy Color-Block',
    description: 'T-Shirt vintage des années 90 aux couleurs hyper vibrantes jaune et vert forêt. Coupe boxy bien lourde (heavyweight cotton). Légère patine d’usage qui lui donne un charme de fripe inimitable.',
    price: 8500,
    originalPrice: 15000,
    size: 'XL / 44',
    brand: 'Retro Master',
    condition: 'Très bon état',
    category: 'T-Shirts & Tops',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[3],
    fabrics: ['Coton'],
    location: 'Bamako',
    views: 98,
    likes: 12,
    createdAt: '2026-06-13'
  },
  {
    id: 'p6',
    title: 'Sac Seau en Cuir & Pagne Tissé Ashanti',
    description: 'Sublime sac en cuir marron naturel patiné avec inserts en pagne tissé Ashanti traditionnel fait main au métier à tisser. Poignée en cuir solide, fermeture par cordon de serrage.',
    price: 19500,
    originalPrice: 38000,
    size: 'Taille Unique',
    brand: 'Artisanat du Ghana',
    condition: 'Excellent état',
    category: 'Accessoires & Sacs',
    image: 'https://images.unsplash.com/photo-1584917865442-de8d4289739a?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[4],
    fabrics: ['Cuir', 'Coton Tissé'],
    location: 'Douala',
    views: 260,
    likes: 67,
    createdAt: '2026-06-14'
  },
  {
    id: 'p7',
    title: 'Robe Chemise Fluide Imprimé Léopard & Pagne',
    description: 'Une pièce d’une originalité folle. Cette robe chemise décontractée allie un col en pagne africain et une base fluide en imprimé léopard vintage chic. Très légère et fluide.',
    price: 16500,
    originalPrice: 32000,
    size: 'S / 36',
    brand: 'Inconnue Vintage',
    condition: 'Très bon état',
    category: 'Robes & Jupes',
    image: 'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[0],
    fabrics: ['Viscose', 'Wax'],
    location: 'Dakar',
    views: 110,
    likes: 18,
    createdAt: '2026-06-15'
  },
  {
    id: 'p8',
    title: 'Pantalon Large Palazzo vintage Orange coucher de soleil',
    description: 'Pantalon taille haute, jambes ultra-larges de couleur orange brûlée vibrante. Parfait pour une allure retro-chic des années 70. Tissu fluide qui ne froisse pas.',
    price: 14000,
    originalPrice: 26000,
    size: 'M / 38',
    brand: 'Classic Retro',
    condition: 'Bon état',
    category: 'Pantalons & Shorts',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[3],
    fabrics: ['Lin', 'Polyester'],
    location: 'Bamako',
    views: 147,
    likes: 22,
    createdAt: '2026-06-10'
  },
  {
    id: 'p9',
    title: 'Fauteuil Vintage en Rotin & Coussin Wax Sénégal',
    description: 'Splendide fauteuil de salon en rotin tressé à la main, restauré à Dakar avec un coussin d’assise moelleux en tissu Wax aux teintes chaudes terre-de-sienne. Style tropical vintage ultra chaleureux.',
    price: 49000,
    originalPrice: 85000,
    size: '80 x 85 cm',
    brand: 'Atelier Dakar Rotin',
    condition: 'Excellent état',
    category: 'Meubles & Déco',
    image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[0],
    fabrics: ['Rotin Naturel', 'Wax Coton'],
    location: 'Dakar',
    views: 245,
    likes: 56,
    createdAt: '2026-06-12'
  },
  {
    id: 'p10',
    title: 'Table Basse Rurale en Bois de Baobab Massif',
    description: 'Exceptionnelle table basse fabriquée à partir d’une tranche d’arbre de baobab tombé naturellement. Poncée très finement et huilée avec soin, elle préserve sa lisière brute éco-responsable. Pièce de collection lourde.',
    price: 85000,
    originalPrice: 150000,
    size: '110 x 60 cm',
    brand: 'Artisanat du Baobab',
    condition: 'Excellent état',
    category: 'Meubles & Déco',
    image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[1],
    fabrics: ['Bois de Baobab', 'Huile Bio'],
    location: 'Abidjan',
    views: 410,
    likes: 92,
    createdAt: '2026-06-14'
  },
  {
    id: 'p11',
    title: 'Tabouret Nyamwezi Sculpté d’une Seule Pièce',
    description: 'Tabouret traditionnel d’Afrique de l’Est (inspiration Nyamwezi) sculpté dans un seul tronc de bois dur foncé. Parfait comme assise complémentaire chic ou table de chevet d’esprit ethnique vintage.',
    price: 32000,
    originalPrice: 55000,
    size: 'Diamètre 35 cm',
    brand: 'Ancien d’Afrique',
    condition: 'Très bon état',
    category: 'Meubles & Déco',
    image: 'https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[2],
    fabrics: ['Bois de Fromager', 'Cire d’abeille'],
    location: 'Lomé',
    views: 184,
    likes: 31,
    createdAt: '2026-06-11'
  },
  {
    id: 'p12',
    title: 'Console Fine en Bambou Sauvage et Lin',
    description: 'Jolie console idéale pour une entrée ou un couloir, conçue en bambou local rigide verni. Trois étagères légères et un design puriste d’inspiration éco-conceptuelle. Très léger à déplacer.',
    price: 28000,
    originalPrice: 48000,
    size: '95 x 30 x 75 cm',
    brand: 'Bamako Concept',
    condition: 'Neuf avec étiquette',
    category: 'Meubles & Déco',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1db207f62?q=80&w=600&auto=format&fit=crop',
    seller: SELLERS[3],
    fabrics: ['Bambou', 'Sangles de Lin'],
    location: 'Bamako',
    views: 142,
    likes: 27,
    createdAt: '2026-06-15'
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'r1',
    sellerId: 's1',
    rating: 5,
    userName: 'Kadiatou B.',
    comment: 'Superbe vendeuse ! Robes d\'une qualité incroyable et service de livraison très rapide à Dakar.',
    createdAt: '2026-06-14'
  },
  {
    id: 'r2',
    sellerId: 's1',
    rating: 4,
    userName: 'Moussa D.',
    comment: 'Très belle boutique et vêtements propres. Vendeuse souple sur le marchandage.',
    createdAt: '2026-06-13'
  },
  {
    id: 'r_s1_3',
    sellerId: 's1',
    rating: 5,
    userName: 'Fatou K.',
    comment: 'Franchement rien à dire, articles propres repassés, parfumés, au top.',
    createdAt: '2026-06-11'
  },
  {
    id: 'r_s1_4',
    sellerId: 's1',
    rating: 5,
    userName: 'Abdoulaye N.',
    comment: 'Un plaisir d\'acheter chez Mame Diarra, très rapide d\'expédition.',
    createdAt: '2026-06-09'
  },
  {
    id: 'r_s1_5',
    sellerId: 's1',
    rating: 5,
    userName: 'Sokhna M.',
    comment: 'Ravi de mes transactions, vendeur de confiance !',
    createdAt: '2026-06-05'
  },
  {
    id: 'r_s1_6',
    sellerId: 's1',
    rating: 4,
    userName: 'Amadou L.',
    comment: 'Très belle boutique avec beaucoup de choix.',
    createdAt: '2026-05-28'
  },
  {
    id: 'r3',
    sellerId: 's2',
    rating: 5,
    userName: 'Awa K.',
    comment: 'Les articles vintage de Yasmine sont toujours impeccables. Emballé avec soin. Je recommande d\'Abidjan !',
    createdAt: '2026-06-15'
  },
  {
    id: 'r_s2_2',
    sellerId: 's2',
    rating: 5,
    userName: 'Jessica T.',
    comment: 'Le top du vintage sur dakar/abidjan ! Incroyable.',
    createdAt: '2026-06-12'
  },
  {
    id: 'r_s2_3',
    sellerId: 's2',
    rating: 5,
    userName: 'Clarisse O.',
    comment: 'Qualité luxe pour de la fripe chic. Très réactive !',
    createdAt: '2026-06-08'
  },
  {
    id: 'r_s2_4',
    sellerId: 's2',
    rating: 5,
    userName: 'Mariam D.',
    comment: 'Livraison express et t-shirts super originaux.',
    createdAt: '2026-06-02'
  },
  {
    id: 'r_s2_5',
    sellerId: 's2',
    rating: 4,
    userName: 'Chloe V.',
    comment: 'Articles conformes en tout point, impeccable.',
    createdAt: '2026-05-20'
  },
  {
    id: 'r_s2_6',
    sellerId: 's2',
    rating: 5,
    userName: 'Zeynab S.',
    comment: 'Ma boutique fripe préférée en ligne désormais.',
    createdAt: '2026-05-15'
  },
  {
    id: 'r4',
    sellerId: 's3',
    rating: 4,
    userName: 'Koffi A.',
    comment: 'Des pièces rétro vraiment authentiques. Bon accueil à Lomé.',
    createdAt: '2026-06-10'
  },
  {
    id: 'r5',
    sellerId: 's4',
    rating: 5,
    userName: 'Fousseyni T.',
    comment: 'Amadou propose d\'excellentes pièces à Bamako ! Marchandage agréable.',
    createdAt: '2026-06-12'
  }
];

