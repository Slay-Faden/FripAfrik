import React, { useState } from 'react';
import { Product, Seller } from '../types';
import { X, Upload, Check, ChevronRight, FileText, Sparkles, AlertTriangle, ShieldCheck, ShieldAlert, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES } from '../data';

interface SellFormModalProps {
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  currentUser: { email: string; name: string } | null;
}

// Stunning pre-set gorgeous images of African styling so users don't have to search for one
const SAMPLE_IMAGE_PRESETS = [
  {
    name: 'Pagne Wax Turquoise',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Artisanat Col Boubou',
    url: 'https://images.unsplash.com/photo-1566207274740-0f8cf6b7d5a5?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Vintage Trench Corail',
    url: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Wax Fleur des Champs',
    url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Fauteuil Rotin & Wax',
    url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?q=80&w=600&auto=format&fit=crop',
  },
  {
    name: 'Console en Bambou',
    url: 'https://images.unsplash.com/photo-1617806118233-18e1db207f62?q=80&w=600&auto=format&fit=crop',
  }
];

export default function SellFormModal({ onClose, onAddProduct, currentUser }: SellFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('M / 38');
  const [brand, setBrand] = useState('');
  const [condition, setCondition] = useState<'Neuf avec étiquette' | 'Excellent état' | 'Très bon état' | 'Bon état'>('Excellent état');
  const [category, setCategory] = useState('Wax & Pagne');
  const [fabrics, setFabrics] = useState<string>('Coton');
  const [location, setLocation] = useState('Dakar');
  
  // Image types can be local upload, custom external URL or preset testing examples
  const [imageType, setImageType] = useState<'upload' | 'url' | 'preset'>('upload');
  const [localBase64, setLocalBase64] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPresetUrl, setSelectedPresetUrl] = useState(SAMPLE_IMAGE_PRESETS[0].url);
  const [customImageUrl, setCustomImageUrl] = useState('');

  // AI Inspection States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    isValidProductImage: boolean;
    isFakeOrInternetCatalog: boolean;
    estimatedCondition: string;
    detectedColors: string[];
    detectedMaterial: string;
    confidenceScore: number;
    feedbackFrench: string;
  } | null>(null);
  const [verificationError, setVerificationError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // local file selection reader
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("L'image est trop volumineuse. Le vêtement doit faire moins de 10 Mo.");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalBase64(reader.result as string);
        setAnalysisResult(null); // Force re-verification
        setVerificationError('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and Drop support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("L'image est trop volumineuse (max 10 Mo).");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalBase64(reader.result as string);
        setAnalysisResult(null); // Force re-verification
        setVerificationError('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Call the server endpoint for Gemini 3.5 Flash inspection
  const handleVerifyImage = async () => {
    if (!title) {
      setVerificationError("Veuillez d'abord donner un titre à votre produit pour que l'IA puisse vérifier sa cohérence !");
      return;
    }

    setIsAnalyzing(true);
    setVerificationError('');
    setAnalysisResult(null);

    const payload: any = {
      title,
      sellerCondition: condition
    };

    if (imageType === 'upload') {
      if (!localBase64) {
        setVerificationError("Veuillez d'abord sélectionner ou glisser-déposer une photo de votre pièce !");
        setIsAnalyzing(false);
        return;
      }
      payload.imageBase64 = localBase64;
    } else if (imageType === 'url') {
      if (!customImageUrl) {
        setVerificationError("Veuillez renseigner une URL d'image valide.");
        setIsAnalyzing(false);
        return;
      }
      payload.customUrl = customImageUrl;
    } else {
      payload.customUrl = selectedPresetUrl;
    }

    try {
      console.log("[AI Client] Requesting verification for image...");
      const res = await fetch('/api/verify-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Une erreur s'est produite lors de la connexion à l'analyseur IA.");
      }

      setAnalysisResult(data.result);
      // Auto-update to the AI-estimated condition if the product is authentic/approved
      if (data.result.isValidProductImage && !data.result.isFakeOrInternetCatalog) {
        setCondition(data.result.estimatedCondition);
      }
    } catch (err: any) {
      console.error("[AI Client Error]", err);
      setVerificationError(err.message || "Impossible de joindre le service de vérification IA FripAfrik.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Real seller (the logged user)
  const currentMockUser: Seller = {
    id: currentUser ? 'user-' + currentUser.email.replace(/[@.]/g, '-') : 'user-seller',
    name: currentUser ? currentUser.name : 'Ma Friperie Perso',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    rating: 5.0,
    listingsCount: 1,
    responseTime: 'Instantané',
    verified: true,
    location: `${location}, Afrique`
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !description) {
      alert('Veuillez remplir tous les champs requis !');
      return;
    }

    // MANDATORY AI VERIFICATION CHECKS
    if (!analysisResult) {
      alert("⚠️ Vérification IA Obligatoire : Vous devez d'abord lancer l'analyse de conformité FripAfrik AI sur l'image de votre article avant d'enregistrer.");
      return;
    }

    if (!analysisResult.isValidProductImage) {
      alert("❌ Rejet de l'annonce : L'intelligence artificielle FripAfrik a déterminé que cette image ne correspond pas à un vêtement, des chaussures ou des accessoires de mode réels.");
      return;
    }

    if (analysisResult.isFakeOrInternetCatalog) {
      alert("❌ Rejet d'Annonce Internet/IA : Conformément à nos engagements de transparence éco-responsable, FripAfrik n'autorise pas les photos volées sur internet, les catalogues de marques pré-conçus ou les images de synthèse. Veuillez prendre une vraie photo de votre article chez vous.");
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Veuillez entrer un prix valide.');
      return;
    }

    const finalImage = imageType === 'upload' ? localBase64 : (imageType === 'url' ? customImageUrl : selectedPresetUrl);

    const newProduct: Product = {
      id: 'p-custom-' + Date.now(),
      title,
      description,
      price: priceNum,
      originalPrice: priceNum * 1.5, // simulate initial discount
      size,
      brand: brand || 'FripUnique',
      condition,
      category,
      image: finalImage,
      seller: currentMockUser,
      fabrics: fabrics.split(',').map(f => f.trim()),
      location,
      views: 12,
      likes: 1,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddProduct(newProduct);
    setIsSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-brand-beige rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-brand-cream text-brand-dark"
      >
        {/* Header */}
        <div className="p-6 border-b border-brand-cream bg-brand-beige flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-brand-brown/10 flex items-center justify-center text-brand-brown">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-serif text-brand-dark uppercase tracking-wider">Vendre une Pièce d'Annonce</h2>
              <p className="text-[10px] text-brand-dark/50 font-bold uppercase tracking-wide">Rejoignez le mouvement de friperie éco-responsable</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-400 hover:text-brand-dark transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-white text-brand-dark">
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-16 h-16 bg-emerald-50 text-emerald-700 border border-emerald-200/50 rounded-full flex items-center justify-center mb-4">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-dark">Article Publié ! 🎉</h3>
                <p className="text-xs text-brand-dark/60 mt-2 max-w-sm">
                  Votre pépite retro "{title}" est maintenant visible par toute la communauté FripAfrik.
                </p>
                <div className="mt-4 flex items-center justify-center space-x-2 bg-brand-beige border border-brand-cream px-4 py-1.5 rounded-full text-[10px] text-brand-brown font-bold uppercase tracking-wider">
                  <span>Redirection...</span>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 text-xs text-brand-dark">
                
                {/* Brand-new high performance IA Image source selector */}
                <div className="space-y-4 bg-stone-50 border border-stone-200 p-5 rounded-2xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-stone-200 pb-3">
                    <div>
                      <span className="block text-[11px] font-black uppercase tracking-wider text-brand-dark flex items-center space-x-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Source de l'image de la pièce *</span>
                      </span>
                      <p className="text-[9.5px] text-stone-500 leading-normal font-medium mt-0.5 normal-case">
                        Prenez une vraie photo de votre article chez vous. Les images d'origine internet ou IA sont strictement interdites.
                      </p>
                    </div>
                    {/* Source Tab Toggle Buttons */}
                    <div className="flex bg-stone-200/80 p-0.5 rounded-full shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setImageType('upload');
                          setAnalysisResult(null);
                          setLocalBase64('');
                          setVerificationError('');
                        }}
                        className={`px-3 py-1 text-[9px] font-bold uppercase rounded-full transition ${imageType === 'upload' ? 'bg-brand-brown text-white shadow-xs' : 'text-stone-600 hover:text-brand-dark'}`}
                      >
                        Fichier local
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageType('url');
                          setAnalysisResult(null);
                          setVerificationError('');
                        }}
                        className={`px-3 py-1 text-[9px] font-bold uppercase rounded-full transition ${imageType === 'url' ? 'bg-brand-brown text-white shadow-xs' : 'text-stone-600 hover:text-brand-dark'}`}
                      >
                        URL d'image
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageType('preset');
                          setAnalysisResult(null);
                          setVerificationError('');
                        }}
                        className={`px-3 py-1 text-[9px] font-bold uppercase rounded-full transition ${imageType === 'preset' ? 'bg-brand-brown text-white shadow-xs' : 'text-stone-600 hover:text-brand-dark'}`}
                      >
                        Démo Presets
                      </button>
                    </div>
                  </div>

                  {/* DISPLAY TAB CONTENTS */}
                  {imageType === 'upload' && (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[140px] ${
                        isDragOver ? 'border-brand-brown bg-brand-brown/5' : 'border-stone-300 hover:border-brand-brown/50 bg-white'
                      }`}
                      onClick={() => document.getElementById('item-image-file')?.click()}
                    >
                      <input
                        type="file"
                        id="item-image-file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      {localBase64 ? (
                        <div className="space-y-2">
                          <img
                            src={localBase64}
                            alt="Selected"
                            className="w-24 h-24 rounded-lg object-cover mx-auto border border-stone-200"
                            referrerPolicy="no-referrer"
                          />
                          <p className="text-[9.5px] font-bold text-emerald-800 uppercase tracking-wide">Image chargée avec succès !</p>
                          <p className="text-[8px] text-stone-400">Cliquez ou glissez un autre fichier pour remplacer</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="w-7 h-7 text-stone-400 mx-auto" />
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Glissez-déposez la photo ici</p>
                          <p className="text-[9px] text-stone-400 mt-0.5 normal-case font-medium">Ou cliquez pour parcourir les dossiers (max 10 Mo)</p>
                        </div>
                      )}
                    </div>
                  )}

                  {imageType === 'url' && (
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-stone-400 uppercase tracking-widest block">Adresse URL de l'image externe</label>
                      <input
                        type="url"
                        value={customImageUrl}
                        onChange={(e) => {
                          setCustomImageUrl(e.target.value);
                          setAnalysisResult(null); // Force re-verify
                          setVerificationError('');
                        }}
                        placeholder="Ex: https://images.unsplash.com/photo-..."
                        className="w-full text-xs bg-white border border-stone-300 rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-brand-brown font-semibold text-brand-dark"
                      />
                      {customImageUrl && (
                        <div className="pt-2">
                          <p className="text-[8px] font-bold text-stone-400 uppercase">Aperçu rapide du lien :</p>
                          <img
                            src={customImageUrl}
                            alt="Aperçu externe"
                            className="w-24 h-24 rounded-lg object-cover border border-stone-200 mt-1"
                            onError={(e) => {
                              (e.target as any).style.display = 'none';
                            }}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {imageType === 'preset' && (
                    <div className="space-y-3">
                      <p className="text-[9px] font-semibold text-amber-850 bg-amber-50 rounded-lg p-2 leading-relaxed">
                        💡 <strong>Mode d'essai :</strong> Nous mettons à disposition des pépites d'inspiration pré-configurées. Sélectionnez-en une ci-dessous et lancez le scanner de l'IA pour voir comment elle juge les matières, couleur, et sa provenance d'Unsplash !
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {SAMPLE_IMAGE_PRESETS.map((preset, idx) => (
                          <div
                            key={preset.name + '-' + idx}
                            onClick={() => {
                              setSelectedPresetUrl(preset.url);
                              setAnalysisResult(null);
                              setVerificationError('');
                            }}
                            className={`relative cursor-pointer rounded-xl overflow-hidden aspect-square border-2 transition ${
                              selectedPresetUrl === preset.url
                                ? 'border-brand-brown ring-1 ring-brand-brown/10 scale-[1.01]'
                                : 'border-transparent hover:border-stone-200'
                            }`}
                          >
                            <img 
                              src={preset.url} 
                              alt={preset.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <span className="absolute bottom-1 left-1 text-[7px] bg-brand-dark/85 text-white px-1 py-0.5 rounded font-mono uppercase tracking-wider font-semibold">
                              {preset.name}
                            </span>
                            {selectedPresetUrl === preset.url && (
                              <div className="absolute top-1 right-1 bg-brand-brown text-white rounded-full p-0.5">
                                <Check className="w-2.5 h-2.5" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ACTION: LAUNCH AI INSPECTION BUTTON */}
                  <div className="pt-2 flex flex-col md:flex-row items-center justify-between gap-3 border-t border-stone-200/70">
                    <div className="text-[9.5px] leading-normal font-medium text-stone-500 max-w-sm normal-case">
                      L'intelligence artificielle analysera les coutures, l'authenticité de la prise de vue, l'état général et rejettera les faux profils.
                    </div>
                    
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={handleVerifyImage}
                      className="w-full md:w-auto bg-stone-900 text-white min-w-[200px] hover:bg-stone-850 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center space-x-2 shrink-0 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {isAnalyzing ? (
                        <>
                          <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>IA mène l'expertise...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>🔬 Lancer le Scanner IA</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* INSPECTION RESULTS FEEDBACK PANEL */}
                  <AnimatePresence>
                    {verificationError && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-[10px] leading-relaxed flex items-start space-x-2"
                      >
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold uppercase">Échec de la validation IA</p>
                          <p className="mt-0.5 font-semibold text-[9.5px]">{verificationError}</p>
                        </div>
                      </motion.div>
                    )}

                    {analysisResult && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className={`p-4 border rounded-2xl text-[10.5px] leading-relaxed space-y-3 ${
                          !analysisResult.isValidProductImage || analysisResult.isFakeOrInternetCatalog
                            ? 'bg-red-50/50 border-red-200 text-stone-800'
                            : 'bg-emerald-50/40 border-emerald-200 text-stone-800'
                        }`}
                      >
                        {/* Overall verdict banner */}
                        <div className="flex items-center space-x-2">
                          {!analysisResult.isValidProductImage || analysisResult.isFakeOrInternetCatalog ? (
                            <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-700 shrink-0">
                              <ShieldAlert className="w-4 h-4" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                              <ShieldCheck className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wide">
                              {!analysisResult.isValidProductImage
                                ? "Image rejetée : Aucun article éligible détecté"
                                : analysisResult.isFakeOrInternetCatalog
                                ? "Image rejetée : Photo d'Internet ou artificielle détectée"
                                : "Image certifiée authentique par FripAfrik IA !"}
                            </span>
                            <p className="text-[8px] font-mono font-bold text-stone-400 mt-0.5 uppercase tracking-wider">
                              Score de confiance : {analysisResult.confidenceScore}% • Analysé par Gemini 3.5 Flash
                            </p>
                          </div>
                        </div>

                        {/* Analysis results list */}
                        {analysisResult.isValidProductImage && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-dashed border-stone-200 bg-white/60 p-2.5 rounded-xl text-[9.5px] font-bold uppercase tracking-wider text-stone-600">
                            <div>
                              <span className="text-[8px] font-bold block text-stone-400">État Visuel Estimé</span>
                              <span className="text-brand-dark/90 font-black">{analysisResult.estimatedCondition}</span>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold block text-stone-400">Couleurs Détectées</span>
                              <span className="text-brand-dark/90 font-black truncate block">
                                {analysisResult.detectedColors?.join(', ') || 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold block text-stone-400">Matière Détectée</span>
                              <span className="text-brand-dark/90 font-black truncate block">{analysisResult.detectedMaterial || 'Non identifié'}</span>
                            </div>
                          </div>
                        )}

                        {/* feedback string */}
                        <div className="bg-white p-3 rounded-xl border border-stone-150 normal-case font-medium text-stone-600 text-[10.5px]">
                          💁‍♀️ <strong>Commentaire de l'Expert IA :</strong> {analysisResult.feedbackFrench}
                        </div>

                        {/* Strict warnings info */}
                        {analysisResult.isFakeOrInternetCatalog && (
                          <div className="text-[9px] bg-red-100/50 border border-red-200 text-red-900 rounded-lg p-2.5 font-bold leading-normal">
                            ❌ FripAfrik lutte fermement contre le "dropshipping" et les faux vendeurs. Seules les photographies exclusives de vos propres pièces physiques prises avec votre téléphone sont acceptées. Veuillez changer de source !
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

                {/* Grid Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Field Title */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      Titre de l'annonce *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={category === "Meubles & Déco" ? "Ex: Fauteuil en Rotin Vintage" : "Ex: Boubou Satin Vintage"}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>

                  {/* Field Category */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      Catégorie *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium appearance-none cursor-pointer"
                    >
                      {CATEGORIES.filter(c => c !== 'Tout').map((cat, idx) => (
                        <option key={cat + '-' + idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Field Price */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      Votre Prix Souhaité (FCFA) *
                    </label>
                    <input
                      type="text"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Ex: 12500"
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-bold mb-1"
                    />
                    {price && parseFloat(price) > 0 && (
                      <p className="text-[9.5px] text-amber-850 font-semibold bg-amber-50/70 border border-amber-200/50 px-3 py-1.5 rounded-lg leading-normal">
                        💁‍♀️ <strong>Note FripAfrik (5%) :</strong> Un frais de service de <strong>5% (soit {Math.round(parseFloat(price) * 0.05).toLocaleString()} FCFA)</strong> sera clairement affiché à l'acheteur final pour financer le développement et sécuriser sa transaction. Vous recevrez l'intégralité de vos {parseFloat(price).toLocaleString()} FCFA après expédition.
                      </p>
                    )}
                  </div>

                  {/* Field Size */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      {category === "Meubles & Déco" ? "Dimensions (Ex: Hauteur x Largeur) *" : "Taille *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      placeholder={category === "Meubles & Déco" ? "Ex: 80 x 85 cm ou Standard" : "Ex: L / 42 ou Unique"}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>

                  {/* Brand */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      Marque / Signature
                    </label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Ex: Vintage Artisanal, Wax Woodin"
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>

                  {/* Condition */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      État général *
                    </label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value as any)}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium whitespace-nowrap cursor-pointer"
                    >
                      <option value="Neuf avec étiquette">Neuf avec étiquette</option>
                      <option value="Excellent état">Excellent état</option>
                      <option value="Très bon état">Très bon état</option>
                      <option value="Bon état">Bon état</option>
                    </select>
                  </div>

                  {/* Fabrics */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      {category === "Meubles & Déco" ? "Matériaux (séparés par une virgule) *" : "Matières (séparées par une virgule)"}
                    </label>
                    <input
                      type="text"
                      value={fabrics}
                      onChange={(e) => setFabrics(e.target.value)}
                      placeholder={category === "Meubles & Déco" ? "Ex: Bois de Teck, Rotin, Cuir" : "Ex: Coton, Wax, Lin"}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>

                  {/* Location */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                      Ville d'expédition *
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-stone-50/50 border border-stone-300 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium cursor-pointer"
                    >
                      <option value="Dakar">Dakar, Sénégal</option>
                      <option value="Abidjan">Abidjan, Côte d'Ivoire</option>
                      <option value="Lomé">Lomé, Togo</option>
                      <option value="Bamako">Bamako, Mali</option>
                      <option value="Douala">Douala, Cameroun</option>
                    </select>
                  </div>

                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-brand-dark/50 uppercase tracking-widest block">
                    Description de la pièce *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez l'origine, l'authenticité de la pièce, l'état des coutures et les détails uniques..."
                    className="w-full bg-stone-50/50 border border-stone-300 rounded-2xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                  />
                </div>

                {/* Submit Actions */}
                <div className="flex space-x-3 pt-4 border-t border-brand-cream">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 shopify-glass-btn border-brand-cream/30 hover:scale-102 active:scale-95 py-3 rounded-full text-[10px] font-black uppercase tracking-wider cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-brand-brown text-white py-3 rounded-full text-[10px] font-black uppercase tracking-wider hover:bg-brand-brown/95 transition cursor-pointer hover:scale-102 active:scale-95 shadow-md"
                  >
                    Publier sur FripAfrik
                  </button>
                </div>

              </form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
