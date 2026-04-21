"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
    Building2, Phone, MapPin, Globe,
    CheckCircle2, Loader2, Sparkles, AlertCircle,
    ShieldCheck, Mail, Award, Zap, Briefcase, Users,
    TrendingUp, Eye, Heart, Star, Calendar
} from 'lucide-react';
import { recruitersAPI, authAPI } from '@/lib/api';
import { isAuthenticated, getUser, setUser } from '@/lib/auth';

// Liste des secteurs d'activité
const SECTORS = [
    "Agriculture / Agroalimentaire",
    "BTP / Construction",
    "Services / Conseil",
    "Technologie / Informatique",
    "ONG / Humanitaire",
    "Commerce / Distribution",
    "Industrie / Manufacturing",
    "Transport / Logistique",
    "Finance / Banque",
    "Éducation / Formation",
    "Santé / Médical",
    "Hôtellerie / Tourisme",
    "Télécommunications",
    "Énergie / Environnement",
    "Artisanat / Production"
];

// Composant Compteur animé
const AnimatedCounter = ({ target, suffix = "", duration = 2000 }: { target: number; suffix?: string; duration?: number }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    useEffect(() => {
        if (isInView) {
            let start = 0;
            const increment = target / (duration / 16);
            const timer = setInterval(() => {
                start += increment;
                if (start >= target) {
                    setCount(target);
                    clearInterval(timer);
                } else {
                    setCount(Math.floor(start));
                }
            }, 16);
            return () => clearInterval(timer);
        }
    }, [isInView, target, duration]);

    return <span ref={ref}>{count}{suffix}</span>;
};

