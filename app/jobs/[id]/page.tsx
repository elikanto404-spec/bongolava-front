"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft, Briefcase, MapPin, Clock, Calendar,
    Building2, Mail, Phone, Heart, Share2, Bookmark,
    CheckCircle, XCircle, AlertCircle, Loader2,
    Sparkles, Award, Tag, Gift, Eye, Users,
    TrendingUp, CreditCard, Globe, Download, Send, MessageCircle,
    User, Lock, Shield, Star, Zap, Copy, Check
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { formatDate, formatSalary as formatSalaryUtil } from '@/utils/format';
import { isAuthenticated, getUser } from '@/lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { getStorageUrl } from '@/lib/config';

// Composants SVG pour les réseaux sociaux
const FacebookIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
);
const TwitterIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
);
const LinkedinIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);

interface JobOffer {
    id: number;
    title: string;
    description: string;
    location: string;
    contract_type: 'CDI' | 'CDD' | 'stage' | 'freelance';
    salary: string | null;
    salary_min: string | null;
    salary_max: string | null;
    experience_level: string | null;
    education_level: string | null;
    sector: string | null;
    profession: string | null;
    is_remote: boolean;
    is_urgent: boolean;
    tags: string | null;
    benefits: string | null;
    status: string;
    created_at: string;
    deadline: string | null;
    contact_email: string;
    contact_phone: string | null;
    recruiter?: {
        id: number;
        name: string;
        email: string;
        recruiterProfile?: {
            organization: string;
            sector: string | null;
            logo_path: string | null;
            phone: string | null;
            address: string | null;
            website: string | null;
            description?: string;
        };
    };
}

