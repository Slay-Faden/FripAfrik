import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, User, ShieldCheck, Sparkles, LogIn, ArrowRight, CheckCircle2, ShoppingBag, Eye, Heart, Sunset, Moon, Sun, Lock, EyeOff, Key, MessageSquare } from 'lucide-react';
import { playMarketSound } from '../utils/audio';

interface LandingPageProps {
  onBypass: () => void;
  onSuccess: (user: { email: string; name: string }) => void;
  isDarkMode: boolean;
  onToggleTheme?: () => void;
}

export default function LandingPage({ onBypass, onSuccess, isDarkMode, onToggleTheme }: LandingPageProps) {
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // OTP login states
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [typedOtp, setTypedOtp] = useState('');

  // Sample items to showcase stylishly in a Shopify-like layout
  const previewProducts = [
    {
      title: "Robe Vintage Ankara",
      price: "18 500 XOF",
      category: "Wax & Pagne",
      image: "https://images.unsplash.com/photo-1581375811776-be1131bda945?q=80&w=350&auto=format&fit=crop",
      badge: "Excellent état"
    },
    {
      title: "Veste Denim Custom",
      price: "15 000 XOF",
      category: "Chemises & Vestes",
      image: "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=350&auto=format&fit=crop",
      badge: "Très bon état"
    },
    {
      title: "Chemise en Soie Baroque",
      price: "22 000 XOF",
      category: "Chemises & Vestes",
      image: "https://images.unsplash.com/photo-1607345366478-f9b936d8f58c?q=80&w=350&auto=format&fit=crop",
      badge: "Neuf avec étiquette"
    },
    {
      title: "Ensemble Jupe Kente Style",
      price: "25 000 XOF",
      category: "Wax & Pagne",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=350&auto=format&fit=crop",
      badge: "Excellent"
    }
  ];

  const getRegisteredAccounts = (): Record<string, { name: string; password?: string }> => {
    try {
      const saved = localStorage.getItem('fripafrik_credentials');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  };

  const registerAccount = (userEmail: string, userName: string, userPass: string) => {
    try {
      const accounts = getRegisteredAccounts();
      accounts[userEmail.toLowerCase()] = { name: userName, password: userPass };
      localStorage.setItem('fripafrik_credentials', JSON.stringify(accounts));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendOtp = () => {
    setError('');
    setInfo('');
    if (!email) {
      setError("Veuillez saisir votre adresse email d'abord.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Veuillez saisir une adresse email valide.");
      return;
    }

    // Generate simulated 6-digit OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedOtp(code);
    setOtpSent(true);
    setInfo(`Simulé : Un code d'accès de 6 chiffres a été virtuellement envoyé à ${email}.`);
  };

  const verifyOtpAndLogin = () => {
    setError('');
    if (typedOtp !== simulatedOtp) {
      setError("Le code OTP saisi est incorrect. Saisissez le code de simulation orange.");
      return;
    }

    const accounts = getRegisteredAccounts();
    const existingAcc = accounts[email.toLowerCase()];
    const calculatedName = existingAcc ? existingAcc.name : email.split('@')[0];

    if (!existingAcc) {
      registerAccount(email, calculatedName, 'FripAfrik123!');
    }

    const userData = { email, name: calculatedName };
    localStorage.setItem('fripafrik_user', JSON.stringify(userData));
    playMarketSound('success');
    onSuccess(userData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email) {
      setError("L'adresse email est requise.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Veuillez saisir une adresse email valide.");
      return;
    }

    const accounts = getRegisteredAccounts();

    if (isSignUp) {
      if (!name) {
        setError("Le nom de boutique ou pseudo est requis.");
        return;
      }
      if (!password || password.length < 6) {
        setError("Le mot de passe de sécurité doit contenir au moins 6 caractères.");
        return;
      }

      if (accounts[email.toLowerCase()]) {
        setError("Cette adresse email est déjà enregistrée. Veuillez vous connecter.");
        return;
      }

      registerAccount(email, name, password);

      const userData = { email, name };
      localStorage.setItem('fripafrik_user', JSON.stringify(userData));
      playMarketSound('success');
      onSuccess(userData);
    } else {
      // Login with password
      if (!password) {
        setError("Veuillez saisir votre mot de passe pour vous connecter.");
        return;
      }

      const existingAcc = accounts[email.toLowerCase()];

      if (!existingAcc) {
        // Auto register to optimize interactive demo/UX
        registerAccount(email, email.split('@')[0], password);
        const userData = { email, name: email.split('@')[0] };
        localStorage.setItem('fripafrik_user', JSON.stringify(userData));
        playMarketSound('success');
        onSuccess(userData);
        return;
      }

      if (existingAcc.password && existingAcc.password !== password) {
        setError("Mot de passe incorrect pour cette adresse email. Utilisez l'option de connexion sans mot de passe au besoin.");
        return;
      }

      const userData = { email, name: existingAcc.name || email.split('@')[0] };
      localStorage.setItem('fripafrik_user', JSON.stringify(userData));
      playMarketSound('success');
      onSuccess(userData);
    }
  };

  const handleSkip = () => {
    playMarketSound('click');
    onBypass();
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col justify-between overflow-x-hidden ${
      isDarkMode 
        ? 'dark bg-[#12100c] text-stone-100 selection:bg-brand-saffron/20' 
        : 'bg-brand-beige text-brand-dark selection:bg-brand-brown/10'
    }`}>
      {/* 1. TOP NAV / HEADER */}
      <header className={`border-b sticky top-0 z-50 py-3 px-4 sm:px-6 lg:px-8 transition-colors ${
        isDarkMode 
          ? 'bg-[#1b1915]/90 border-stone-800/80 backdrop-blur-md' 
          : 'bg-[#faf6ee]/90 border-brand-cream/60 backdrop-blur-md'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo with Signature styling */}
          <div className="flex items-center space-x-2.5">
            <span className="font-signature text-4xl md:text-5xl text-brand-brown hover:scale-105 transition duration-300 drop-shadow-xs select-none block">
              FripAfrik
            </span>
            <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
              isDarkMode ? 'bg-brand-saffron/10 text-brand-saffron' : 'bg-brand-brown/10 text-brand-brown'
            }`}>
              Seconde main d'exception
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className={`p-2 rounded-full border transition cursor-pointer ${
                  isDarkMode 
                    ? 'border-stone-800 hover:bg-stone-800 text-amber-500' 
                    : 'border-brand-cream hover:bg-brand-cream/30 text-brand-brown'
                }`}
                title={isDarkMode ? "Activer le mode clair" : "Activer le mode sombre"}
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            )}

            <span className={`hidden md:inline-flex items-center text-[10px] font-black uppercase tracking-wider ${
              isDarkMode ? 'text-stone-400' : 'text-stone-500'
            }`}>
              🟢 Dakar • Abidjan • Lomé
            </span>

            {/* SKIP BUTTON IN HEADER - ACCESSIBLE & MORE VISIBLE */}
            <button
              onClick={handleSkip}
              className={`text-xs font-extrabold uppercase tracking-widest px-4 py-2 rounded-full border shadow-2xs hover:shadow-xs transition cursor-pointer flex items-center space-x-1 ${
                isDarkMode 
                  ? 'border-stone-800 bg-[#1b1915] hover:bg-stone-850 text-brand-saffron' 
                  : 'border-brand-cream bg-white hover:bg-[#faf6ee] text-brand-brown'
              }`}
            >
              <span>Découvrir sans compte</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO GRID (SHOPIFY INSPIRED SPLIT HERO) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 flex flex-col lg:flex-row items-center gap-10">
        
        {/* LEFT INSPIRED COLUMN: TITLE, PRESENTATION, CHOOSE SKIP CARD */}
        <div className="w-full lg:w-1/2 space-y-6 text-left">
          <div className={`inline-flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${
            isDarkMode 
              ? 'bg-brand-saffron/10 text-brand-saffron border-brand-saffron/15' 
              : 'bg-brand-brown/10 text-brand-brown border-brand-cream'
          }`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fripes & Créations durables d'Afrique</span>
          </div>

          <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-[1.1] mb-2 ${
            isDarkMode ? 'text-white' : 'text-brand-dark'
          }`}>
            Dénichez des pièces <span className="italic font-light text-brand-brown relative">
              uniques
              <span className="absolute left-0 bottom-1 w-full h-1 bg-brand-brown/20 -rotate-1 rounded-sm"></span>
            </span> de friperie.
          </h1>

          <p className={`font-medium text-sm sm:text-base leading-relaxed max-w-xl ${
            isDarkMode ? 'text-stone-300' : 'text-stone-600'
          }`}>
            Rejoignez <strong className={isDarkMode ? 'text-white font-extrabold' : 'text-brand-dark font-extrabold'}>FripAfrik</strong>, le premier réseau de vide-dressings connectant les amoureux de la mode chic et éco-responsable. Enregistrez-vous pour chiner les meilleures marques, négocier les prix ou vendre rapidement avec une commission minime et solidaire de 5% !
          </p>

          {/* Core App Benefits List in styled pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div className={`flex items-start space-x-2 text-xs font-semibold ${isDarkMode ? 'text-stone-300' : 'text-stone-700'}`}>
              <CheckCircle2 className="w-4 h-4 text-brand-brown shrink-0 mt-0.5 animate-pulse" />
              <span><strong>Seulement 5% Commission</strong> de vente et retrait</span>
            </div>
            <div className={`flex items-start space-x-2 text-xs font-semibold ${isDarkMode ? 'text-stone-300' : 'text-stone-700'}`}>
              <CheckCircle2 className="w-4 h-4 text-brand-brown shrink-0 mt-0.5 animate-pulse" />
              <span>Négociations amicales en direct</span>
            </div>
            <div className={`flex items-start space-x-2 text-xs font-semibold ${isDarkMode ? 'text-stone-300' : 'text-stone-700'}`}>
              <CheckCircle2 className="w-4 h-4 text-brand-brown shrink-0 mt-0.5 animate-pulse" />
              <span>Paiement sécurisé par Mobile Money</span>
            </div>
            <div className={`flex items-start space-x-2 text-xs font-semibold ${isDarkMode ? 'text-stone-300' : 'text-stone-700'}`}>
              <CheckCircle2 className="w-4 h-4 text-brand-brown shrink-0 mt-0.5 animate-pulse" />
              <span>Vêtements de créateurs & Tissus précieux</span>
            </div>
          </div>

          {/* VERY VISIBLE GUEST ACCESS CALL-OUT PANEL (Shopify style skip banner) */}
          <div className={`mt-6 border-2 border-dashed p-6 rounded-2xl flex flex-col sm:flex-row items-center sm:justify-between gap-5 transition-colors ${
            isDarkMode 
              ? 'bg-brand-saffron/5 border-brand-saffron/20' 
              : 'bg-brand-brown/5 border-brand-brown/20'
          }`}>
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-xs font-black uppercase tracking-wider text-brand-brown">Pas envie de vous enregistrer maintenant ?</h3>
              <p className={`text-[11px] font-semibold leading-relaxed ${isDarkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                Vous pouvez chiner librement en simple visiteur, voir les prix, et naviguer sur le marché sans aucune restriction de compte.
              </p>
            </div>
            <button
              onClick={handleSkip}
              className="w-full sm:w-auto shrink-0 bg-brand-brown hover:bg-brand-brown/90 text-white font-extrabold uppercase tracking-widest text-xs py-3.5 px-6 rounded-full transition-all cursor-pointer shadow-md hover:scale-103 hover:shadow-lg flex items-center justify-center space-x-2"
            >
              <span>Faire mon shopping ➔</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: MODERN REGISTRATION/LOGIN MODULE */}
        <div className="w-full lg:w-1/2">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={`rounded-3xl border p-6 sm:p-8 shadow-xl max-w-md mx-auto relative overflow-hidden transition-colors ${
              isDarkMode 
                ? 'bg-[#1b1915] border-stone-800' 
                : 'bg-white border-brand-cream/80'
            }`}
          >
            {/* Aesthetic Top Ribbon */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-brand-brown animate-pulse" />

            <div className="text-center mb-6 space-y-1.5">
              <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full inline-block ${
                isDarkMode ? 'bg-brand-saffron/10 text-brand-saffron' : 'bg-brand-brown/10 text-brand-brown'
              }`}>
                {isSignUp ? "Création Immédiate" : "Connexion"}
              </span>
              <h2 className={`text-lg sm:text-xl font-serif font-black tracking-tight ${
                isDarkMode ? 'text-white' : 'text-brand-dark'
              }`}>
                {isSignUp ? "Créer un Espace FripAfrik" : "De retour sur la friperie !"}
              </h2>
              <p className={`text-[11px] font-semibold max-w-xs mx-auto ${
                isDarkMode ? 'text-stone-400' : 'text-stone-500'
              }`}>
                {isSignUp 
                  ? "Rejoignez notre réseau de passionnés pour proposer vos pépites et négocier en direct !"
                  : "Saisissez vos identifiants pour accéder à vos messages de négociation."
                }
              </p>
            </div>

            {/* Info or OTP simulated notifications */}
            <div className="space-y-3 mb-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/25 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 rounded-xl text-[11px] font-bold text-center">
                  ⚠️ {error}
                </div>
              )}

              {info && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/45 text-emerald-800 dark:text-emerald-300 rounded-xl text-[11px] font-bold text-center">
                  ℹ️ {info}
                </div>
              )}

              {otpSent && (
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-stone-800 dark:text-stone-200 rounded-xl text-[11px] leading-relaxed relative flex flex-col space-y-1 text-left">
                  <div className="flex items-center space-x-1.5 font-bold text-xs text-brand-brown">
                    <MessageSquare className="w-4 h-4 shrink-0 animate-bounce" />
                    <span className="uppercase tracking-wider">Simulateur d'Email (OTP)</span>
                  </div>
                  <p>
                    FripAfrik a simulé l'envoi d'un code magique temporaire de 6 chiffres à <strong>{email}</strong>.
                  </p>
                  <div className="bg-brand-brown text-white font-mono text-center py-1.5 px-3 rounded-lg text-sm font-black tracking-widest mt-1">
                    {simulatedOtp}
                  </div>
                  <span className="text-[9px] text-stone-500 italic block mt-0.5">
                    Entrez ce code ci-dessous pour valider la connexion instantanée.
                  </span>
                </div>
              )}
            </div>

            {/* Form Routing */}
            {isOtpMode && otpSent ? (
              <div className="space-y-4 text-xs font-semibold text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-brand-brown uppercase block tracking-widest">
                    Code de Sécurité OTP (6 Chiffres) *
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={typedOtp}
                      onChange={(e) => setTypedOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Saisir les 6 chiffres"
                      className={`w-full rounded-xl py-3 pl-10 pr-4 text-center text-sm font-black tracking-widest focus:outline-none focus:ring-1 focus:ring-brand-brown transition ${
                        isDarkMode 
                          ? 'bg-stone-900 border-stone-850 text-white placeholder-stone-700' 
                          : 'bg-stone-50 border-stone-300 text-brand-dark placeholder-stone-400'
                      }`}
                    />
                    <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-450" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={verifyOtpAndLogin}
                    className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3.5 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer shadow-md hover:scale-102 flex items-center justify-center space-x-1"
                  >
                    Valider le code & Me connecter
                  </button>
                </div>

                <div className="text-center pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setTypedOtp('');
                      setInfo('');
                    }}
                    className="text-[9px] text-stone-400 font-bold hover:underline uppercase tracking-widest"
                  >
                    Renvoyer un nouveau code
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-left">
                {isSignUp && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-brown uppercase block tracking-widest">
                      Nom d'utilisateur ou Boutique *
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Fatou_Chic_Dakar"
                        className={`w-full rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown transition font-medium ${
                          isDarkMode 
                            ? 'bg-stone-900 border-stone-855 text-white placeholder-stone-600 focus:bg-[#12100c]' 
                            : 'bg-stone-50 border-stone-300 text-brand-dark placeholder-gray-400 focus:bg-white'
                        }`}
                      />
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400 group-focus-within:text-brand-brown transition" />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-brand-brown uppercase block tracking-widest">
                    Adresse Email *
                  </label>
                  <div className="relative group">
                    <input
                      type="email"
                      required
                      value={email}
                      disabled={isOtpMode && otpSent}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@fripafrik.com"
                      className={`w-full rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown transition font-medium disabled:opacity-50 ${
                        isDarkMode 
                          ? 'bg-stone-900 border-stone-855 text-white placeholder-stone-600 focus:bg-[#12100c]' 
                          : 'bg-stone-50 border-stone-300 text-brand-dark placeholder-gray-400 focus:bg-white'
                      }`}
                    />
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400 group-focus-within:text-brand-brown transition" />
                  </div>
                </div>

                {!isOtpMode ? (
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[9.5px]">
                      <label className="font-bold text-brand-brown uppercase tracking-widest">
                        Mot de passe *
                      </label>
                      {!isSignUp && (
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setInfo('');
                            setIsOtpMode(true);
                          }}
                          className="text-brand-brown font-extrabold underline uppercase"
                        >
                          Connexion sans mot de passe ?
                        </button>
                      )}
                    </div>
                    <div className="relative group">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignUp ? "Minimum 6 caractères" : "Entrez votre de passe de session"}
                        className={`w-full rounded-xl py-3 pl-10 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown transition font-medium ${
                          isDarkMode 
                            ? 'bg-stone-900 border-stone-855 text-white placeholder-stone-600 focus:bg-[#12100c]' 
                            : 'bg-stone-50 border-stone-300 text-brand-dark placeholder-gray-400 focus:bg-white'
                        }`}
                      />
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400 group-focus-within:text-brand-brown transition" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3.5 text-stone-400 hover:text-brand-dark"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer shadow-md hover:scale-102 flex items-center justify-center space-x-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Demander un Code OTP par Email</span>
                    </button>

                    <div className="text-center mt-2">
                      <button
                        type="button"
                        onClick={() => setIsOtpMode(false)}
                        className="text-[9.5px] text-stone-500 font-bold hover:underline uppercase tracking-wide"
                      >
                        Retourner au mot de passe classique
                      </button>
                    </div>
                  </div>
                )}

                {!isOtpMode && (
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3.5 rounded-full text-xs font-extrabold uppercase tracking-widest transition-all cursor-pointer shadow-md hover:scale-102 hover:shadow-lg flex items-center justify-center space-x-1"
                    >
                      <span>{isSignUp ? "Créer mon Compte ➔" : "Se Connecter avec mon de passe ➔"}</span>
                    </button>
                  </div>
                )}
              </form>
            )}

            <div className="text-center mt-6 pt-4 border-t border-stone-105/10">
              <button
                onClick={() => {
                  playMarketSound('click');
                  setIsSignUp(!isSignUp);
                  setIsOtpMode(false);
                  setOtpSent(false);
                  setError('');
                  setInfo('');
                  setPassword('');
                }}
                className="text-[10px] text-brand-brown hover:underline font-black uppercase tracking-wider cursor-pointer"
              >
                {isSignUp 
                  ? "Déjà inscrit ? Se connecter ici" 
                  : "Nouveau sur FripAfrik ? S'inscrire"
                }
              </button>
            </div>

            {/* Micro security text */}
            <div className="mt-4 flex items-center justify-center space-x-1.5 text-[9px] uppercase tracking-wider font-semibold text-stone-400">
              <ShieldCheck className="w-4 h-4 text-brand-brown shrink-0" />
              <span>Chiffrement et protection des données</span>
            </div>
          </motion.div>
        </div>
      </main>

      {/* 3. CLOTHING PREVIEW ROW (PREPARING THE USER FOR ARTICLES AS REQUESTED) */}
      <section className={`border-y py-10 w-full transition-colors ${
        isDarkMode 
          ? 'bg-[#1b1915]/50 border-stone-800/60' 
          : 'bg-[#FAF6EE]/40 border-brand-cream/40'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-brand-brown">Aperçu du Catalogue</span>
              <h2 className={`text-xl sm:text-2xl font-serif font-black tracking-tight leading-none mt-1 ${
                isDarkMode ? 'text-white' : 'text-neutral-900'
              }`}>
                Pépites récemment mises en ligne
              </h2>
            </div>
            <p className={`text-xs font-semibold max-w-sm ${isDarkMode ? 'text-stone-400' : 'text-stone-500'}`}>
              Naviguez, découvrez les tailles, proposez des offres amicales de marchandage et contactez les vendeurs en direct de toute l'Afrique de l'Ouest.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {previewProducts.map((p, idx) => (
              <div 
                key={'preview-card-' + idx}
                className={`rounded-2xl overflow-hidden border shadow-3xs hover:translate-y-[-2px] transition duration-300 flex flex-col text-left group ${
                  isDarkMode ? 'bg-[#1e1c18] border-stone-800' : 'bg-white border-brand-cream/40'
                }`}
              >
                {/* Product image container */}
                <div className="relative aspect-square overflow-hidden bg-stone-50/5">
                  <img 
                    src={p.image} 
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-104 transition duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Status/Condition pill */}
                  <div className={`absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border shadow-2xs ${
                    isDarkMode 
                      ? 'bg-stone-900/90 text-brand-saffron border-stone-850' 
                      : 'bg-white/95 text-brand-brown border-brand-cream'
                  }`}>
                    {p.badge}
                  </div>
                </div>

                {/* Info block */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div className="space-y-0.5">
                    <p className={`text-[9px] uppercase font-bold tracking-wider font-display ${
                      isDarkMode ? 'text-brand-saffron/80' : 'text-brand-brown'
                    }`}>
                      {p.category}
                    </p>
                    <h3 className={`text-xs font-extrabold line-clamp-1 ${
                      isDarkMode ? 'text-stone-100' : 'text-stone-800'
                    }`}>
                      {p.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-stone-400/10">
                    <span className="text-xs font-black text-brand-brown tracking-tight">
                      {p.price}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      isDarkMode ? 'text-emerald-400 bg-emerald-950/20' : 'text-emerald-800 bg-emerald-50'
                    }`}>
                      Chiner ➔
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FOOTER */}
      <footer className={`py-8 px-4 sm:px-6 lg:px-8 border-t transition-colors ${
        isDarkMode 
          ? 'bg-[#1b1915] border-stone-800/80 text-stone-500' 
          : 'bg-brand-beige border-brand-cream text-stone-500'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold text-center md:text-left">
          <div className="space-y-1">
            <p className={`${isDarkMode ? 'text-white' : 'text-brand-dark'} font-extrabold`}>FripAfrik &copy; 2026. Mode circulaire de passionnés.</p>
            <p className="text-[11px] text-stone-500/70">La friperie africaine éco-responsable : chinez, marchandez et proposez vos vêtements.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <button onClick={handleSkip} className="hover:text-brand-brown transition">Tableau de bord</button>
            <span>&bull;</span>
            <button onClick={handleSkip} className="hover:text-brand-brown transition">Charte de confiance</button>
            <span>&bull;</span>
            <span className="text-brand-brown font-bold">✓ 100% Transactions Sécurisées</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
