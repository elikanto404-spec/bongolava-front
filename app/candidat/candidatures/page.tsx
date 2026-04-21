"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Briefcase, MapPin, Calendar, Clock,
    CheckCircle2, XCircle, Eye, AlertCircle, Loader2,
    Search, Filter, ChevronRight, Star, Building2,
    TrendingUp, Award, Sparkles, ExternalLink, Heart,
    Bookmark, Zap, ShieldCheck, Users, BarChart3
} from 'lucide-react';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

interface Application {
    id: number;
    job_id: number;
    job_title: string;
    company_name: string;
    company_logo?: string;
    location: string;
    applied_at: string;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    status_updated_at?: string;
    rejection_reason?: string;
}

export default function CandidateApplicationsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [applications, setApplications] = useState<Application[]>([]);
    const [filteredApps, setFilteredApps] = useState<Application[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [selectedApp, setSelectedApp] = useState<Application | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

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
        fetchApplications();
    }, [router]);

    useEffect(() => {
        filterApplications();
    }, [applications, searchTerm, statusFilter]);

    const fetchApplications = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/candidate/applications');
            setApplications(response.data || []);
        } catch (err: any) {
            console.error("Erreur chargement candidatures:", err);
            setError(err.response?.data?.message || "Impossible de charger vos candidatures");
        } finally {
            setLoading(false);
        }
    };

    const filterApplications = () => {
        let filtered = [...applications];
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(app =>
                app.job_title.toLowerCase().includes(term) ||
                app.company_name.toLowerCase().includes(term) ||
                app.location.toLowerCase().includes(term)
            );
        }
        if (statusFilter !== 'all') {
            filtered = filtered.filter(app => app.status === statusFilter);
        }
        setFilteredApps(filtered);
    };

    const getStatusConfig = (status: Application['status']) => {
        const config = {
            pending: {
                label: 'En attente',
                color: 'bg-yellow-100 text-yellow-700',
                border: 'border-yellow-200',
                icon: Clock,
                description: 'Votre candidature est en cours de traitement',
                progress: 25
            },
            reviewed: {
                label: 'Consultée',
                color: 'bg-blue-100 text-blue-700',
                border: 'border-blue-200',
                icon: Eye,
                description: 'Le recruteur a consulté votre profil',
                progress: 50
            },
            accepted: {
                label: 'Acceptée',
                color: 'bg-green-100 text-green-700',
                border: 'border-green-200',
                icon: CheckCircle2,
                description: 'Félicitations ! Le recruteur souhaite vous rencontrer',
                progress: 100
            },
            rejected: {
                label: 'Refusée',
                color: 'bg-red-100 text-red-700',
                border: 'border-red-200',
                icon: XCircle,
                description: 'Votre candidature n\'a pas été retenue',
                progress: 0
            }
        };
        return config[status];
    };

    const stats = {
        total: applications.length,
        pending: applications.filter(a => a.status === 'pending').length,
        reviewed: applications.filter(a => a.status === 'reviewed').length,
        accepted: applications.filter(a => a.status === 'accepted').length,
        rejected: applications.filter(a => a.status === 'rejected').length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement de vos candidatures...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header avec badge */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl">
                        <FileText size={20} className="text-white" />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mes candidatures</h1>
                </div>
                <p className="text-gray-500 text-sm ml-11">Suivez l'évolution de vos candidatures</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">✕</button>
                </div>
            )}

            {/* Cartes statistiques premium */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {[
                    { label: 'Total', value: stats.total, color: 'gray', icon: Briefcase },
                    { label: 'En attente', value: stats.pending, color: 'yellow', icon: Clock },
                    { label: 'Consultées', value: stats.reviewed, color: 'blue', icon: Eye },
                    { label: 'Acceptées', value: stats.accepted, color: 'green', icon: CheckCircle2 },
                    { label: 'Refusées', value: stats.rejected, color: 'red', icon: XCircle }
                ].map((stat, idx) => (
                    <div key={idx} className={`bg-${stat.color}-50 rounded-2xl p-4 shadow-sm border border-${stat.color}-100 hover:shadow-md transition`}>
                        <div className="flex items-center justify-between">
                            <stat.icon size={20} className={`text-${stat.color}-600`} />
                            <span className="text-2xl font-bold text-gray-800">{stat.value}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Barre de recherche et filtre */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher par offre, entreprise ou localisation..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="pending">En attente</option>
                        <option value="reviewed">Consultées</option>
                        <option value="accepted">Acceptées</option>
                        <option value="rejected">Refusées</option>
                    </select>
                </div>
            </div>

            {/* Liste des candidatures */}
            <AnimatePresence mode="popLayout">
                {filteredApps.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center"
                    >
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune candidature</h3>
                        <p className="text-gray-500 text-sm">
                            {applications.length === 0
                                ? "Vous n'avez pas encore postulé à une offre."
                                : "Aucune candidature ne correspond à vos filtres."}
                        </p>
                        {applications.length === 0 && (
                            <Link href="/jobs">
                                <button className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition">
                                    Découvrir les offres
                                </button>
                            </Link>
                        )}
                    </motion.div>
                ) : (
                    <div className="space-y-4">
                        {filteredApps.map((app, idx) => {
                            const statusConfig = getStatusConfig(app.status);
                            const StatusIcon = statusConfig.icon;
                            return (
                                <motion.div
                                    key={app.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={`bg-white rounded-2xl shadow-sm border-l-4 ${statusConfig.border} border-gray-100 p-5 hover:shadow-md transition cursor-pointer`}
                                    onClick={() => {
                                        setSelectedApp(app);
                                        setShowDetailsModal(true);
                                    }}
                                >
                                    <div className="flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                                                    {app.company_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-gray-900">{app.job_title}</h3>
                                                    <p className="text-sm text-gray-500 flex items-center gap-2 flex-wrap">
                                                        <Building2 size={14} /> {app.company_name}
                                                        <span className="w-1 h-1 bg-gray-300 rounded-full hidden sm:inline" />
                                                        <MapPin size={14} /> {app.location}
                                                    </p>
                                                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                                                        <Calendar size={12} /> Postulée le {formatDate(app.applied_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${statusConfig.color}`}>
                                                <StatusIcon size={14} /> {statusConfig.label}
                                            </div>
                                            <ChevronRight size={18} className="text-gray-300" />
                                        </div>
                                    </div>
                                    {/* Barre de progression subtile */}
                                    <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500"
                                            style={{ width: `${statusConfig.progress}%` }}
                                        />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </AnimatePresence>

            {/* Modal de détails améliorée */}
            <AnimatePresence>
                {showDetailsModal && selectedApp && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
                        >
                            <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-gray-900">Détail de la candidature</h2>
                                <button
                                    onClick={() => setShowDetailsModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-xl transition"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {/* Offre */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Offre</p>
                                    <h3 className="text-lg font-bold text-gray-900">{selectedApp.job_title}</h3>
                                    <p className="text-gray-600 text-sm flex items-center gap-2 mt-1">
                                        <Building2 size={14} /> {selectedApp.company_name}
                                    </p>
                                    <p className="text-gray-500 text-sm flex items-center gap-2">
                                        <MapPin size={14} /> {selectedApp.location}
                                    </p>
                                </div>

                                {/* Statut avec badge */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Statut actuel</p>
                                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${getStatusConfig(selectedApp.status).color} mt-1`}>
                                        {getStatusConfig(selectedApp.status).icon({ size: 16 })}
                                        {getStatusConfig(selectedApp.status).label}
                                    </div>
                                    <p className="text-sm text-gray-600 mt-2">
                                        {getStatusConfig(selectedApp.status).description}
                                    </p>
                                </div>

                                {/* Date */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date de candidature</p>
                                    <p className="text-gray-800">{formatDate(selectedApp.applied_at)}</p>
                                </div>

                                {/* Raison du refus */}
                                {selectedApp.status === 'rejected' && selectedApp.rejection_reason && (
                                    <div className="bg-red-50 rounded-xl p-4">
                                        <p className="text-xs font-bold text-red-600 uppercase tracking-wider">Raison du refus</p>
                                        <p className="text-sm text-red-700 mt-1">{selectedApp.rejection_reason}</p>
                                    </div>
                                )}

                                {/* Conseil dynamique */}
                                <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles size={16} className="text-blue-600" />
                                        <p className="text-sm font-bold text-gray-800">Conseil</p>
                                    </div>
                                    <p className="text-xs text-gray-600">
                                        {selectedApp.status === 'pending' && "Restez patient, le recruteur étudie votre candidature. Vous recevrez une notification dès qu'il y aura du nouveau."}
                                        {selectedApp.status === 'reviewed' && "Bonne nouvelle ! Votre profil a été consulté. Le recruteur reviendra vers vous prochainement."}
                                        {selectedApp.status === 'accepted' && "Félicitations ! Préparez-vous pour l'entretien. Renseignez-vous sur l'entreprise et préparez vos questions."}
                                        {selectedApp.status === 'rejected' && "Ne vous découragez pas ! Continuez à postuler, l'opportunité parfaite vous attend."}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3 pt-4">
                                    <Link href={`/jobs/${selectedApp.job_id}`} className="flex-1">
                                        <button className="w-full py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2">
                                            <Eye size={16} /> Voir l'offre
                                        </button>
                                    </Link>
                                    {selectedApp.status === 'accepted' && (
                                        <button className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-medium hover:opacity-90 transition flex items-center justify-center gap-2">
                                            <ExternalLink size={16} /> Contacter
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}