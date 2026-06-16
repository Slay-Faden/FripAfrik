import React from 'react';
import { Search, ShoppingBag, Heart, Sparkles, Store, LogOut, UserCheck, Sofa, Volume2, VolumeX } from 'lucide-react';

interface NavbarProps {
  onSearchChange: (search: string) => void;
  searchValue: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSellModal: () => void;
  onToggleShowFavorites: () => void;
  showFavoritesOnly: boolean;
  favoritesCount: number;
  currentUser: { email: string; name: string } | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  activeTab: 'market' | 'boutiques';
  onTabChange: (tab: 'market' | 'boutiques') => void;
  onOpenAdminPanel?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function Navbar({
  onSearchChange,
  searchValue,
  cartCount,
  onOpenCart,
  onOpenSellModal,
  onToggleShowFavorites,
  showFavoritesOnly,
  favoritesCount,
  currentUser,
  onOpenAuth,
  onLogout,
  activeTab,
  onTabChange,
  onOpenAdminPanel,
  isMuted,
  onToggleMute,
}: NavbarProps) {
  return (
    <header className="sticky top-0 bg-brand-beige text-brand-dark z-40 border-b border-brand-cream font-sans shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo brand & Mobile buttons */}
          <div className="flex items-center justify-between">
            <div 
              onClick={() => onTabChange('market')} 
              className="flex items-center space-x-2 cursor-pointer group"
            >
              <div>
                <h1 className="text-2xl font-black tracking-tight text-brand-brown uppercase select-none">
                  FRIPAFRIK
                </h1>
                <p className="text-[9px] text-brand-dark/50 font-bold tracking-widest leading-none uppercase mt-0.5">La Friperie Africaine Chic</p>
              </div>
            </div>

            {/* Micro layout helper mobile */}
            <div className="flex items-center space-x-2.5 md:hidden">
              <button 
                onClick={onToggleMute}
                className="p-2 rounded-full border border-stone-300/60 text-brand-dark/70 hover:text-brand-dark bg-white/50 cursor-pointer"
                title={isMuted ? "Activer les sons" : "Désactiver les sons"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-stone-500" /> : <Volume2 className="w-3.5 h-3.5 text-brand-brown" />}
              </button>
              <button 
                onClick={onToggleShowFavorites}
                className={`relative p-2 rounded-full border border-stone-300/60 ${showFavoritesOnly ? 'text-red-600 bg-red-100/30' : 'text-brand-dark/70 hover:text-brand-dark bg-white/50'}`}
              >
                <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {favoritesCount}
                  </span>
                )}
              </button>
              <button 
                onClick={onOpenCart}
                className="relative p-2 text-brand-dark/70 hover:text-brand-dark bg-white/50 border border-stone-300/60 rounded-full"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-brown text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Core Tabs Toggler Section */}
          <div className="flex justify-center md:justify-start space-x-1 p-1 bg-stone-200/50 rounded-full border border-stone-300/40 max-w-xs mx-auto md:mx-0">
            <button
              onClick={() => onTabChange('market')}
              className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                activeTab === 'market' 
                  ? 'bg-brand-brown text-white shadow-xs' 
                  : 'text-brand-dark/60 hover:text-brand-dark'
              }`}
            >
              <ShoppingBag className="w-3 h-3 shrink-0" />
              <span>Le Marché</span>
            </button>
            <button
              onClick={() => onTabChange('boutiques')}
              className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
                activeTab === 'boutiques' 
                  ? 'bg-brand-brown text-white shadow-xs' 
                  : 'text-brand-dark/60 hover:text-brand-dark'
              }`}
            >
              <Store className="w-3 h-3 shrink-0" />
              <span>Les Boutiques</span>
            </button>
          </div>

          {/* Search bar segment */}
          <div className="flex-1 max-w-xs mx-auto w-full md:mx-4">
            <div className="relative">
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher des pépites..."
                className="w-full bg-white/60 border border-stone-300 rounded-full py-1.5 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-brown focus:bg-white transition text-brand-dark placeholder-stone-400"
              />
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-stone-400" />
            </div>
          </div>

          {/* Right Controls Actions desktop */}
          <div className="hidden md:flex items-center space-x-2.5">
            
            {/* Exclusive Founder Fee Collection Dashboard portal */}
            {currentUser?.email === 'daftok1@gmail.com' && onOpenAdminPanel && (
              <button
                onClick={onOpenAdminPanel}
                className="bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-extrabold px-3.5 py-1.5 rounded-full text-[10px] uppercase tracking-wider transition flex items-center space-x-1 shrink-0 animate-pulse"
                title="Mon Compte Secret de Frais (5%)"
              >
                <span>👑 Ma Cagnotte (5%)</span>
              </button>
            )}

            {/* User Session status */}
            {currentUser ? (
              <div className="flex items-center space-x-2 shopify-gold-glass border-2 border-brand-brown/15 rounded-full pl-3.5 pr-2.5 py-1.5">
                <UserCheck className="w-3.5 h-3.5 text-brand-brown shrink-0" />
                <span className="text-[10px] uppercase font-extrabold text-brand-dark max-w-[100px] truncate">
                  {currentUser.name}
                </span>
                <button
                  onClick={onLogout}
                  title="Déconnexion"
                  className="p-1 rounded-full text-brand-brown hover:bg-brand-brown hover:text-white transition cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="shopify-glass-btn px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
              >
                S'inscrire
              </button>
            )}

            {/* Favorites filter toggle button */}
            <button
              onClick={onToggleShowFavorites}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 border rounded-full text-xs font-black uppercase tracking-wider transition hover:scale-105 active:scale-95 shadow-2xs cursor-pointer ${
                showFavoritesOnly 
                  ? 'bg-red-50 text-red-700 border-red-200' 
                  : 'shopify-glass-btn'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              <span className="text-xs">({favoritesCount})</span>
            </button>

            {/* Cart Trigger */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center space-x-1.5 shopify-glass-btn px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 shadow-2xs cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-brand-brown" />
              {cartCount > 0 && (
                <span className="bg-brand-brown text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Sound mute state controller desktop */}
            <button 
              onClick={onToggleMute}
              className="p-2 bg-white/40 hover:bg-white border border-stone-300/80 hover:border-stone-400 rounded-full text-brand-dark/80 transition cursor-pointer flex items-center justify-center h-8 w-8 hover:scale-105"
              title={isMuted ? "Activer l'ambiance sonore" : "Couper le son de l'ambiance"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-stone-400" /> : <Volume2 className="w-4 h-4 text-brand-brown" />}
            </button>

            {/* Add product action button */}
            <button
              onClick={onOpenSellModal}
              className="shopify-glass-btn border-brand-brown hover:bg-brand-brown hover:text-white px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider transition shadow-md flex items-center space-x-1.5 shrink-0 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-brown fill-current hover:text-white" />
              <span>Vendre</span>
            </button>

          </div>

          {/* Quick Session display for mobile under navbar */}
          <div className="flex md:hidden items-center justify-between py-1 border-t border-brand-cream/40 text-[10px] font-semibold text-brand-dark/60">
            {currentUser ? (
              <div className="flex items-center space-x-1.5">
                <UserCheck className="w-3.5 h-3.5 text-brand-brown" />
                <span className="uppercase text-brand-brown italic">Salut, {currentUser.name} !</span>
                <button 
                  onClick={onLogout} 
                  className="text-stone-400 font-bold underline uppercase ml-1.5 cursor-pointer text-[8px]"
                >
                  Quitter
                </button>
              </div>
            ) : (
              <button 
                onClick={onOpenAuth} 
                className="text-brand-brown uppercase tracking-wider underline font-bold cursor-pointer"
              >
                Inscrivez-vous d'abord
              </button>
            )}
            
            {currentUser?.email === 'daftok1@gmail.com' && onOpenAdminPanel && (
              <button
                onClick={onOpenAdminPanel}
                className="bg-amber-100 text-amber-950 border border-amber-300 px-2 py-1 rounded-full text-[8.5px] font-extrabold uppercase shrink-0"
              >
                👑 Cagnotte
              </button>
            )}

            <button 
              onClick={onOpenSellModal}
              className="bg-brand-brown text-white px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Vendre</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
