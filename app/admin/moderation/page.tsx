"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Check,
    X,
    ExternalLink,
    ShieldCheck,
    AlertCircle,
    Search,
    Filter,
    ArrowUpRight,
    Loader2,
    Eye,
    Clock,
    Building2,
    User,
    FileText,
    Sparkles
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

interface PendingJob {
    id: number;
    title: string;
    description: string;
    location: string;
    contract_type: string;
    company_name: string;
    recruiter_name: string;
    recruiter_email: string;
    created_at: string;
    is_urgent: boolean;
    status: 'pending' | 'active' | 'expired' | 'rejected';
}

export default function AdminModerationPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pendingJobs, setPendingJobs] = useState<PendingJob[]>([]);
    const [filter, setFilter] = useState<'all' | 'offre' | 'candidature'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [selectedJob, setSelectedJob] = useState<PendingJob | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectJobId, setRejectJobId] = useState<number | null>(null);

    useEffect(() => {
        fetchPendingJobs();
    }, []);

    const fetchPendingJobs = async () => {
        setLoading(true);
        setError(null);
        try {
            // Appel API réel pour récupérer les offres en attente
            const response = await jobsAPI.getPendingJobs();
            const pendingJobsData = response.data || [];
            setPendingJobs(pendingJobsData);
        } catch (error: any) {
            console.error("Erreur chargement offres en attente:", error);
            setError(error.response?.data?.message || "Impossible de charger les offres en attente");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (jobId: number) => {
        setProcessingId(jobId);
        setError(null);
        try {
            // Appel API pour approuver l'offre
            await jobsAPI.approveJob(jobId);

            // Mise à jour locale
            setPendingJobs(prev => prev.filter(job => job.id !== jobId));
        } catch (error: any) {
            console.error("Erreur lors de l'approbation:", error);
            setError(error.response?.data?.message || "Erreur lors de l'approbation");
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async () => {
        if (!rejectJobId) return;

        if (!rejectionReason.trim()) {
            setError("Veuillez indiquer une raison du refus");
            return;
        }

        setProcessingId(rejectJobId);
        setError(null);
        try {
            // Appel API pour refuser l'offre
            await jobsAPI.rejectJob(rejectJobId, rejectionReason);

            // Mise à jour locale
            setPendingJobs(prev => prev.filter(job => job.id !== rejectJobId));
            setShowRejectModal(false);
            setRejectionReason('');
            setRejectJobId(null);
        } catch (error: any) {
            console.error("Erreur lors du refus:", error);
            setError(error.response?.data?.message || "Erreur lors du refus");
        } finally {
            setProcessingId(null);
        }
    };

    const openRejectModal = (jobId: number) => {
        setRejectJobId(jobId);
        setRejectionReason('');
        setShowRejectModal(true);
    };

    const viewDetails = (job: PendingJob) => {
        setSelectedJob(job);
        setShowDetailsModal(true);
    };

    const filteredJobs = pendingJobs.filter(job => {
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            return job.title.toLowerCase().includes(term) ||
                job.company_name.toLowerCase().includes(term) ||
                job.recruiter_name.toLowerCase().includes(term);
        }
        return true;
    });

    const stats = {
        total: pendingJobs.length,
        urgent: pendingJobs.filter(j => j.is_urgent).length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des éléments en attente...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 md:p-12 max-w-7xl mx-auto w-full space-y-12">

            {/* HEADER ADMIN */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                        <Sparkles size={12} /> Modération
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter italic text-slate-900 uppercase leading-none">
                        Centre de <span className="text-red-600">Validation</span>
                    </h1>
                    <p className="text-gray-500 text-sm mt-2">
                        Gérez les offres d'emploi en attente de validation
                    </p>
                </div>

                <div className="flex gap-4">
                    <div className="bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                            <AlertCircle size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">En attente</p>
                            <p className="text-xl font-black text-slate-900 leading-none">{stats.total}</p>
                        </div>
                    </div>
                    {stats.urgent > 0 && (
                        <div className="bg-orange-50 px-6 py-4 rounded-2xl border border-orange-100 shadow-sm flex items-center gap-4">
                            <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="text-[9px] font-black uppercase text-orange-500 tracking-wider">Urgentes</p>
                                <p className="text-xl font-black text-orange-600 leading-none">{stats.urgent}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Message d'erreur */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600 text-sm">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* TABLEAU DE MODÉRATION */}
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden">

                {/* BARRE D'OUTILS */}
                <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition ${filter === 'all'
                                ? 'bg-slate-900 text-white'
                                : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
                                }`}
                        >
                            Tout voir ({stats.total})
                        </button>
                        <button
                            onClick={() => setFilter('offre')}
                            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition ${filter === 'offre'
                                ? 'bg-slate-900 text-white'
                                : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
                                }`}
                        >
                            Offres ({stats.total})
                        </button>
                    </div>
                    <div className="relative w-full md:w-80 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-red-600 transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Rechercher par titre ou entreprise..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-xs font-bold focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                        />
                    </div>
                </div>

                {/* LISTE DES ACTIONS */}
                {filteredJobs.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check size={32} className="text-green-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune offre en attente</h3>
                        <p className="text-gray-500 text-sm">Toutes les offres ont été traitées</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Type</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Offre</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Entreprise</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Localisation</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredJobs.map((job) => (
                                    <tr key={job.id} className="group hover:bg-slate-50/80 transition-all">
                                        <td className="px-6 py-6">
                                            <span className="px-3 py-1 rounded-lg text-[9px] font-black tracking-tighter bg-blue-100 text-blue-700">
                                                OFFRE
                                            </span>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-900 uppercase italic text-base leading-tight flex items-center gap-2">
                                                    {job.title}
                                                    {job.is_urgent && (
                                                        <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-[8px] font-bold">
                                                            Urgent
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                                                    {formatDate(job.created_at)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700 text-sm">{job.company_name}</span>
                                                <span className="text-[9px] text-slate-400">{job.recruiter_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 font-bold text-slate-600 text-sm">
                                            {job.location}
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => viewDetails(job)}
                                                    className="p-2.5 bg-white border border-slate-100 text-slate-400 rounded-xl hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
                                                    title="Voir les détails"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <button
                                                    onClick={() => openRejectModal(job.id)}
                                                    disabled={processingId === job.id}
                                                    className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                                    title="Rejeter"
                                                >
                                                    {processingId === job.id ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                                                </button>
                                                <button
                                                    onClick={() => handleApprove(job.id)}
                                                    disabled={processingId === job.id}
                                                    className="p-2.5 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                                    title="Approuver"
                                                >
                                                    {processingId === job.id ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* FOOTER TABLEAU */}
                <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">
                        Session Admin Active • {pendingJobs.length} élément(s) en attente
                    </p>
                    <button
                        onClick={fetchPendingJobs}
                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:text-red-400 transition-colors"
                    >
                        Rafraîchir <ArrowUpRight size={14} />
                    </button>
                </div>
            </div>

            {/* Modal Détails */}
            {showDetailsModal && selectedJob && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">Détails de l'offre</h2>
                            <button onClick={() => setShowDetailsModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                                ✕
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">Titre du poste</p>
                                <p className="text-lg font-bold text-gray-900">{selectedJob.title}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">Entreprise</p>
                                <p className="text-gray-800">{selectedJob.company_name}</p>
                                <p className="text-sm text-gray-500">Recruteur: {selectedJob.recruiter_name}</p>
                                <p className="text-sm text-gray-500">Email: {selectedJob.recruiter_email}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">Localisation</p>
                                <p className="text-gray-800">{selectedJob.location}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">Type de contrat</p>
                                <p className="text-gray-800">{selectedJob.contract_type}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">Description</p>
                                <p className="text-gray-700 text-sm whitespace-pre-line">{selectedJob.description}</p>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    onClick={() => {
                                        setShowDetailsModal(false);
                                        openRejectModal(selectedJob.id);
                                    }}
                                    className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition"
                                >
                                    Refuser
                                </button>
                                <button
                                    onClick={() => {
                                        handleApprove(selectedJob.id);
                                        setShowDetailsModal(false);
                                    }}
                                    className="flex-1 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition"
                                >
                                    Approuver
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Rejet */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <X size={28} className="text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Refuser l'offre</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Veuillez indiquer la raison du refus
                            </p>
                        </div>
                        <textarea
                            rows={4}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500"
                            placeholder="Raison du refus..."
                        />
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectionReason('');
                                    setRejectJobId(null);
                                }}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={processingId !== null}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {processingId ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                                Confirmer le refus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}