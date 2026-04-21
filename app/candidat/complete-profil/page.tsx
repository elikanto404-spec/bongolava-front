"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
    User, Briefcase, MapPin, GraduationCap, Award,
    FileText, CheckCircle2, Loader2, Sparkles, AlertCircle,
    ArrowRight, X, Heart, Zap, ShieldCheck, Phone,
    Mail, Calendar, Star, TrendingUp, Users, Building2,
    Eye, Globe
} from 'lucide-react';
import { candidatesAPI, authAPI } from '@/lib/api';
import { isAuthenticated, getUser, setUser } from '@/lib/auth';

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

export default function CompleteCandidateProfile() {
    const router = useRouter();
    const [showWelcome, setShowWelcome] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [completionPercentage, setCompletionPercentage] = useState(0);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        age: '',
        location: '',
        phone: '',
        job_target: '',
        skills: '',
        experiences: '',
        educations: ''
    });

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }
        const user = getUser();
        if (user?.role !== 'candidate') {
            router.push('/');
            return;
        }
    }, [router]);

    useEffect(() => {
        const filledFields = Object.values(formData).filter(value => value && value.trim() !== '').length;
        const totalFields = Object.keys(formData).length;
        const percentage = Math.round((filledFields / totalFields) * 100);
        setCompletionPercentage(percentage);
    }, [formData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!formData.first_name.trim()) setError("Le prénom est requis");
        else if (!formData.last_name.trim()) setError("Le nom est requis");
        else if (!formData.age || parseInt(formData.age) < 16 || parseInt(formData.age) > 100) setError("L'âge doit être compris entre 16 et 100 ans");
        else if (!formData.location.trim()) setError("La localisation est requise");
        else if (!formData.phone.trim()) setError("Le numéro de téléphone est requis");
        else if (!formData.job_target.trim()) setError("Le métier recherché est requis");
        else {
            try {
                await candidatesAPI.updateMyProfile({
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    age: parseInt(formData.age),
                    location: formData.location,
                    phone: formData.phone,
                    job_target: formData.job_target,
                    skills: formData.skills,
                    experiences: formData.experiences,
                    educations: formData.educations
                });
                const userResponse = await authAPI.me();
                setUser(userResponse.data.user);
                router.push('/candidat/dashboard');
            } catch (err: any) {
                const errorMsg = err.response?.data?.message || err.response?.data?.errors?.first_name?.[0] || "Erreur lors de l'enregistrement";
                setError(errorMsg);
            }
        }
        setIsLoading(false);
    };

    // Statistiques factices (pour l'exemple)
    const stats = [
        { icon: <TrendingUp size={24} />, value: 85, label: "Visibilité", suffix: "%", color: "from-blue-500 to-cyan-500" },
        { icon: <Eye size={24} />, value: 3, label: "Contats recruteurs", suffix: "x", color: "from-emerald-500 to-green-500" },
        { icon: <Heart size={24} />, value: 40, label: "Offres pertinentes", suffix: "%", color: "from-orange-500 to-red-500" }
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
                                        <Sparkles size={36} className="text-white" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Bienvenue sur Bongolava Jobs ! 🎉</h2>
                                    <p className="text-gray-500 mb-4">Votre compte candidat a été créé avec succès.</p>
                                    <div className="bg-amber-50/80 backdrop-blur-sm rounded-xl p-4 mb-6 text-left border border-amber-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertCircle size={18} className="text-amber-600" />
                                            <span className="font-bold text-amber-800">Important</span>
                                        </div>
                                        <p className="text-sm text-amber-700">Pour postuler aux offres, vous devez compléter votre profil. Cela permet aux recruteurs de mieux vous connaître.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => router.push('/')} className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition">Plus tard</button>
                                        <button onClick={() => setShowWelcome(false)} className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition shadow-md">Compléter mon profil</button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* En-tête avec badge premium */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-full text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                        <Sparkles size={12} className="animate-pulse" /> Profil obligatoire
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 tracking-tight">Complétez votre profil</h1>
                    <p className="text-gray-500 max-w-md mx-auto">Ces informations sont essentielles pour trouver l'emploi idéal</p>
                </div>

                {/* Barre de progression avec effet glass */}
                <div className="max-w-2xl mx-auto mb-10">
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span className="flex items-center gap-1"><Star size={12} className="text-yellow-500" /> Complétion du profil</span>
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
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-green-600 mt-2 text-center">✅ Parfait ! Votre profil est complet.</motion.p>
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
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">{stat.label}</p>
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
                            <h2 className="text-3xl md:text-4xl font-black tracking-tight">Bongolava<span className="text-yellow-300">Jobs</span></h2>
                            <p className="text-white/80 text-sm max-w-md">La première plateforme d'emploi de la région Bongolava, soutenue par le Ministère de la Jeunesse et des Sports.</p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <div className="flex items-center gap-1 text-xs"><ShieldCheck size={14} className="text-yellow-300" /> Certifié RGPD</div>
                                <div className="flex items-center gap-1 text-xs"><Users size={14} className="text-yellow-300" /> +5000 talents</div>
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
                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="p-3 bg-red-50/80 backdrop-blur-sm rounded-xl text-red-600 text-sm flex items-center gap-2 border border-red-200">
                            <AlertCircle size={16} /> {error}
                            <button type="button" onClick={() => setError(null)} className="ml-auto">✕</button>
                        </motion.div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-1">Prénom <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input type="text" required value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="Jean" />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-1">Nom <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input type="text" required value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="Rakoto" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-1">Âge <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input type="number" required min="16" max="100" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="25" />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-1">Localisation <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input type="text" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="Tsiroanomandidy" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">Téléphone <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="034 00 000 00" />
                        </div>
                        <p className="text-[9px] text-gray-400 mt-1">Format: 034 00 000 00 ou +261 34 00 000 00</p>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">Métier recherché <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input type="text" required value={formData.job_target} onChange={(e) => setFormData({ ...formData, job_target: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="Ex: Technicien BTP, Comptable, Développeur..." />
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">Compétences <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Award className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input type="text" required value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition" placeholder="Maçonnerie, Lecture de plans, Soudure (séparées par des virgules)" />
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">Expériences professionnelles <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-3 text-gray-400" size={16} />
                            <textarea required rows={3} value={formData.experiences} onChange={(e) => setFormData({ ...formData, experiences: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none" placeholder="3 ans chez BTP Bongolava - Chef de chantier&#10;2 ans chez Construction XYZ - Maçon" />
                        </div>
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">Formations <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <GraduationCap className="absolute left-3 top-3 text-gray-400" size={16} />
                            <textarea required rows={2} value={formData.educations} onChange={(e) => setFormData({ ...formData, educations: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none" placeholder="BTS Bâtiment - 2022&#10;Licence Comptabilité - 2020" />
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-50/80 to-green-50/80 backdrop-blur-sm rounded-xl p-5 border border-blue-100/50">
                        <div className="flex items-start gap-3">
                            <ShieldCheck size={20} className="text-blue-600 mt-0.5" />
                            <div>
                                <p className="text-sm font-semibold text-blue-800">Pourquoi compléter votre profil ?</p>
                                <p className="text-xs text-blue-600 mt-1">Un profil complet augmente vos chances d'être contacté par les recruteurs. Les entreprises recherchent des candidats avec des informations détaillées.</p>
                                <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">✅ +40% de visibilité</span>
                                    <span className="flex items-center gap-1">⭐ Offres recommandées</span>
                                    <span className="flex items-center gap-1">🔒 Données sécurisées</span>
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
                        📋 Visibles par les recruteurs
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        ✅ Profil vérifié
                    </p>
                    <button onClick={() => router.push('/')} className="text-xs text-gray-400 hover:text-gray-600 transition mt-2">
                        ← Retour à l'accueil
                    </button>
                </div>
            </div>
        </div>
    );
}