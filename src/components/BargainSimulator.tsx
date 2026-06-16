import React, { useState, useEffect, useRef } from 'react';
import { Product, Message } from '../types';
import { Send, Check, AlertCircle, ShoppingBag, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playMarketSound } from '../utils/audio';

interface BargainSimulatorProps {
  product: Product;
  onAcceptOffer: (acceptedPrice: number) => void;
  onClose: () => void;
}

export default function BargainSimulator({ product, onAcceptOffer, onClose }: BargainSimulatorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [offerInput, setOfferInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [resolvedPrice, setResolvedPrice] = useState<number | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const triggerError = (msg: string) => {
    setErrorAlert(msg);
    playMarketSound('pop');
    setTimeout(() => {
       setErrorAlert(null);
    }, 4000);
  };

  // Initial welcome message from the seller
  useEffect(() => {
    setMessages([
      {
        id: 'init-1',
        sender: 'seller',
        text: `Salut ! Merci pour ton intérêt pour mon article "${product.title}". Il est affiché à ${product.price.toLocaleString()} FCFA, mais on est au marché ici, on peut discuter un peu ! 😉 Quelle est ton offre ?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [product]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOffer = parseFloat(offerInput.replace(/\s/g, ''));
    if (isNaN(cleanOffer) || cleanOffer <= 0) {
      triggerError('Veuillez entrer une offre valide (uniquement des chiffres > 0).');
      return;
    }

    if (cleanOffer > product.price) {
      triggerError(`Votre offre ne peut pas dépasser le prix de vente d'origine (${product.price.toLocaleString()} FCFA) !`);
      return;
    }

    playMarketSound('click');

    const userMsgId = 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    const newMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: `Je te propose ${cleanOffer.toLocaleString()} FCFA.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      offerAmount: cleanOffer
    };

    setMessages((prev) => [...prev, newMsg]);
    setOfferInput('');
    setIsTyping(true);

    // Simulate seller response after delay
    setTimeout(() => {
      setIsTyping(false);
      playMarketSound('pop'); // Play chat message notification sound
      
      let sellerResponseText = '';
      let status: 'accepted' | 'declined' | 'pending' = 'pending';
      let suggestedPrice: number | null = null;

      const priceRatio = cleanOffer / product.price;

      if (priceRatio < 0.5) {
        // Offer is insultingly low
        const insultResponses = [
          `Ah mon ami(e), ${cleanOffer.toLocaleString()} FCFA ? Tu veux m'envoyer en faillite totale ? Même au marché de Colobane ou d'Adjamé on ne brade pas à ce prix là ! Fais une vraie offre sérieuse, s'il te plaît.`,
          `Haba ! ${cleanOffer.toLocaleString()} FCFA pour du vrai tissu de qualité issu de ma sélection privée ? C'est trop petit ! Fais un gros effort s'il te plaît.`,
          `Lol ! Tu rigoles j'espère ? 😂 Je ne peux même pas payer le transport de l'article avec ça. Faisons les choses sérieusement, je garde mon prix ou alors propose quelque chose de raisonnable.`
        ];
        sellerResponseText = insultResponses[Math.floor(Math.random() * insultResponses.length)];
        status = 'declined';
      } else if (priceRatio >= 0.5 && priceRatio < 0.75) {
        // Lower limit but negotiable
        suggestedPrice = Math.round(product.price * 0.88);
        sellerResponseText = `C'est encore un peu timide pour une pièce en cet état (${product.condition.toLowerCase()}). Je veux bien faire un geste parce que c'est toi, mais descendons au juste milieu : disons ${suggestedPrice.toLocaleString()} FCFA et on fait affaire ?`;
        status = 'pending';
      } else if (priceRatio >= 0.75 && priceRatio < 0.9) {
        // Pretty good bargain, very close
        suggestedPrice = Math.round(product.price * 0.92);
        const bargainResponses = [
          `Tu sais négocier toi ! On sent l'expérience du marché. Je te propose de couper la poire en deux à ${suggestedPrice.toLocaleString()} FCFA. Ça te va ?`,
          `Tu es très fort(e) en affaires ! On se met d'accord sur ${suggestedPrice.toLocaleString()} FCFA ? C'est mon dernier mot, et tout le monde est gagnant !`,
          `Allez, j'aime ta réactivité ! Faisons ${suggestedPrice.toLocaleString()} FCFA pour boucler la vente maintenant.`
        ];
        sellerResponseText = bargainResponses[Math.floor(Math.random() * bargainResponses.length)];
        status = 'pending';
      } else {
        // Excellent offer, accept immediately!
        sellerResponseText = `Franchement, tu es super raisonnable. C'est d'accord pour ${cleanOffer.toLocaleString()} FCFA ! Je t'accorde cette réduction immédiate. Tu peux l'ajouter à ton panier à ce prix ! 🎉`;
        status = 'accepted';
        setResolvedPrice(cleanOffer);
        playMarketSound('money'); // Play cash register
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'response-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
          sender: 'seller',
          text: sellerResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          offerAmount: suggestedPrice || undefined,
          status
        }
      ]);
    }, 1500);
  };

  const handleAcceptSellerCounterOffer = (counterAmount: number) => {
    setIsTyping(true);
    playMarketSound('click');
    setTimeout(() => {
      setIsTyping(false);
      playMarketSound('money'); // Play cash register deal chimes
      setResolvedPrice(counterAmount);
      setMessages((prev) => [
        ...prev,
        {
          id: 'accept-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
          sender: 'seller',
          text: `Merveilleux ! On s'accorde sur ${counterAmount.toLocaleString()} FCFA. L'article est bloqué pour toi. Ajoute-le vite au panier avant qu'un autre client ne le prenne ! 🛍️`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 800);
  };

  return (
    <div className="flex flex-col h-[500px] bg-brand-beige rounded-xl border border-brand-cream overflow-hidden font-sans">
      {/* Mini Seller Profile Header */}
      <div className="bg-brand-beige border-b border-brand-cream p-4 flex items-center justify-between text-brand-dark">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img
              src={product.seller.avatar}
              alt={product.seller.name}
              className="w-10 h-10 rounded-full object-cover border border-brand-cream"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-brand-beige"></span>
          </div>
          <div>
            <h4 className="font-extrabold text-xs text-brand-dark uppercase tracking-wide">{product.seller.name}</h4>
            <p className="text-[9px] uppercase text-brand-brown font-black tracking-wider mt-0.5">Boutique Pro • Répond rapidement</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-brand-dark/60 bg-white border border-brand-cream px-3 py-1 rounded-full uppercase font-bold tracking-wider">
            Original : {product.price.toLocaleString()} F
          </span>
        </div>
      </div>

      {/* Message History area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[360px]">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl p-3 text-xs font-semibold leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-brand-brown text-white rounded-br-none'
                : 'bg-white text-brand-dark rounded-bl-none border border-brand-cream'
            }`}>
              <p className="whitespace-pre-line">{msg.text}</p>
              
              {/* If seller proposes a counter offer, show action buttons */}
              {msg.sender === 'seller' && msg.offerAmount && msg.status === 'pending' && !resolvedPrice && (
                <div className="mt-3 pt-2 border-t border-brand-cream flex flex-wrap gap-2">
                  <button
                    onClick={() => handleAcceptSellerCounterOffer(msg.offerAmount!)}
                    className="flex-1 bg-brand-brown hover:bg-brand-brown/95 text-white px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>D'accord pour {msg.offerAmount.toLocaleString()} FCFA</span>
                  </button>
                </div>
              )}
              
              <div className="mt-1.5 flex items-center justify-end">
                <span className={`text-[8px] font-bold uppercase tracking-wide ${msg.sender === 'user' ? 'text-white/60' : 'text-brand-dark/40'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-brand-cream rounded-xl rounded-bl-none p-3">
              <div className="flex space-x-1.5 items-center h-4 px-1">
                <div className="w-2 h-2 bg-brand-brown rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-brand-brown rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-brand-brown rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bargaining Action area */}
      <div className="p-4 bg-brand-beige border-t border-brand-cream relative">
        <AnimatePresence>
          {errorAlert && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-16 left-4 right-4 bg-red-50 text-red-900 border border-red-200/60 p-2.5 rounded-xl flex items-center space-x-2 text-[10px] font-semibold uppercase tracking-wide shadow-md z-12"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorAlert}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {!resolvedPrice ? (
          <form onSubmit={handleSendOffer} className="flex space-x-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={offerInput}
                onChange={(e) => setOfferInput(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Votre prix d'offre (ex: 15000)"
                className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-4 pr-16 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark placeholder-gray-400 font-bold"
                disabled={isTyping}
              />
              <span className="absolute right-4 top-3 text-[10px] text-brand-dark/40 font-bold">
                FCFA
              </span>
            </div>
            <button
              type="submit"
              disabled={isTyping || !offerInput}
              className="bg-brand-brown hover:bg-brand-brown/95 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1.5 cursor-pointer"
            >
              <span>Négocier</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center p-3.5 text-center bg-emerald-50 rounded-xl border border-emerald-250/50">
            <div className="flex items-center space-x-1.5 text-emerald-800 font-black text-xs uppercase tracking-wide">
              <Check className="w-4 h-4" />
              <span>Marchander réussi ! Prix convenu : {resolvedPrice.toLocaleString()} FCFA</span>
            </div>
            <p className="text-[10px] text-emerald-850/70 font-semibold uppercase mt-1">Vous bénéficiez d'un rabais exclusif de {(product.price - resolvedPrice).toLocaleString()} FCFA !</p>
            <button
              onClick={() => onAcceptOffer(resolvedPrice)}
              className="w-full mt-3 bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ajouter au panier à {resolvedPrice.toLocaleString()} FCFA</span>
            </button>
          </div>
        )}
        <div className="mt-2.5 flex items-center justify-center space-x-1 text-[9px] uppercase tracking-wider font-semibold text-brand-dark/40">
          <AlertCircle className="w-3.5 h-3.5 text-brand-brown shrink-0" />
          <span>Marchander loyal : proposez des prix raisonnables !</span>
        </div>
      </div>
    </div>
  );
}
