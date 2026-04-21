"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Bookmark, Briefcase, MapPin, Building2, Clock,
    Heart, Eye, Trash2, Search, Filter, AlertCircle,
    Loader2, Star, TrendingUp, Award, Sparkles,
    DollarSign, Calendar, CheckCircle2, X
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate, formatSalary } from '@/utils/format';
import api from '@/lib/api';

interface SavedJob {
    id: number;
    job_id: number;
    job_title: string;
    company_name: string;
    company_logo?: string;
    location: string;
    contract_type: string;
    salary: string | null;
    salary_min: string | null;
    salary_max: string | null;
    saved_at: string;
    deadline: string | null;
    is_urgent: boolean;
    is_remote: boolean;
}

export default function SavedJobsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
    const [filteredJobs, setFilteredJobs] = useState<SavedJob[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [contractFilter, setContractFilter] = useState<string>('all');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [removingId, setRemovingId] = useState<number | null>(null);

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

        fetchSavedJobs();
    }, [router]);

    useEffect(() => {
        filterJobs();
    }, [savedJobs, searchTerm, contractFilter]);

    const fetchSavedJobs = async () => {
        setLoading(true);
        setError(null);
        try {
            // Appel API réel pour récupérer les offres sauvegardées
            const response = await api.get('/candidate/saved-jobs');
            const savedJobsData = response.data || [];
            setSavedJobs(savedJobsData);
        } catch (err: any) {
            console.error("Erreur chargement offres sauvegardées:", err);
            setError(err.response?.data?.message || "Impossible de charger vos offres sauvegardées");
        } finally {
            setLoading(false);
        }
    };

    const filterJobs = () => {
        let filtered = [...savedJobs];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(job =>
                job.job_title.toLowerCase().includes(term) ||
                job.company_name.toLowerCase().includes(term) ||
                job.location.toLowerCase().includes(term)
            );
        }

        if (contractFilter !== 'all') {
            filtered = filtered.filter(job => job.contract_type === contractFilter);
        }

        setFilteredJobs(filtered);
    };

    const handleRemoveSaved = async (savedJobId: number) => {
        setRemovingId(savedJobId);
        setError(null);
        try {
            // Appel API pour supprimer des sauvegardes
            await api.delete(`/candidate/saved-jobs/${savedJobId}`);

            // Mise à jour locale
            setSavedJobs(prev => prev.filter(job => job.id !== savedJobId));
            setShowDeleteConfirm(null);
        } catch (err: any) {
            console.error("Erreur lors de la suppression:", err);
            setError(err.response?.data?.message || "Erreur lors de la suppression");
        } finally {
            setRemovingId(null);
            setDeleting(false);
        }
    };

    const handleApplyNow = (jobId: number) => {
        router.push(`/jobs/${jobId}`);
    };

    const getContractBadge = (type: string) => {
        const badges: Record<string, string> = {
            'CDI': 'bg-green-100 text-green-700',
            'CDD': 'bg-blue-100 text-blue-700',
            'stage': 'bg-purple-100 text-purple-700',
            'freelance': 'bg-orange-100 text-orange-700'
        };
        return badges[type] || 'bg-gray-100 text-gray-700';
    };

    const isDeadlineExpiring = (deadline: string | null) => {
        if (!deadline) return false;
        const daysLeft = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 7 && daysLeft > 0;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement de vos offres sauvegardées...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Bookmark size={28} className="text-blue-600" />
                    Offres sauvegardées
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Retrouvez toutes les offres que vous avez mises de côté
                </p>
            </div>

            {/* Message d'erreur */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">✕</button>
                </div>
            )}

            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Bookmark size={20} className="text-blue-600" />
                        <span className="text-2xl font-bold text-gray-900">{savedJobs.length}</span>
                    </div>
                    <p className="text-xs text-gray-500">Offres sauvegardées</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Star size={20} className="text-yellow-500" />
                        <span className="text-2xl font-bold text-gray-900">
                            {savedJobs.filter(j => j.is_urgent).length}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">Offres urgentes</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <TrendingUp size={20} className="text-green-600" />
                        <span className="text-2xl font-bold text-gray-900">
                            {savedJobs.filter(j => j.is_remote).length}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">Télétravail</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Clock size={20} className="text-orange-600" />
                        <span className="text-2xl font-bold text-gray-900">
                            {savedJobs.filter(j => isDeadlineExpiring(j.deadline)).length}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500">Bientôt expirées</p>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher par titre, entreprise ou localisation..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={contractFilter}
                        onChange={(e) => setContractFilter(e.target.value)}
                        className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les contrats</option>
                        <option value="CDI">CDI</option>
                        <option value="CDD">CDD</option>
                        <option value="stage">Stage</option>
                        <option value="freelance">Freelance</option>
                    </select>
                </div>
            </div>

            {/* Liste des offres sauvegardées */}
            {filteredJobs.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Bookmark size={32} className="text-gray-300" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune offre sauvegardée</h3>
                    <p className="text-gray-500 text-sm">
                        {savedJobs.length === 0
                            ? "Vous n'avez pas encore sauvegardé d'offre. Explorez les offres et cliquez sur le cœur pour les sauvegarder."
                            : "Aucune offre ne correspond à vos filtres."}
                    </p>
                    {savedJobs.length === 0 && (
                        <Link href="/jobs">
                            <button className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition">
                                Explorer les offres
                            </button>
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredJobs.map((job) => (
                        <div
                            key={job.id}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition group"
                        >
                            {/* Header avec icône sauvegarde */}
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold">
                                        {job.company_name.charAt(0)}
                                    </div>
                                    <div>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${getContractBadge(job.contract_type)}`}>
                                            {job.contract_type}
                                        </span>
                                        {job.is_urgent && (
                                            <span className="ml-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-orange-100 text-orange-700">
                                                ⚡ Urgent
                                            </span>
                                        )}
                                        {job.is_remote && (
                                            <span className="ml-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700">
                                                🌍 Remote
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowDeleteConfirm(job.id)}
                                    disabled={removingId === job.id}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                                >
                                    {removingId === job.id ? (
                                        <Loader2 size={18} className="animate-spin text-red-500" />
                                    ) : (
                                        <Heart size={18} fill="currentColor" />
                                    )}
                                </button>
                            </div>

                            {/* Infos offre */}
                            <Link href={`/jobs/${job.job_id}`}>
                                <h3 className="text-lg font-bold text-gray-900 mb-1 hover:text-blue-600 transition line-clamp-1">
                                    {job.job_title}
                                </h3>
                            </Link>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                                <Building2 size={14} /> {job.company_name}
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1 mb-3">
                                <MapPin size={12} /> {job.location}
                            </p>

                            {/* Salaire */}
                            <div className="mb-3">
                                <p className="text-sm font-bold text-green-600">
                                    {formatSalary(job)}
                                </p>
                            </div>

                            {/* Deadline */}
                            {job.deadline && (
                                <div className={`text-xs flex items-center gap-1 mb-3 ${isDeadlineExpiring(job.deadline) ? 'text-orange-600' : 'text-gray-400'}`}>
                                    <Calendar size={12} />
                                    {isDeadlineExpiring(job.deadline) ? '⚠️ Bientôt expirée' : `Expire le ${formatDate(job.deadline)}`}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 pt-3 border-t border-gray-100">
                                <Link href={`/jobs/${job.job_id}`} className="flex-1">
                                    <button className="w-full py-2 border border-gray-200 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2">
                                        <Eye size={14} /> Voir
                                    </button>
                                </Link>
                                <button
                                    onClick={() => handleApplyNow(job.job_id)}
                                    className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition flex items-center justify-center gap-2"
                                >
                                    Postuler
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal confirmation suppression */}
            {showDeleteConfirm !== null && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Heart size={28} className="text-red-500" fill="currentColor" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Retirer des favoris ?</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Cette offre sera retirée de votre liste de favoris.
                                Vous pourrez toujours la retrouver dans les offres disponibles.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(null)}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => handleRemoveSaved(showDeleteConfirm)}
                                disabled={removingId !== null}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {removingId !== null ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                                Retirer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Conseils */}
            {savedJobs.length > 0 && (
                <div className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles size={18} className="text-yellow-600" />
                        <h3 className="text-sm font-bold text-gray-900">Conseils pour vos offres sauvegardées</h3>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4 text-xs text-gray-600">
                        <div className="flex items-start gap-2">
                            <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                            <span>Postulez rapidement aux offres urgentes pour maximiser vos chances</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                            <span>Actualisez régulièrement votre CV pour être visible des recruteurs</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                            <span>Comparez les offres avant de postuler pour trouver le meilleur match</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}