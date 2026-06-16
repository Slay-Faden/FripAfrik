import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Coins, Lock, Check, Landmark, Users, ClipboardList, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface AdminPanelModalProps {
  onClose: () => void;
  currentUser: { email: string; name: string } | null;
}

interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  sellerName: string;
}

interface OrderRecord {
  id: string;
  date: string;
  subtotal: number;
  discount: number;
  delivery: number;
  fee: number;
  total: number;
  paymentMethod: string;
  phone: string;
  buyerEmail: string;
  buyerName: string;
  items: OrderItem[];
}

export default function AdminPanelModal({ onClose, currentUser }: AdminPanelModalProps) {
  // Payout Account configuration
  const [provider, setProvider] = useState(() => {
    return localStorage.getItem('fripafrik_admin_payout_provider') || 'Wave';
  });
  const [phoneNumber, setPhoneNumber] = useState(() => {
    return localStorage.getItem('fripafrik_admin_payout_phone') || '+221 77 888 88 88';
  });
  const [ownerName, setOwnerName] = useState(() => {
    return localStorage.getItem('fripafrik_admin_payout_name') || 'FONDATEUR FRIPAFRIK';
  });

  // Orders log
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'sales' | 'withdrawals'>('sales');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [simulationStatus, setSimulationStatus] = useState<string | null>(null);

  useEffect(() => {
    // Load orders
    const savedOrders = localStorage.getItem('fripafrik_orders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error('Error loading history orders:', e);
      }
    }

    // Load withdrawals
    const savedWithdrawals = localStorage.getItem('fripafrik_withdrawals');
    if (savedWithdrawals) {
      try {
        setWithdrawals(JSON.parse(savedWithdrawals));
      } catch (e) {
        console.error('Error loading history withdrawals:', e);
      }
    }
  }, []);

  // Save Config
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('fripafrik_admin_payout_provider', provider);
    localStorage.setItem('fripafrik_admin_payout_phone', phoneNumber);
    localStorage.setItem('fripafrik_admin_payout_name', ownerName);
    
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2000);
  };

  // Calculate stats
  const totalSubtotal = orders.reduce((acc, order) => acc + (order.subtotal || 0), 0);
  const purchaseFees = orders.reduce((acc, order) => acc + (order.fee || 0), 0);
  const withdrawalFees = withdrawals.reduce((acc, w) => acc + (w.fee || 0), 0);
  const totalFeesEarned = purchaseFees + withdrawalFees;
  const totalSalesCount = orders.length;

  const triggerTransferSimulation = () => {
    if (totalFeesEarned <= 0) {
      alert("Votre cagnotte de frais est actuellement de 0 FCFA. Faites quelques simulations d'achats dans le panier pour encaisser les commissions de 5% !");
      return;
    }
    setSimulationStatus('processing');
    setTimeout(() => {
      setSimulationStatus('success');
    }, 2200);
  };

  if (!currentUser || currentUser.email !== 'daftok1@gmail.com') {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl p-8 max-w-sm text-center">
          <p className="text-red-600 font-bold mb-4">Accès Refusé</p>
          <p className="text-xs text-stone-650">Ce panneau d'administration de frais est exclusivement réservé au propriétaire fondateur de FripAfrik.</p>
          <button onClick={onClose} className="mt-4 bg-brand-brown text-white text-xs px-4 py-2 rounded-full">Fermer</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-brand-beige rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-brand-cream text-brand-dark"
      >
        {/* Header */}
        <div className="p-6 border-b border-brand-cream bg-brand-beige flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-700 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-brand-dark flex items-center space-x-1.5">
                <span>Panneau de Gestion des Frais (1/25 - 5%)</span>
                <span className="text-[9px] bg-amber-100 text-amber-850 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest border border-amber-300">
                  👑 Propriétaire Exclusif
                </span>
              </h2>
              <p className="text-[10px] text-brand-dark/50 font-bold uppercase tracking-wide">
                Configuration confidentielle de versement direct • Connecté avec {currentUser.email}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-400 hover:text-brand-dark transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-white grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs text-brand-dark">
          
          {/* LEFT: Stats & Secret Account configuration (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Real Stats Box */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-5 border border-amber-200 shadow-xs space-y-4">
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider flex items-center space-x-1">
                <Landmark className="w-3.5 h-3.5" />
                <span>Cagnotte des Frais FripAfrik</span>
              </span>
              
              <div>
                <span className="text-3xl font-black text-brand-brown">
                  {totalFeesEarned.toLocaleString()} FCFA
                </span>
                <p className="text-[9px] font-bold text-amber-800/70 mt-1 uppercase leading-normal">
                  Commissions cumulées de 5% sur les achats ({purchaseFees.toLocaleString()} F) et sur les retraits ({withdrawalFees.toLocaleString()} F).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 border-t border-amber-200 text-[10px] font-bold uppercase text-brand-dark/60">
                <div>
                  <span className="text-[8px] font-bold block text-stone-400">Commissions Achats</span>
                  <span className="text-xs text-brand-dark font-black">{purchaseFees.toLocaleString()} FCFA</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold block text-stone-400">Commissions Retraits</span>
                  <span className="text-xs text-brand-dark font-black">{withdrawalFees.toLocaleString()} FCFA</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold block text-stone-400">Transactions d'Achat</span>
                  <span className="text-xs text-stone-500 font-semibold">{totalSubtotal.toLocaleString()} F ({totalSalesCount} ventes)</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold block text-stone-400">Volume des Retraits</span>
                  <span className="text-xs text-stone-500 font-semibold">
                    {withdrawals.reduce((sum, w) => sum + (w.amount || 0), 0).toLocaleString()} F ({withdrawals.length} retraits)
                  </span>
                </div>
              </div>

              {/* simulated transfer button */}
              <button
                onClick={triggerTransferSimulation}
                className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition shadow-xs flex items-center justify-center space-x-1"
              >
                <span>🚀 Verser directement sur mon compte</span>
              </button>
            </div>

            {/* Secret Payout Destination Account */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <span className="text-[10px] uppercase font-extrabold text-brand-dark flex items-center space-x-1">
                  <Lock className="w-3.5 h-3.5 text-brand-brown" />
                  <span>Mon Compte Confidential</span>
                </span>
                <span className="text-[8px] bg-emerald-55 bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Sécurisé
                </span>
              </div>

              <p className="text-[10px] text-stone-500 leading-relaxed normal-case">
                C'est ici que sont acheminés directement les frais de 5% (1/25) récoltés à chaque achat. Ce numéro est <strong>strictement confidentiel</strong> et n'est jamais divulgué sur l'application.
              </p>

              <form onSubmit={handleSaveConfig} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Opérateur de versement</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-full py-2 px-4 text-xs font-bold text-brand-dark focus:ring-1 focus:ring-amber-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Wave">Wave Côte d’Ivoire / Sénégal</option>
                    <option value="Orange Money">Orange Money</option>
                    <option value="MTN MoMo">MTN Mobile Money</option>
                    <option value="Moov Money">Moov Money / Flooz</option>
                    <option value="Free Money">Free Money</option>
                    <option value="T-Money">T-Money (Togo)</option>
                    <option value="Ecobank Pay">Ecobank Pay</option>
                    <option value="NRL Pay">NRL Pay (Direct Transfer)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Numéro Secret de Réception *</label>
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-full py-2 px-4 text-xs font-bold text-brand-dark focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    placeholder="Ex: +221 77 123 45 67"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Nom du Titulaire de Compte</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-full py-2 px-4 text-xs font-bold text-brand-dark focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    placeholder="Ex: M. Daftok"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-stone-900 hover:bg-stone-850 text-white py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition flex items-center justify-center space-x-1"
                >
                  {saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Coordonnées Enregistrées !</span>
                    </>
                  ) : (
                    <span>Mettre à jour mon compte</span>
                  )}
                </button>
              </form>
            </div>

          </div>

          {/* RIGHT: Detailed Transactions & Orders Logs (7 cols) */}
          <div className="lg:col-span-7 space-y-4 flex flex-col h-full min-h-[360px]">
            
            {/* Tabs Selector */}
            <div className="flex border-b border-brand-cream shrink-0 text-[10.5px] font-black uppercase tracking-widest gap-2">
              <button 
                onClick={() => setActiveTab('sales')}
                className={`py-2 px-3 border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${activeTab === 'sales' ? 'border-brand-brown text-brand-brown' : 'border-transparent text-stone-400 hover:text-brand-dark'}`}
              >
                <span>📥 Achats ({orders.length})</span>
              </button>
              <button 
                onClick={() => setActiveTab('withdrawals')}
                className={`py-2 px-3 border-b-2 transition flex items-center space-x-1.5 cursor-pointer ${activeTab === 'withdrawals' ? 'border-brand-brown text-brand-brown' : 'border-transparent text-stone-400 hover:text-brand-dark'}`}
              >
                <span>📤 Retraits ({withdrawals.length})</span>
              </button>
            </div>

            {/* Simulated Simulation Notifications */}
            {simulationStatus && (
              <div className="p-3.5 rounded-xl border text-[11px] leading-relaxed transition-all shrink-0">
                {simulationStatus === 'processing' && (
                  <div className="flex items-center space-x-2 text-brand-brown bg-brand-brown/5 border-brand-brown/15">
                    <span className="w-3 h-3 rounded-full border border-brand-brown border-t-transparent animate-spin shrink-0" />
                    <span className="font-semibold">Passerelle confidentielle en action : Encaissement de {totalFeesEarned.toLocaleString()} FCFA vers le compte {provider} ({phoneNumber}). Veuillez patienter...</span>
                  </div>
                )}
                {simulationStatus === 'success' && (
                  <div className="bg-emerald-50 text-emerald-800 border-emerald-200 p-2.5 rounded-lg border">
                    <p className="font-bold flex items-center space-x-1">
                      <span>Versement Direct Confirmé ! 🎉</span>
                    </p>
                    <p className="mt-1 font-medium text-[10px]">
                      La totalité de vos fonds accumulés (<strong>{totalFeesEarned.toLocaleString()} FCFA</strong>) a été versée avec succès sur le compte <strong>{provider} ({phoneNumber})</strong> de {ownerName}. Aucun frais de réseau n'a été prélevé sur ce montant.
                    </p>
                    <button onClick={() => setSimulationStatus(null)} className="mt-2 text-[9px] underline font-bold uppercase text-emerald-900 block">Fermer la notification</button>
                  </div>
                )}
              </div>
            )}

            {/* List block */}
            <div className="flex-1 overflow-y-auto max-h-[380px] space-y-3 pr-1">
              {activeTab === 'sales' ? (
                orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-stone-400 text-center">
                    <span className="text-3xl mb-2">📜</span>
                    <p className="font-bold text-[10px] uppercase tracking-wider">Aucune commande enregistrée</p>
                    <p className="max-w-xs text-[10px] mt-1 text-stone-500 font-medium leading-relaxed">
                      Les commissions de 5% s'accumulent au fil des achats. Faites une transaction de test à l'aide d'un compte utilisateur pour voir l'historique et les calculs s'afficher ici.
                    </p>
                  </div>
                ) : (
                  orders.map((record) => (
                    <div 
                      key={record.id}
                      className="p-4 bg-stone-50/50 border border-stone-200/80 rounded-xl hover:border-stone-300 transition hover:bg-stone-50"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold border-b border-dashed border-stone-200 pb-2 mb-2">
                        <span className="text-brand-brown">{record.id}</span>
                        <span className="text-brand-dark/50">{record.date}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-brand-dark/70 uppercase font-sans">
                        <div>
                          <span className="text-[8px] font-bold block text-stone-400">Acheteur</span>
                          <span className="text-brand-dark truncate block max-w-[150px]">{record.buyerName}</span>
                          <span className="text-[8px] text-stone-400 lowercase block max-w-[150px] truncate">{record.buyerEmail}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-bold block text-stone-400">Frais d'achat exclusifs (5%)</span>
                          <span className="text-brand-brown font-black text-xs">+{record.fee.toLocaleString()} FCFA</span>
                        </div>
                      </div>

                      {/* Details and breakdown */}
                      <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] font-sans">
                        <div className="flex items-center space-x-1.5">
                          <span className="bg-stone-200 text-brand-dark text-[8px] px-1.5 py-0.5 rounded font-black uppercase">
                            {record.paymentMethod}
                          </span>
                          <span className="text-stone-400 max-w-[120px] truncate">{record.phone}</span>
                        </div>
                        <span className="font-bold text-brand-dark/80 text-[10px]">
                          Total payé : {record.total.toLocaleString()} FCFA
                        </span>
                      </div>

                      {/* mini item list */}
                      <div className="mt-2 bg-brand-beige/50 p-2 rounded-lg border border-brand-cream/60 space-y-1 shrink-0 font-sans">
                        {record.items?.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-[9px] text-stone-500 font-semibold uppercase">
                            <span className="truncate max-w-[180px]">{it.title} x{it.quantity}</span>
                            <span>{(it.price * it.quantity).toLocaleString()} F (Par v. {it.sellerName})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )
              ) : (
                withdrawals.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-stone-400 text-center font-sans">
                    <span className="text-3xl mb-2">💸</span>
                    <p className="font-bold text-[10px] uppercase tracking-wider">Aucun retrait enregistré</p>
                    <p className="max-w-xs text-[10px] mt-1 text-stone-500 font-medium leading-relaxed">
                      Faites des retraits depuis le portefeuille d'un compte vendeur pour voir s'afficher l'historique des commissions de 5% récupérées par FripAfrik sur les retraits.
                    </p>
                  </div>
                ) : (
                  withdrawals.map((w) => (
                    <div 
                      key={w.id}
                      className="p-4 bg-stone-50/50 border border-stone-200/80 rounded-xl hover:border-stone-300 transition hover:bg-stone-50 font-sans"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold border-b border-dashed border-stone-200 pb-2 mb-2">
                        <span className="text-amber-800">{w.id}</span>
                        <span className="text-brand-dark/50">{w.createdAt}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-brand-dark/70 uppercase">
                        <div>
                          <span className="text-[8px] font-bold block text-stone-400">Vendeur Bénéficiaire</span>
                          <span className="text-brand-dark font-black">{w.sellerName}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-bold block text-stone-400">Commission de Retrait (5%)</span>
                          <span className="text-brand-brown font-black text-xs">+{w.fee.toLocaleString()} FCFA</span>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[10px]">
                        <span className="bg-amber-100 text-amber-800 text-[8px] px-1.5 py-0.5 rounded font-black uppercase">
                          {w.provider} • {w.phone}
                        </span>
                        <span className="font-bold text-brand-dark/80 text-[10px]">
                          Montant retiré : {w.amount.toLocaleString()} FCFA (Nets : {w.received.toLocaleString()} F)
                        </span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>

            <div className="flex items-center space-x-2 bg-stone-100 p-3 rounded-lg border border-stone-200 shrink-0 text-[10px] leading-relaxed font-medium">
              <Info className="w-4 h-4 text-brand-brown shrink-0" />
              <span>
                FripAfrik perçoit 5% sur chaque transaction (achat et retrait d'argent). Les commissions cumulées s'affichent en temps réel dans votre cagnotte et sont transférables vers votre compte secret.
              </span>
            </div>

          </div>

        </div>
      </motion.div>
    </div>
  );
}