export default function JobDetailPage() {
    const params = useParams();
    const router = useRouter();
    const jobId = params.id as string;

    const [job, setJob] = useState<JobOffer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    const [applicationData, setApplicationData] = useState({
        name: '',
        email: '',
        phone: '',
        coverLetter: '',
        cv: null as File | null
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
    const hasFetched = useRef(false);
    const hasPrefilled = useRef(false);

    const isLoggedIn = isAuthenticated();
    const user = getUser();
    const isCandidate = user?.role === 'candidate';

    const formatSalary = (job: JobOffer) => {
        if (job.salary_min && job.salary_max) {
            return `${parseInt(job.salary_min).toLocaleString('fr-FR')} - ${parseInt(job.salary_max).toLocaleString('fr-FR')} Ar`;
        }
        if (job.salary) {
            return `${parseInt(job.salary).toLocaleString('fr-FR')} Ar`;
        }
        return 'Salaire non spécifié';
    };

    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            fetchJobDetails();
            checkIfSaved();
        }
    }, [jobId]);

    useEffect(() => {
        if (!hasPrefilled.current && isLoggedIn && user) {
            hasPrefilled.current = true;
            setApplicationData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || ''
            }));
        }
    }, [isLoggedIn, user]);

    const fetchJobDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await jobsAPI.getById(jobId);
            const jobData = response.data;
            if (jobData.status !== 'active') {
                setError("Cette offre n'est plus disponible");
            } else {
                setJob(jobData);
            }
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger les détails de l'offre");
        } finally {
            setLoading(false);
        }
    };

    const checkIfSaved = () => {
        if (typeof window === 'undefined') return;
        const saved = localStorage.getItem('saved_jobs');
        if (saved) {
            try {
                const savedJobs = JSON.parse(saved);
                setIsSaved(savedJobs.includes(parseInt(jobId)));
            } catch (e) {}
        }
    };

    const toggleSaveJob = () => {
        if (!isLoggedIn) {
            router.push('/login?redirect=/jobs/' + jobId);
            return;
        }
        const saved = localStorage.getItem('saved_jobs');
        let savedJobs: number[] = saved ? JSON.parse(saved) : [];
        if (isSaved) {
            savedJobs = savedJobs.filter(id => id !== parseInt(jobId));
        } else {
            savedJobs.push(parseInt(jobId));
        }
        localStorage.setItem('saved_jobs', JSON.stringify(savedJobs));
        setIsSaved(!isSaved);
        const btn = document.getElementById('save-btn');
        if (btn) {
            btn.classList.add('scale-110');
            setTimeout(() => btn.classList.remove('scale-110'), 200);
        }
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: job?.title,
                    text: `Découvrez cette offre : ${job?.title} chez ${job?.recruiter?.recruiterProfile?.organization}`,
                    url: url
                });
            } catch (err) {}
        } else {
            await navigator.clipboard.writeText(url);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
        }
    };

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push('/login?redirect=/jobs/' + jobId);
            return;
        }
        if (!isCandidate) {
            setError("Seuls les candidats peuvent postuler. Créez un compte candidat.");
            return;
        }
        if (!applicationData.cv) {
            setError("Veuillez joindre votre CV (PDF)");
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            // Simulation d'appel API - à remplacer par votre endpoint réel
            await new Promise(resolve => setTimeout(resolve, 1500));
            setSubmitSuccess("✅ Votre candidature a été envoyée avec succès !");
            setShowApplyModal(false);
            setApplicationData({
                name: user?.name || '',
                email: user?.email || '',
                phone: user?.phone || '',
                coverLetter: '',
                cv: null
            });
            setTimeout(() => setSubmitSuccess(null), 3000);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de l'envoi de la candidature");
        } finally {
            setSubmitting(false);
        }
    };

    const getContractBadge = (type: string) => {
        const badges: Record<string, string> = {
            'CDI': 'bg-emerald-100 text-emerald-700',
            'CDD': 'bg-blue-100 text-blue-700',
            'stage': 'bg-purple-100 text-purple-700',
            'freelance': 'bg-amber-100 text-amber-700'
        };
        return badges[type] || 'bg-gray-100 text-gray-700';
    };

    const getExperienceLabel = (level: string | null) => {
        const labels: Record<string, string> = {
            'débutant': 'Débutant (0-1 an)',
            'junior': 'Junior (1-3 ans)',
            'confirmé': 'Confirmé (3-5 ans)',
            'senior': 'Senior (5-8 ans)',
            'expert': 'Expert (8+ ans)'
        };
        return labels[level || ''] || level || 'Non spécifié';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement de l'offre...</p>
                </div>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
                <div className="text-center max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
                    <AlertCircle size={40} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Offre non disponible</h2>
                    <p className="text-gray-500">{error || "Cette offre n'existe pas"}</p>
                    <Link href="/jobs">
                        <button className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold">Voir toutes les offres</button>
                    </Link>
                </div>
            </div>
        );
    }

    const companyName = job.recruiter?.recruiterProfile?.organization || job.recruiter?.name || "Entreprise";
    // Correction : conversion undefined -> null
    const logoUrl = getStorageUrl(job.recruiter?.recruiterProfile?.logo_path ?? null);
    
    // Gestion de la deadline : vérifier que job.deadline n'est pas null
    let deadlineDate: Date | null = null;
    let isDeadlineSoon = false;
    if (job.deadline) {
        deadlineDate = new Date(job.deadline);
        isDeadlineSoon = (deadlineDate.getTime() - Date.now()) / (1000 * 3600 * 24) < 7;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
            {/* Bandeau sticky */}
            <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link href="/jobs" className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
                                <ArrowLeft size={18} className="text-gray-600" />
                            </Link>
                            <div className="hidden sm:block">
                                <p className="text-xs text-gray-500">Offre d'emploi</p>
                                <p className="text-sm font-bold text-gray-900 line-clamp-1">{job.title}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={toggleSaveJob}
                                id="save-btn"
                                className="p-2 rounded-full hover:bg-gray-100 transition"
                                aria-label="Sauvegarder"
                            >
                                <Heart size={20} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-500"} />
                            </button>
                            <button
                                onClick={handleShare}
                                className="p-2 rounded-full hover:bg-gray-100 transition"
                                aria-label="Partager"
                            >
                                {copiedLink ? <Check size={20} className="text-green-500" /> : <Share2 size={20} className="text-gray-500" />}
                            </button>
                            <button
                                onClick={() => setShowApplyModal(true)}
                                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-full font-bold text-sm hover:shadow-md transition"
                            >
                                Postuler
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Colonne principale (texte) */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* En-tête avec logo et titre */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center gap-4">
                                {logoUrl ? (
                                    <img src={logoUrl} alt={companyName} className="w-16 h-16 rounded-xl object-cover shadow-md" />
                                ) : (
                                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center">
                                        <Building2 size={28} className="text-white" />
                                    </div>
                                )}
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{job.title}</h1>
                                    <p className="text-gray-600">{companyName}</p>
                                </div>
                            </div>
                        </div>

                        {/* Description détaillée */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Briefcase size={20} className="text-blue-600" />
                                Description du poste
                            </h2>
                            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-line leading-relaxed">
                                {job.description}
                            </div>
                        </div>

                        {/* Profil recherché */}
                        {job.tags && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Users size={20} className="text-purple-500" />
                                    Profil recherché
                                </h2>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {job.tags.split(',').map((tag, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">{tag.trim()}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Avantages */}
                        {job.benefits && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Gift size={20} className="text-pink-500" />
                                    Avantages
                                </h2>
                                <div className="prose prose-sm text-gray-700 whitespace-pre-line">
                                    {job.benefits}
                                </div>
                            </div>
                        )}

                        {/* Carte entreprise */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Building2 size={20} className="text-blue-600" />
                                À propos de {companyName}
                            </h2>
                            <div className="flex items-start gap-4">
                                {logoUrl ? (
                                    <img src={logoUrl} alt={companyName} className="w-20 h-20 rounded-xl object-cover shadow-md" />
                                ) : (
                                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center">
                                        <Building2 size={32} className="text-white" />
                                    </div>
                                )}
                                <div className="flex-1">
                                    <p className="text-gray-600 text-sm">
                                        {job.recruiter?.recruiterProfile?.sector && (
                                            <span className="block text-xs text-gray-400 mb-1">{job.recruiter.recruiterProfile.sector}</span>
                                        )}
                                        {job.recruiter?.recruiterProfile?.description || "Entreprise partenaire de Bongolava Jobs, engagée dans le développement économique local."}
                                    </p>
                                    <Link href={`/company/${job.recruiter?.id}`} className="inline-flex items-center gap-1 text-blue-600 text-sm font-medium mt-3 hover:underline">
                                        Voir toutes les offres de cet employeur <ArrowLeft size={14} className="rotate-180" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Colonne droite - Infos clés */}
                    <div className="space-y-6">
                        {/* Carte récapitulative */}
                        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden sticky top-24">
                            <div className="h-2 bg-gradient-to-r from-blue-600 to-green-500"></div>
                            <div className="p-6">
                                <h3 className="font-bold text-gray-900 mb-4 text-lg">Récapitulatif</h3>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <CreditCard size={18} className="text-green-600 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Salaire</p>
                                            <p className="font-bold text-gray-900">{formatSalary(job)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Briefcase size={18} className="text-blue-600 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Type de contrat</p>
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${getContractBadge(job.contract_type)}`}>
                                                {job.contract_type}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <TrendingUp size={18} className="text-purple-600 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Expérience requise</p>
                                            <p className="text-gray-800">{getExperienceLabel(job.experience_level)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <MapPin size={18} className="text-red-500 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Localisation</p>
                                            <p className="text-gray-800">{job.location}</p>
                                            {job.is_remote && <p className="text-xs text-green-600 mt-1">🌍 Télétravail possible</p>}
                                        </div>
                                    </div>
                                    {job.deadline && deadlineDate && (
                                        <div className="flex items-start gap-3">
                                            <Calendar size={18} className="text-orange-500 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-gray-400 uppercase">Date limite</p>
                                                <p className={`font-medium ${isDeadlineSoon ? 'text-red-600' : 'text-gray-800'}`}>
                                                    {formatDate(job.deadline)}
                                                    {isDeadlineSoon && <span className="ml-2 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">Bientôt expirée</span>}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <button
                                        onClick={() => setShowApplyModal(true)}
                                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:shadow-md transition flex items-center justify-center gap-2"
                                    >
                                        <Send size={16} /> Postuler maintenant
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Contact recruteur */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <MessageCircle size={16} className="text-blue-600" />
                                Contact recruteur
                            </h3>
                            <div className="space-y-3">
                                <a href={`mailto:${job.contact_email}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition">
                                    <Mail size={16} className="text-gray-400" />
                                    <span className="text-blue-600 hover:underline">{job.contact_email}</span>
                                </a>
                                {job.contact_phone && (
                                    <a href={`tel:${job.contact_phone}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition">
                                        <Phone size={16} className="text-gray-400" />
                                        <span className="text-gray-700">{job.contact_phone}</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Partager */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-bold text-gray-900 mb-3">Partager l'offre</h3>
                            <div className="flex gap-2">
                                <button onClick={handleShare} className="p-2.5 bg-gray-100 rounded-xl hover:bg-blue-100 hover:text-blue-600 transition">
                                    <Share2 size={18} />
                                </button>
                                <button className="p-2.5 bg-gray-100 rounded-xl hover:bg-sky-100 hover:text-sky-600 transition">
                                    <TwitterIcon />
                                </button>
                                <button className="p-2.5 bg-gray-100 rounded-xl hover:bg-blue-100 hover:text-blue-700 transition">
                                    <LinkedinIcon />
                                </button>
                                <button className="p-2.5 bg-gray-100 rounded-xl hover:bg-emerald-100 hover:text-emerald-600 transition">
                                    <FacebookIcon />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de candidature */}
            <AnimatePresence>
                {showApplyModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
                        >
                            <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Postuler</h2>
                                    <p className="text-sm text-gray-500 line-clamp-1">{job.title}</p>
                                </div>
                                <button onClick={() => setShowApplyModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                                    <XCircle size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleApply} className="p-6 space-y-4">
                                {error && (
                                    <div className="p-3 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                                        <AlertCircle size={16} /> {error}
                                    </div>
                                )}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Nom complet *</label>
                                    <input
                                        type="text"
                                        required
                                        value={applicationData.name}
                                        onChange={(e) => setApplicationData({ ...applicationData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Votre nom"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Email *</label>
                                    <input
                                        type="email"
                                        required
                                        value={applicationData.email}
                                        onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="votre@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Téléphone *</label>
                                    <input
                                        type="tel"
                                        required
                                        value={applicationData.phone}
                                        onChange={(e) => setApplicationData({ ...applicationData, phone: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="034 00 000 00"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">CV (PDF) *</label>
                                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-blue-400 transition">
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            onChange={(e) => setApplicationData({ ...applicationData, cv: e.target.files?.[0] || null })}
                                            className="hidden"
                                            id="cv-upload"
                                        />
                                        <label htmlFor="cv-upload" className="cursor-pointer block">
                                            <Download size={24} className="mx-auto text-gray-400 mb-2" />
                                            <p className="text-sm text-gray-500">
                                                {applicationData.cv ? applicationData.cv.name : "Cliquez pour télécharger votre CV"}
                                            </p>
                                            <p className="text-[10px] text-gray-400 mt-1">PDF uniquement, max 5MB</p>
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Lettre de motivation</label>
                                    <textarea
                                        rows={4}
                                        value={applicationData.coverLetter}
                                        onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        placeholder="Dites-nous pourquoi vous êtes le candidat idéal..."
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowApplyModal(false)}
                                        className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                        {submitting ? 'Envoi...' : 'Envoyer'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Message de succès */}
            <AnimatePresence>
                {submitSuccess && (
                    <motion.div
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl p-4 shadow-2xl z-50"
                    >
                        <div className="flex items-center gap-2">
                            <CheckCircle size={18} />
                            <span className="font-medium">{submitSuccess}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}