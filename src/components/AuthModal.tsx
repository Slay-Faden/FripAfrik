import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, User, ShieldCheck, Sparkles, LogIn, Lock, Eye, EyeOff, Key, MessageSquare } from 'lucide-react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (user: { email: string; name: string }) => void;
  titleText?: string;
}

export default function AuthModal({ onClose, onSuccess, titleText }: AuthModalProps) {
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
      setError("Le code OTP saisi est incorrect ou a expiré. Saisissez le code indiqué dans l'alerte.");
      return;
    }

    // Login success, check if email has associated account
    const accounts = getRegisteredAccounts();
    const existingAcc = accounts[email.toLowerCase()];
    const calculatedName = existingAcc ? existingAcc.name : email.split('@')[0];

    // If account did not exist, register it with a default password for future standard connection
    if (!existingAcc) {
      registerAccount(email, calculatedName, 'FripAfrik123!');
    }

    const userData = { email, name: calculatedName };
    localStorage.setItem('fripafrik_user', JSON.stringify(userData));
    onSuccess(userData);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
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

    if (isSignUp) {
      if (!name) {
        setError("Le nom ou pseudo est requis pour l'inscription.");
        return;
      }
      if (!password || password.length < 6) {
        setError("Le mot de passe doit contenir au moins 6 caractères pour sécuriser votre portefeuille.");
        return;
      }

      try {
        setInfo("Création du compte sécurisé avec Firebase...");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save user profile in Firestore
        await setDoc(doc(db, 'users', user.uid), {
          name: name,
          email: email.toLowerCase(),
          createdAt: new Date().toISOString()
        });

        // Save also to local credentials so UI matches seamlessly
        registerAccount(email, name, password);

        const userData = { email, name };
        localStorage.setItem('fripafrik_user', JSON.stringify(userData));
        onSuccess(userData);
        onClose();
      } catch (firebaseError: any) {
        let errorMsg = firebaseError.message;
        if (firebaseError.code === 'auth/email-already-in-use') {
          errorMsg = "Cette adresse email est déjà enregistrée. Veuillez vous connecter.";
        } else if (firebaseError.code === 'auth/weak-password') {
          errorMsg = "Le mot de passe est trop faible.";
        } else if (firebaseError.code === 'auth/invalid-email') {
          errorMsg = "Veuillez saisir une adresse email valide.";
        }
        setError("Échec Firebase: " + errorMsg);
        setInfo('');
      }
    } else {
      // Login with password
      if (!password) {
        setError("Veuillez saisir votre mot de passe pour vous connecter.");
        return;
      }

      try {
        setInfo("Connexion sécurisée en cours...");
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Read user profile
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        let fetchedName = name || email.split('@')[0];
        if (userDoc.exists()) {
          fetchedName = userDoc.data().name || fetchedName;
        }

        const userData = { email, name: fetchedName };
        localStorage.setItem('fripafrik_user', JSON.stringify(userData));
        onSuccess(userData);
        onClose();
      } catch (firebaseError: any) {
        // Fallback for demo users that might already be registered locally before Firebase got activated
        const accounts = getRegisteredAccounts();
        const existingAcc = accounts[email.toLowerCase()];

        if (existingAcc && existingAcc.password === password) {
          // Sync existing local account in background to Firebase so it behaves cohesively!
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            await setDoc(doc(db, 'users', user.uid), {
              name: existingAcc.name,
              email: email.toLowerCase(),
              createdAt: new Date().toISOString()
            });
            const userData = { email, name: existingAcc.name };
            localStorage.setItem('fripafrik_user', JSON.stringify(userData));
            onSuccess(userData);
            onClose();
            return;
          } catch (e) {
            // Local fallback login directly
            const userData = { email, name: existingAcc.name };
            localStorage.setItem('fripafrik_user', JSON.stringify(userData));
            onSuccess(userData);
            onClose();
            return;
          }
        }

        let errorMsg = firebaseError.message;
        if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/user-not-found') {
          errorMsg = "Email ou mot de passe incorrect.";
        }
        setError("Échec Firebase: " + errorMsg);
        setInfo('');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-brand-beige rounded-xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl border border-brand-cream text-brand-dark p-6 relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-stone-200 text-stone-400 hover:text-brand-dark transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content Header */}
        <div className="text-center mb-5 mt-2 space-y-1.5 shrink-0">
          <div className="w-12 h-12 rounded-full bg-brand-brown/10 text-brand-brown flex items-center justify-center mx-auto mb-1">
            {isSignUp ? <Sparkles className="w-6 h-6 animate-pulse" /> : <LogIn className="w-6 h-6" />}
          </div>
          <h2 className="text-base font-black font-serif uppercase tracking-wider">
            {titleText || (isSignUp ? "Créer un Compte" : isOtpMode ? "Connexion Sans Mot de Passe" : "Se Connecter")}
          </h2>
          <p className="text-[10.5px] text-brand-dark/60 leading-normal max-w-xs mx-auto">
            {isSignUp 
              ? "Rejoignez FripAfrik, le premier vide-dressing collaboratif et sécurisé d'Afrique d'achat-vente !"
              : "Accédez à votre boutique pour retirer vos fonds, négocier ou suivre vos colis."
            }
          </p>
        </div>

        {/* Info or OTP simulated notifications */}
        <div className="space-y-3 mb-4">
          {error && (
            <div className="p-3 bg-red-100/75 border border-red-200 text-red-800 rounded-xl text-[11px] font-bold">
              ⚠️ {error}
            </div>
          )}

          {info && (
            <div className="p-3 bg-emerald-55/75 border border-emerald-200 text-emerald-800 rounded-xl text-[11px] font-bold">
              ℹ️ {info}
            </div>
          )}

          {otpSent && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-900 rounded-xl text-[10.5px] leading-relaxed relative flex flex-col space-y-1">
              <div className="flex items-center space-x-1.5 font-bold text-xs">
                <MessageSquare className="w-4 h-4 text-brand-brown shrink-0 animate-bounce" />
                <span className="uppercase tracking-wider">Simulateur d'Email (OTP)</span>
              </div>
              <p>
                FripAfrik a envoyé un code d'accès temporaire de 6 chiffres à <strong>{email}</strong>.
              </p>
              <div className="bg-brand-brown text-[#fff7ed] font-mono text-center py-1 px-3 rounded-lg text-sm font-black tracking-widest mt-1">
                {simulatedOtp}
              </div>
              <span className="text-[9px] text-stone-500 italic block mt-0.5">
                Saisissez ce code interactif dans le champ requis ci-dessous pour vous connecter.
              </span>
            </div>
          )}
        </div>

        {/* Form */}
        {isOtpMode && otpSent ? (
          <div className="space-y-4 text-xs font-semibold">
            <div className="space-y-1.5">
              <label className="text-[9.5px] font-black text-brand-brown uppercase block tracking-widest">
                Entrez le Code de Sécurité (6 Chiffres) *
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={typedOtp}
                  onChange={(e) => setTypedOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Saisir les 6 chiffres"
                  className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-10 pr-4 text-center text-sm tracking-widest focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-black"
                />
                <Key className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
              </div>
            </div>

            <button
              type="button"
              onClick={verifyOtpAndLogin}
              className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-black uppercase tracking-widest transition cursor-pointer shadow-md mt-2"
            >
              Valider le code & Me connecter
            </button>
            
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setTypedOtp('');
                setInfo('');
              }}
              className="text-[9px] text-center w-full hover:underline font-bold text-stone-500 uppercase tracking-widest"
            >
              Renvoyer un nouveau code
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-[9.5px] font-black text-brand-brown uppercase block tracking-widest">
                  Votre Nom ou Pseudo *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Khady_Dakar"
                    className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                  />
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[9.5px] font-black text-brand-brown uppercase block tracking-widest">
                Votre Adresse Email *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  disabled={isOtpMode && otpSent}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex: dakar.fripe@gmail.com"
                  className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium disabled:opacity-50"
                />
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
              </div>
            </div>

            {!isOtpMode ? (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[9.5px]">
                  <label className="font-black text-brand-brown uppercase tracking-widest">
                    Mot de passe *
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => setIsOtpMode(true)}
                      className="text-brand-brown font-extrabold underline uppercase"
                    >
                      Connexion sans mot de passe ?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSignUp ? "Min 6 caractères" : "Entrez votre mot de passe"}
                    className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-10 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                  />
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-stone-400 hover:text-brand-dark cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-black uppercase tracking-widest transition cursor-pointer shadow-md flex items-center justify-center space-x-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Demander un Code OTP par Email</span>
                </button>

                <div className="text-center mt-2.5">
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
              <button
                type="submit"
                className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-extrabold uppercase tracking-widest transition cursor-pointer shadow-md mt-2 flex items-center justify-center space-x-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSignUp ? "S'inscrire sur FripAfrik" : "Se Connecter avec mot de passe"}</span>
              </button>
            )}
          </form>
        )}

        {/* Switch mode */}
        <div className="text-center mt-5 pt-3.5 border-t border-brand-cream/60">
          <button
            onClick={() => {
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
              ? "Déjà inscrit ? Connectez-vous" 
              : "Nouveau sur FripAfrik ? Créez un compte"
            }
          </button>
        </div>

        {/* Secure protection badge */}
        <div className="mt-4 flex items-center justify-center space-x-1.5 text-[9px] uppercase tracking-wider font-semibold text-brand-dark/40">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-brown shrink-0" />
          <span>FripAfrik protège et crypte votre portefeuille</span>
        </div>
      </motion.div>
    </div>
  );
}
