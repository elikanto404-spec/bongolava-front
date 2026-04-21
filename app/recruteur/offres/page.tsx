"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import {
    Briefcase, Users, Eye, PlusCircle, Edit2, Trash2,
    AlertCircle, CheckCircle2, MapPin, Clock, Search,
    ChevronLeft, ChevronRight
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate, formatSalary } from '@/utils/format';

interface JobOffer {
    id: number;
    title: string;
    location: string;
    contract_type: string;
    salary: string | null;
    salary_min: string | null;
    salary_max: string | null;
    status: 'pending' | 'active' | 'expired' | 'rejected';
    views_count?: number;
    applicants_count?: number;
    created_at: string;
    deadline: string | null;
    is_urgent: boolean;
    is_remote: boolean;
    rejection_reason?: string | null;
}

const AnimatedCounter = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (isInView) {
            let start = 0;
            const increment = target / 40;
            const timer = setInterval(() => {
                start += increment;
                if (start >= target) { setCount(target); clearInterval(timer); }
                else setCount(Math.floor(start));
            }, 16);
            return () => clearInterval(timer);
        }
    }, [isInView, target]);

    return <span ref={ref}>{count}{suffix}</span>;
};

export default function RecruiterOffersPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [allJobs, setAllJobs] = useState<JobOffer[]>([]); // Toutes les offres
    const [filteredJobs, setFilteredJobs] = useState<JobOffer[]>([]);
    const [paginatedJobs, setPaginatedJobs] = useState<JobOffer[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        if (!isAuthenticated()) { router.push('/login'); return; }
        if (getUser()?.role !== 'recruiter') { router.push('/'); return; }
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await jobsAPI.getMyJobs(); // Pas d'argument
            const data = response.data;
            setAllJobs(data);
        } catch (err) {
            setError("Impossible de charger les offres.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Appliquer les filtres et la recherche
    useEffect(() => {
        let filtered = [...allJobs];

        if (filterStatus !== 'all') {
            filtered = filtered.filter(job => job.status === filterStatus);
        }

        if (searchTerm.trim()) {
            filtered = filtered.filter(job => 
                job.title.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredJobs(filtered);
        setCurrentPage(1); // Retour à la première page après filtrage
    }, [allJobs, filterStatus, searchTerm]);

    // Pagination
    useEffect(() => {
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        setPaginatedJobs(filteredJobs.slice(start, end));
    }, [filteredJobs, currentPage]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        // La recherche est déjà appliquée via useEffect
    };

    const deleteJob = async (id: number) => {
        if (!confirm('Supprimer définitivement cette offre ?')) return;
        try {
            await jobsAPI.delete(id.toString());
            await fetchJobs();
        } catch (err) {
            alert("Erreur lors de la suppression.");
        }
    };

    const getStatusBadge = (status: string) => {
        const map: any = {
            active:  { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Active' },
            pending: { color: 'bg-amber-50 text-amber-700 border-amber-200', label: 'En attente' },
            expired: { color: 'bg-gray-50 text-gray-600 border-gray-200', label: 'Expirée' },
            rejected:{ color: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Refusée' }
        };
        return map[status] || map.pending;
    };

    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="w-12 h-12 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">Mes offres d'emploi</h1>
                        <p className="text-gray-500 text-sm mt-0.5">
                            Gérez toutes vos offres publiées
                        </p>
                    </div>
                    <Link href="/recruteur/offres/nouvelle">
                        <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium shadow-sm hover:bg-blue-700 transition-colors">
                            <PlusCircle size={18} />
                            Nouvelle offre
                        </button>
                    </Link>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-3">
                        <AlertCircle size={18} />
                        {error}
                        <button onClick={fetchJobs} className="ml-auto text-red-700 text-xs underline">Réessayer</button>
                    </div>
                )}

                {/* Filtres */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
                    <form onSubmit={handleSearch} className="flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Recherche</label>
                            <div className="relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Titre, mot-clé..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 w-full text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                        <div className="w-48">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Statut</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full px-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">Tous</option>
                                <option value="pending">En attente</option>
                                <option value="active">Actives</option>
                                <option value="expired">Expirées</option>
                                <option value="rejected">Refusées</option>
                            </select>
                        </div>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition shadow-sm"
                        >
                            Filtrer
                        </button>
                        <button
                            type="button"
                            onClick={() => { setFilterStatus('all'); setSearchTerm(''); }}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                        >
                            Réinitialiser
                        </button>
                    </form>
                </div>

                {/* Résumé */}
                <div className="mb-4 text-sm text-gray-500">
                    {filteredJobs.length} offre{filteredJobs.length > 1 ? 's' : ''} trouvée{filteredJobs.length > 1 ? 's' : ''}
                </div>

                {/* Liste des offres */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    {paginatedJobs.length === 0 ? (
                        <div className="py-16 text-center text-gray-500">
                            <Briefcase size={40} className="mx-auto mb-3 text-gray-300" />
                            <p className="font-medium">Aucune offre</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {allJobs.length === 0 ? 'Publiez votre première offre' : 'Aucune offre ne correspond à vos critères'}
                            </p>
                            {allJobs.length === 0 && (
                                <Link href="/recruteur/offres/nouvelle">
                                    <button className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
                                        Créer une offre
                                    </button>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {paginatedJobs.map(job => {
                                    const badge = getStatusBadge(job.status);
                                    return (
                                        <div key={job.id} className="px-5 py-5 hover:bg-gray-50/50 transition">
                                            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.color}`}>
                                                            {badge.label}
                                                        </span>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                            {job.contract_type}
                                                        </span>
                                                        {job.is_urgent && (
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
                                                                ⚡ Urgent
                                                            </span>
                                                        )}
                                                        {job.is_remote && (
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                                                                🌍 Remote
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                                                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500">
                                                        <span className="flex items-center gap-1.5"><MapPin size={14} />{job.location}</span>
                                                        <span className="flex items-center gap-1.5"><Clock size={14} />{formatDate(job.created_at)}</span>
                                                        <span className="flex items-center gap-1.5">💰 {formatSalary(job)}</span>
                                                        {job.deadline && (
                                                            <span className="flex items-center gap-1.5 text-amber-600">
                                                                ⏰ Expire le {formatDate(job.deadline)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-5 text-sm text-gray-500">
                                                        <span className="flex items-center gap-1"><Eye size={14} /> {job.views_count || 0} vues</span>
                                                        <span className="flex items-center gap-1"><Users size={14} /> {job.applicants_count || 0} candidatures</span>
                                                    </div>
                                                    {job.status === 'rejected' && job.rejection_reason && (
                                                        <div className="mt-2 p-3 bg-rose-50 rounded-lg text-sm text-rose-700 border border-rose-200">
                                                            ❌ Motif du refus : {job.rejection_reason}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 sm:self-start">
                                                    <Link href={`/jobs/${job.id}`}>
                                                        <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Voir l'offre">
                                                            <Eye size={18} />
                                                        </button>
                                                    </Link>
                                                    {job.status !== 'pending' && (
                                                        <Link href={`/recruteur/offres/${job.id}/modifier`}>
                                                            <button className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Modifier">
                                                                <Edit2 size={18} />
                                                            </button>
                                                        </Link>
                                                    )}
                                                    <button
                                                        onClick={() => deleteJob(job.id)}
                                                        className="p-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
                                    <div className="text-sm text-gray-500">
                                        Page {currentPage} sur {totalPages}
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum: number;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setCurrentPage(pageNum)}
                                                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                                                        pageNum === currentPage
                                                            ? 'bg-blue-600 text-white'
                                                            : 'text-gray-700 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                        <button
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Lien retour */}
                <div className="mt-6 text-center">
                    <Link href="/recruteur" className="text-sm text-gray-500 hover:text-blue-600 transition">
                        ← Retour au tableau de bord
                    </Link>
                </div>
            </div>
        </div>
    );
}