export default function CompleteRecruiterProfile() {
    const router = useRouter();
    const [showWelcome, setShowWelcome] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [completionPercentage, setCompletionPercentage] = useState(0);
    const [formData, setFormData] = useState({
        organization: '',
        sector: '',
        phone: '',
        address: '',
        website: ''
    });
    const [touched, setTouched] = useState({
        organization: false,
        sector: false,
        phone: false,
        address: false
    });

    useEffect(() => {
        // Vérifier l'authentification
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getUser();
        if (user?.role !== 'recruiter') {
            router.push('/');
            return;
        }

        // Vérifier si le profil est déjà complété
        const checkExistingProfile = async () => {
            try {
                const response = await recruitersAPI.getMyProfile();
                const profile = response.data;
                // Si le profil a déjà des informations, rediriger vers le dashboard
                if (profile && profile.organization && profile.phone && profile.address) {
                    router.push('/recruteur');
                }
                // Pré-remplir si des données existent déjà
                if (profile) {
                    setFormData({
                        organization: profile.organization || '',
                        sector: profile.sector || '',
                        phone: profile.phone || '',
                        address: profile.address || '',
                        website: profile.website || ''
                    });
                }
            } catch (err) {
                // Profil non trouvé, continuer normalement
                console.log("Nouveau profil à compléter");
            }
        };

        checkExistingProfile();
    }, [router]);

    useEffect(() => {
        // Calcul du pourcentage de complétion
        const requiredFields = ['organization', 'sector', 'phone', 'address'];
        const filledCount = requiredFields.filter(field => {
            const value = formData[field as keyof typeof formData];
            return value && value.trim() !== '' && validateField(field, value);
        }).length;
        setCompletionPercentage(Math.round((filledCount / requiredFields.length) * 100));
    }, [formData]);

    const validateField = (field: string, value: string): boolean => {
        switch (field) {
            case 'organization':
                return value.trim().length >= 2;
            case 'sector':
                return value.trim().length > 0;
            case 'phone':
                const phoneRegex = /^(\+261|0)[0-9]{9}$|^[0-9]{10,15}$/;
                return phoneRegex.test(value.replace(/\s/g, ''));
            case 'address':
                return value.trim().length >= 5;
            default:
                return true;
        }
    };

    const getFieldError = (field: string): string | null => {
        if (!touched[field as keyof typeof touched]) return null;

        switch (field) {
            case 'organization':
                if (!formData.organization.trim()) return "Le nom de l'organisation est requis";
                if (formData.organization.trim().length < 2) return "Minimum 2 caractères";
                return null;
            case 'sector':
                if (!formData.sector) return "Veuillez sélectionner un secteur";
                return null;
            case 'phone':
                if (!formData.phone) return "Le numéro de téléphone est requis";
                const phoneRegex = /^(\+261|0)[0-9]{9}$|^[0-9]{10,15}$/;
                if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
                    return "Numéro invalide (ex: 0341234567 ou +261341234567)";
                }
                return null;
            case 'address':
                if (!formData.address.trim()) return "L'adresse est requise";
                if (formData.address.trim().length < 5) return "Adresse trop courte";
                return null;
            default:
                return null;
        }
    };

    const isFormValid = () => {
        return validateField('organization', formData.organization) &&
            validateField('sector', formData.sector) &&
            validateField('phone', formData.phone) &&
            validateField('address', formData.address);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Marquer tous les champs comme touchés
        setTouched({
            organization: true,
            sector: true,
            phone: true,
            address: true
        });

        if (!isFormValid()) {
            setError("Veuillez remplir correctement tous les champs obligatoires");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            await recruitersAPI.updateMyProfile({
                organization: formData.organization,
                sector: formData.sector,
                phone: formData.phone,
                address: formData.address,
                website: formData.website || null
            });

            const userResponse = await authAPI.me();
            const updatedUser = userResponse.data.user;
            setUser(updatedUser);

            router.push('/recruteur');
        } catch (err: any) {
            console.error("Erreur:", err);
            const errorMsg = err.response?.data?.message ||
                err.response?.data?.errors?.organization?.[0] ||
                "Erreur lors de l'enregistrement du profil";
            setError(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    // Statistiques pour les recruteurs
    const stats = [
        { icon: <Eye size={24} />, value: 250, label: "Candidats potentiels", suffix: "+", color: "from-blue-500 to-cyan-500" },
        { icon: <TrendingUp size={24} />, value: 35, label: "Taux de réponse", suffix: "%", color: "from-emerald-500 to-green-500" },
        { icon: <Users size={24} />, value: 5, label: "Recrutements/mois", suffix: "", color: "from-orange-500 to-red-500" }
    ];

    return (
        <div className="relative min-h-screen overflow-hidden">
            {/* Fond décoratif animé */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-green-50" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-400/10 rounded-full blur-3xl animate-float animation-delay-2000" />
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8 lg:py-12">
                {/* Popup de bienvenue */}
                <AnimatePresence>
                    {showWelcome && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 20 }}
                                className="bg-white/90 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 shadow-2xl border border-white/30"
                            >
                                <div className="text-center">
                                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                                        <Building2 size={36} className="text-white" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                        Bienvenue sur Bongolava Jobs ! 🎉
                                    </h2>
                                    <p className="text-gray-500 mb-4">
                                        Votre compte recruteur a été créé avec succès.
                                    </p>
                                    <div className="bg-amber-50/80 backdrop-blur-sm rounded-xl p-4 mb-6 text-left border border-amber-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertCircle size={18} className="text-amber-600" />
                                            <span className="font-bold text-amber-800">Important</span>
                                        </div>
                                        <p className="text-sm text-amber-700">
                                            Pour publier des offres d'emploi, vous devez compléter votre profil entreprise.
                                            Cela permet aux candidats de vous faire confiance.
                                        </p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => router.push('/')}
                                            className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition"
                                        >
                                            Plus tard
                                        </button>
                                        <button
                                            onClick={() => setShowWelcome(false)}
                                            className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition shadow-md"
                                        >
                                            Compléter mon profil
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* En-tête avec badge premium */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-full text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                        <Sparkles size={12} className="animate-pulse" /> Profil entreprise obligatoire
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 tracking-tight">
                        Complétez votre profil recruteur
                    </h1>
                    <p className="text-gray-500 max-w-md mx-auto">
                        Ces informations sont essentielles pour attirer les meilleurs talents
                    </p>
                </div>

                {/* Barre de progression avec effet glass */}
                <div className="max-w-2xl mx-auto mb-10">
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span className="flex items-center gap-1">
                            <Star size={12} className="text-yellow-500" /> Complétion du profil
                        </span>
                        <span className="font-bold text-blue-600">{completionPercentage}%</span>
                    </div>
                    <div className="h-2 bg-gray-200/50 rounded-full overflow-hidden backdrop-blur-sm">
                        <motion.div
                            className="h-full bg-gradient-to-r from-blue-600 to-green-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${completionPercentage}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                    {completionPercentage === 100 && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-green-600 mt-2 text-center"
                        >
                            ✅ Parfait ! Votre profil est complet.
                        </motion.p>
                    )}
                </div>

                {/* Bloc informatif avec statistiques animées */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
                    {stats.map((stat, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="relative bg-white/40 backdrop-blur-md rounded-2xl p-6 text-center border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 group"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500`} />
                            <div className="relative">
                                <div className={`w-14 h-14 mx-auto rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center text-white shadow-md mb-3`}>
                                    {stat.icon}
                                </div>
                                <p className="text-3xl font-black text-gray-900">
                                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                                </p>
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">
                                    {stat.label}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Bloc "Bongolava Jobs" avec image en superposition */}
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-green-600 shadow-2xl max-w-4xl mx-auto mb-12">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                    <div className="relative flex flex-col md:flex-row items-center justify-between p-8 md:p-12 gap-8">
                        <div className="text-white space-y-4 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-[10px] font-bold uppercase tracking-wider">
                                <Globe size={12} /> Plateforme officielle
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black tracking-tight">
                                Bongolava<span className="text-yellow-300">Jobs</span>
                            </h2>
                            <p className="text-white/80 text-sm max-w-md">
                                La première plateforme d'emploi de la région Bongolava, soutenue par le Ministère de la Jeunesse et des Sports.
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <div className="flex items-center gap-1 text-xs">
                                    <ShieldCheck size={14} className="text-yellow-300" /> Certifié RGPD
                                </div>
                                <div className="flex items-center gap-1 text-xs">
                                    <Users size={14} className="text-yellow-300" /> +5000 talents
                                </div>
                            </div>
                        </div>
                        <div className="relative w-48 h-48 md:w-56 md:h-56">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-full blur-2xl" />
                            <img
                                src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=200&auto=format"
                                alt="Team Bongolava"
                                className="relative rounded-full object-cover w-full h-full border-4 border-white/30 shadow-2xl"
                            />
                        </div>
                    </div>
                </div>

                {/* Formulaire principal avec glassmorphism */}
                <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white/60 backdrop-blur-lg rounded-3xl shadow-2xl p-6 md:p-8 border border-white/30 space-y-5">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-3 bg-red-50/80 backdrop-blur-sm rounded-xl text-red-600 text-sm flex items-center gap-2 border border-red-200"
                        >
                            <AlertCircle size={16} /> {error}
                            <button type="button" onClick={() => setError(null)} className="ml-auto">✕</button>
                        </motion.div>
                    )}

                    {/* Nom de l'organisation */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Nom de l'organisation <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                required
                                value={formData.organization}
                                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                                onBlur={() => handleBlur('organization')}
                                className={`w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition
                                    ${getFieldError('organization')
                                        ? 'border-red-500 focus:ring-red-100'
                                        : touched.organization && formData.organization
                                            ? 'border-green-500 focus:ring-green-100'
                                            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                    }`}
                                placeholder="Ex: Entreprise ABC, ONG Bongolava..."
                            />
                        </div>
                        {getFieldError('organization') && (
                            <p className="text-xs text-red-500 mt-1">{getFieldError('organization')}</p>
                        )}
                    </div>

                    {/* Secteur d'activité */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Secteur d'activité <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <select
                                required
                                value={formData.sector}
                                onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                                onBlur={() => handleBlur('sector')}
                                className={`w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl text-gray-800 focus:outline-none focus:ring-2 transition
                                    ${getFieldError('sector')
                                        ? 'border-red-500 focus:ring-red-100'
                                        : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                    }`}
                            >
                                <option value="">Sélectionner un secteur</option>
                                {SECTORS.map(sector => (
                                    <option key={sector} value={sector}>{sector}</option>
                                ))}
                            </select>
                        </div>
                        {getFieldError('sector') && (
                            <p className="text-xs text-red-500 mt-1">{getFieldError('sector')}</p>
                        )}
                    </div>

                    {/* Téléphone */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Téléphone <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                onBlur={() => handleBlur('phone')}
                                className={`w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition
                                    ${getFieldError('phone')
                                        ? 'border-red-500 focus:ring-red-100'
                                        : touched.phone && formData.phone
                                            ? 'border-green-500 focus:ring-green-100'
                                            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                    }`}
                                placeholder="034 12 345 67 ou +261 34 12 345 67"
                            />
                        </div>
                        {getFieldError('phone') && (
                            <p className="text-xs text-red-500 mt-1">{getFieldError('phone')}</p>
                        )}
                    </div>

                    {/* Adresse */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Adresse <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                required
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                onBlur={() => handleBlur('address')}
                                className={`w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition
                                    ${getFieldError('address')
                                        ? 'border-red-500 focus:ring-red-100'
                                        : touched.address && formData.address
                                            ? 'border-green-500 focus:ring-green-100'
                                            : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                    }`}
                                placeholder="Tsiroanomandidy, Bongolava, Madagascar"
                            />
                        </div>
                        {getFieldError('address') && (
                            <p className="text-xs text-red-500 mt-1">{getFieldError('address')}</p>
                        )}
                    </div>

                    {/* Site web (optionnel) */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Site web <span className="text-gray-400">(optionnel)</span>
                        </label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="url"
                                value={formData.website}
                                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                placeholder="https://www.exemple.com"
                            />
                        </div>
                    </div>

                    {/* Conseils */}
                    <div className="bg-gradient-to-r from-blue-50/80 to-green-50/80 backdrop-blur-sm rounded-xl p-5 border border-blue-100/50">
                        <div className="flex items-start gap-3">
                            <ShieldCheck size={20} className="text-blue-600 mt-0.5" />
                            <div>
                                <p className="text-sm font-semibold text-blue-800">Pourquoi compléter votre profil ?</p>
                                <p className="text-xs text-blue-600 mt-1">
                                    Un profil entreprise complet inspire confiance aux candidats et augmente vos chances de recrutement.
                                </p>
                                <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">✅ +30% de candidatures</span>
                                    <span className="flex items-center gap-1">⭐ Meilleure visibilité</span>
                                    <span className="flex items-center gap-1">🔒 Informations vérifiées</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg transition disabled:opacity-50 mt-4"
                    >
                        {isLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                        {isLoading ? 'Enregistrement...' : 'Terminer mon inscription'}
                    </motion.button>
                </form>

                {/* Footer de la page */}
                <div className="mt-8 text-center">
                    <p className="text-[10px] text-gray-400 flex items-center justify-center gap-2">
                        🔒 Vos informations sont sécurisées
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        📋 Visibles par les candidats
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        ✅ Vérifiées par notre équipe
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="text-xs text-gray-400 hover:text-gray-600 transition mt-2"
                    >
                        ← Retour à l'accueil
                    </button>
                </div>
            </div>
        </div>
    );
}