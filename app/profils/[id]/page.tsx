"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    MapPin,
    Briefcase,
    GraduationCap,
    FileText,
    Mail,
    Phone,
    CheckCircle2,
    Calendar,
    Download,
    Award,
    ShieldCheck,
    Share2,
    MessageSquare,
    Star,
    Heart,
    Eye,
    TrendingUp,
    Sparkles,
    Zap,
    Globe,
    Copy,
    Check,
    Clock,
    User,
    Bookmark,
    Printer,
    ExternalLink,
    Loader2,
    Camera,
    Link as LinkIcon,
    Home,
    Building2,
    Users,
    Code2,
    Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { candidatesAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';
import { getStorageUrl } from '@/lib/config';

interface ApiCandidate {
    id: number;
    first_name: string;
    last_name: string;
    age: number;
    gender: string;
    location: string;
    address: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
    certifications: string;
    languages: string;
    portfolio: string;
    linkedin: string;
    github: string;
    cv_path: string | null;
    photo_path: string | null;
    created_at: string;
    user?: {
        email: string;
        phone?: string;
    };
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function CandidateDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const [candidate, setCandidate] = useState<ApiCandidate | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchCandidate = async () => {
            try {
                const numericId = parseInt(id);
                if (isNaN(numericId)) throw new Error("ID invalide");
                const response = await candidatesAPI.getById(numericId.toString());
                setCandidate(response.data);
            } catch (err: any) {
                console.error("Erreur:", err);
                setError(err.response?.status === 404 ? "Candidat non trouvé" : "Erreur de chargement");
            } finally {
                setLoading(false);
            }
        };
        fetchCandidate();
    }, [id]);

    useEffect(() => {
        if (candidate) {
            try {
                const saved = localStorage.getItem('savedCandidates');
                if (saved) {
                    const savedIds = JSON.parse(saved);
                    setIsSaved(savedIds.includes(candidate.id));
                }
            } catch (err) { console.error(err); }
        }
    }, [candidate]);

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${candidate?.first_name} ${candidate?.last_name}`,
                    text: `Découvrez le profil de ${candidate?.first_name} ${candidate?.last_name} - ${candidate?.job_target}`,
                    url
                });
            } catch (err) {}
        } else {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleSaveProfile = () => {
        if (!candidate) return;
        const newSaved = !isSaved;
        setIsSaved(newSaved);
        try {
            const saved = localStorage.getItem('savedCandidates');
            let savedIds = saved ? JSON.parse(saved) : [];
            if (newSaved) savedIds.push(candidate.id);
            else savedIds = savedIds.filter((id: number) => id !== candidate.id);
            localStorage.setItem('savedCandidates', JSON.stringify(savedIds));
        } catch (err) {}
        if (window.navigator.vibrate) window.navigator.vibrate(50);
    };

    const handleDownloadCV = () => {
        if (candidate?.cv_path) {
            const cvUrl = getStorageUrl(candidate.cv_path);
            if (cvUrl) window.open(cvUrl, '_blank');
            else alert("URL du CV invalide.");
        } else {
            alert("Aucun CV disponible.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du profil...</p>
                </div>
            </div>
        );
    }

    if (error || !candidate) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 p-6">
                <div className="text-center max-w-md bg-white rounded-2xl p-8 shadow-lg">
                    <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <User size={40} className="text-red-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Profil introuvable</h2>
                    <p className="text-gray-500 mb-8">Le candidat que vous recherchez n'existe pas.</p>
                    <button onClick={() => router.push('/profils')} className="px-8 py-4 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-2xl font-bold hover:opacity-90 transition">
                        Retour à l'annuaire
                    </button>
                </div>
            </div>
        );
    }

    const fullName = `${candidate.first_name} ${candidate.last_name}`;
    const initial = `${candidate.first_name?.[0] || ''}${candidate.last_name?.[0] || ''}`;
    const skillsList = candidate.skills ? candidate.skills.split(',').map(s => s.trim()) : [];
    const experiencesList = candidate.experiences ? candidate.experiences.split('\n').filter(e => e.trim()) : [];
    const educationsList = candidate.educations ? candidate.educations.split('\n').filter(e => e.trim()) : [];
    const certificationsList = candidate.certifications ? candidate.certifications.split('\n').filter(c => c.trim()) : [];
    const languagesList = candidate.languages ? candidate.languages.split(',').map(l => l.trim()) : [];
    const photoUrl = getStorageUrl(candidate.photo_path);

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 pb-32">
            {/* Navigation sticky */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="group flex items-center gap-2 text-gray-900 font-bold text-sm">
                        <div className="p-2 rounded-xl bg-gray-50 group-hover:bg-blue-50 group-hover:text-blue-600 transition">
                            <ArrowLeft size={18} />
                        </div>
                        <span className="hidden sm:inline">Retour</span>
                    </button>
                    <div className="flex gap-2">
                        <button onClick={handleSaveProfile} className={`p-2.5 rounded-xl border transition ${isSaved ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-100 text-gray-400 hover:text-red-500'}`}>
                            <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
                        </button>
                        <div className="relative">
                            <button onClick={handleShare} className="p-2.5 rounded-xl bg-white border border-gray-100 text-gray-400 hover:text-blue-600 transition">
                                <Share2 size={18} />
                            </button>
                            {copied && (
                                <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-bold whitespace-nowrap z-50">
                                    Lien copié !
                                </div>
                            )}
                        </div>
                        <button onClick={() => window.print()} className="p-2.5 rounded-xl bg-white border border-gray-100 text-gray-400 hover:text-gray-600 transition">
                            <Printer size={18} />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                    {/* Sidebar gauche : photo, infos rapides, contact, certificats, langues, réseaux */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Carte de présentation */}
                        <motion.div variants={itemVariants} className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-green-500" />
                            <div className="p-6 text-center">
                                <div className="w-28 h-28 mx-auto rounded-2xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center text-white font-bold text-3xl shadow-md mb-4 overflow-hidden">
                                    {photoUrl ? (
                                        <img 
                                            src={photoUrl} 
                                            alt={fullName} 
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <span>{initial || "?"}</span>
                                    )}
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-1">{fullName}</h1>
                                <p className="text-blue-600 font-bold text-sm mb-3">{candidate.job_target || "Métier non spécifié"}</p>
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-full text-[9px] font-bold border border-green-100 mb-4">
                                    <ShieldCheck size={12} /> Profil vérifié
                                </div>
                                <div className="space-y-3 text-left pt-4 border-t border-gray-100">
                                    <div className="flex items-center gap-3 text-gray-600">
                                        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center"><MapPin size={14} className="text-gray-400" /></div>
                                        <span className="font-medium text-sm">{candidate.location || "Non spécifiée"}</span>
                                    </div>
                                    {candidate.address && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center"><Home size={14} className="text-gray-400" /></div>
                                            <span className="font-medium text-sm">{candidate.address}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3 text-gray-600">
                                        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center"><Calendar size={14} className="text-gray-400" /></div>
                                        <span className="font-medium text-sm">{candidate.age} ans</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-600">
                                        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center"><User size={14} className="text-gray-400" /></div>
                                        <span className="font-medium text-sm">
                                            {candidate.gender === 'male' ? 'Homme' : candidate.gender === 'female' ? 'Femme' : 'Non spécifié'}
                                        </span>
                                    </div>
                                    {candidate.user?.phone && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center"><Phone size={14} className="text-gray-400" /></div>
                                            <span className="font-medium text-sm">{candidate.user.phone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-3">
                                <a href={`mailto:${candidate.user?.email || 'contact@bongolavajobs.mg'}`} className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-[10px] uppercase hover:opacity-90 transition shadow-md">
                                    <Mail size={14} /> Contacter par email
                                </a>
                                {candidate.cv_path && (
                                    <button onClick={handleDownloadCV} className="flex items-center justify-center gap-2 w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-[10px] uppercase hover:border-blue-600 hover:text-blue-600 transition">
                                        <Download size={14} /> Télécharger le CV
                                    </button>
                                )}
                            </div>
                        </motion.div>

                        {/* Certifications */}
                        {certificationsList.length > 0 && (
                            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <Award size={18} className="text-blue-600" />
                                    <h3 className="font-bold text-gray-900">Certifications</h3>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {certificationsList.map((cert, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium">{cert}</span>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Langues */}
                        {languagesList.length > 0 && (
                            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <Globe size={18} className="text-blue-600" />
                                    <h3 className="font-bold text-gray-900">Langues</h3>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {languagesList.map((lang, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium">{lang}</span>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Réseaux sociaux */}
                        {(candidate.portfolio || candidate.linkedin || candidate.github) && (
                            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <LinkIcon size={18} className="text-blue-600" />
                                    <h3 className="font-bold text-gray-900">Liens & Réseaux</h3>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {candidate.portfolio && (
                                        <a href={candidate.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
                                            🌐 Portfolio
                                        </a>
                                    )}
                                    {candidate.linkedin && (
                                        <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
                                            💼 LinkedIn
                                        </a>
                                    )}
                                    {candidate.github && (
                                        <a href={candidate.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-gray-800 hover:text-white transition">
                                            🐙 GitHub
                                        </a>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Colonne principale : Compétences, Expériences, Formations */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Compétences avec badges stylisés */}
                        {skillsList.length > 0 && (
                            <motion.section variants={itemVariants} className="bg-white rounded-2xl p-8 border border-gray-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white flex items-center justify-center shadow-md">
                                        <Code2 size={18} />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Compétences techniques</h2>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {skillsList.map((skill, i) => (
                                        <span key={i} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium">{skill}</span>
                                    ))}
                                </div>
                            </motion.section>
                        )}

                        {/* Expériences avec timeline discrète */}
                        {experiencesList.length > 0 && (
                            <motion.section variants={itemVariants} className="bg-white rounded-2xl p-8 border border-gray-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-green-500 text-white flex items-center justify-center shadow-md">
                                        <Briefcase size={18} />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Expériences professionnelles</h2>
                                </div>
                                <div className="space-y-4">
                                    {experiencesList.map((exp, i) => (
                                        <div key={i} className="p-4 bg-gray-50 rounded-xl border-l-4 border-blue-500">
                                            <p className="text-gray-700 whitespace-pre-line text-sm leading-relaxed">{exp}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.section>
                        )}

                        {/* Formations */}
                        {educationsList.length > 0 && (
                            <motion.section variants={itemVariants} className="bg-white rounded-2xl p-8 border border-gray-100">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white flex items-center justify-center shadow-md">
                                        <GraduationCap size={18} />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Formations</h2>
                                </div>
                                <div className="space-y-4">
                                    {educationsList.map((edu, i) => (
                                        <div key={i} className="p-4 bg-gray-50 rounded-xl border-l-4 border-purple-500">
                                            <p className="text-gray-700 whitespace-pre-line text-sm leading-relaxed">{edu}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.section>
                        )}

                        {/* Message si profil vide */}
                        {skillsList.length === 0 && experiencesList.length === 0 && educationsList.length === 0 && (
                            <motion.section variants={itemVariants} className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FileText size={32} className="text-gray-300" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Profil incomplet</h3>
                                <p className="text-gray-500 text-sm">Ce candidat n'a pas encore complété son profil.</p>
                            </motion.section>
                        )}
                    </div>
                </motion.div>
            </main>

            {/* Sticky CTA pour mobile (barre de contact flottante) */}
            <div className="lg:hidden fixed bottom-6 left-4 right-4 z-50">
                <div className="bg-white/95 backdrop-blur-xl p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                            {initial || "?"}
                        </div>
                        <div>
                            <p className="font-bold text-gray-900 text-sm">{fullName}</p>
                            <p className="text-xs text-gray-500">{candidate.job_target || "Candidat"}</p>
                        </div>
                    </div>
                    <a href={`mailto:${candidate.user?.email || 'contact@bongolavajobs.mg'}`} className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-green-500 text-white flex items-center justify-center shadow-md">
                        <MessageSquare size={18} />
                    </a>
                </div>
            </div>
        </div>
    );
}