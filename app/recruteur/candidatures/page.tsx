"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Users, Eye, Download, Mail, Phone, MapPin,
    Calendar, CheckCircle, XCircle, Clock, Filter,
    Search, Loader2, AlertCircle, ChevronDown,
    Briefcase, Star, MessageCircle, FileText, Award
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

interface Application {
    id: number;
    job_id: number;
    job_title: string;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone: string;
    candidate_location: string;
    cv_url: string | null;
    cover_letter: string | null;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    applied_at: string;
    experience_level?: string;
    skills?: string[];
}

export default function CandidaturesPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [applications, setApplications] = useState<Application[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [jobFilter, setJobFilter] = useState<string>('all');
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

    useEffect(() => {
        if (!isAuthenticated()) {
            return;
        }
        const user = getUser();
        if (user?.role !== 'recruiter') {
            return;
        }
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Récupérer les offres du recruteur
            const jobsResponse = await jobsAPI.getMyJobs();
            const jobsData = jobsResponse.data || [];
            setJobs(jobsData);

            // Récupérer les candidatures depuis l'API
            const applicationsResponse = await api.get('/recruiter/applications');
            const applicationsData = applicationsResponse.data || [];
            setApplications(applicationsData);
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Impossible de charger les candidatures");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (applicationId: number, newStatus: Application['status']) => {
        setUpdatingStatus(applicationId);
        setError(null);
        try {
            const response = await api.put(`/recruiter/applications/${applicationId}`, { status: newStatus });

            // Mettre à jour localement
            setApplications(prev =>
                prev.map(app =>
                    app.id === applicationId ? { ...app, status: newStatus } : app
                )
            );
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Erreur lors de la mise à jour du statut");
        } finally {
            setUpdatingStatus(null);
        }
    };

    const getStatusBadge = (status: Application['status']) => {
        const config = {
            pending: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'En attente' },
            reviewed: { color: 'bg-blue-100 text-blue-700', icon: Eye, label: 'Consultée' },
            accepted: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Acceptée' },
            rejected: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Refusée' }
        };
        const { color, icon: Icon, label } = config[status];
        return { color, Icon, label };
    };

    const filteredApplications = applications.filter(app => {
        if (statusFilter !== 'all' && app.status !== statusFilter) return false;
        if (jobFilter !== 'all' && app.job_id !== parseInt(jobFilter)) return false;
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            return app.candidate_name.toLowerCase().includes(search) ||
                app.job_title.toLowerCase().includes(search) ||
                app.candidate_email.toLowerCase().includes(search);
        }
        return true;
    });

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
                    <p className="text-gray-500">Chargement des candidatures...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Users size={28} className="text-blue-600" />
                    Candidatures
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Gérez les candidatures reçues pour vos offres d'emploi
                </p>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                    <p className="text-xs text-gray-500">Total candidatures</p>
                </div>
                <div className="bg-yellow-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
                    <p className="text-xs text-yellow-600">En attente</p>
                </div>
                <div className="bg-blue-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-700">{stats.reviewed}</p>
                    <p className="text-xs text-blue-600">Consultées</p>
                </div>
                <div className="bg-green-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-green-700">{stats.accepted}</p>
                    <p className="text-xs text-green-600">Acceptées</p>
                </div>
                <div className="bg-red-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-red-700">{stats.rejected}</p>
                    <p className="text-xs text-red-600">Refusées</p>
                </div>
            </div>

            {/* Message d'erreur */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">✕</button>
                </div>
            )}

            {/* Filtres */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom, offre ou email..."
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
                    <select
                        value={jobFilter}
                        onChange={(e) => setJobFilter(e.target.value)}
                        className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Toutes les offres</option>
                        {jobs.map(job => (
                            <option key={job.id} value={job.id.toString()}>{job.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Liste des candidatures */}
            {filteredApplications.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users size={32} className="text-gray-300" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune candidature</h3>
                    <p className="text-gray-500 text-sm">
                        {applications.length === 0
                            ? "Vous n'avez pas encore reçu de candidatures."
                            : "Aucune candidature ne correspond à vos filtres."}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredApplications.map((app) => {
                        const { color, Icon: StatusIcon, label } = getStatusBadge(app.status);
                        return (
                            <div key={app.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    {/* Info candidat */}
                                    <div className="flex-1">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold text-lg">
                                                {app.candidate_name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{app.candidate_name}</h3>
                                                <p className="text-sm text-blue-600">{app.job_title}</p>
                                                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <Mail size={12} /> {app.candidate_email}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Phone size={12} /> {app.candidate_phone}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={12} /> {app.candidate_location}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={12} /> {formatDate(app.applied_at)}
                                                    </span>
                                                </div>
                                                {app.skills && app.skills.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {app.skills.map((skill, idx) => (
                                                            <span key={idx} className="px-2 py-0.5 bg-gray-100 rounded-full text-[9px] text-gray-600">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Statut et actions */}
                                    <div className="flex flex-col items-end gap-3">
                                        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${color}`}>
                                            <StatusIcon size={12} /> {label}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedApplication(app);
                                                    setIsModalOpen(true);
                                                }}
                                                className="p-2 bg-gray-100 rounded-xl text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition"
                                                title="Voir le détail"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            {app.cv_url && (
                                                <a href={app.cv_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-100 rounded-xl text-gray-600 hover:bg-green-50 hover:text-green-600 transition">
                                                    <Download size={16} />
                                                </a>
                                            )}
                                            <button className="p-2 bg-gray-100 rounded-xl text-gray-600 hover:bg-purple-50 hover:text-purple-600 transition">
                                                <MessageCircle size={16} />
                                            </button>
                                        </div>
                                        {app.status === 'pending' && (
                                            <div className="flex gap-2 mt-2">
                                                <button
                                                    onClick={() => handleStatusChange(app.id, 'accepted')}
                                                    disabled={updatingStatus === app.id}
                                                    className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-medium hover:bg-green-100 transition disabled:opacity-50"
                                                >
                                                    {updatingStatus === app.id ? <Loader2 size={12} className="animate-spin" /> : 'Accepter'}
                                                </button>
                                                <button
                                                    onClick={() => handleStatusChange(app.id, 'rejected')}
                                                    disabled={updatingStatus === app.id}
                                                    className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition disabled:opacity-50"
                                                >
                                                    {updatingStatus === app.id ? <Loader2 size={12} className="animate-spin" /> : 'Refuser'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal détail candidature */}
            {isModalOpen && selectedApplication && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">Détail de la candidature</h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                                ✕
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase">Candidat</h3>
                                <p className="text-lg font-bold text-gray-900">{selectedApplication.candidate_name}</p>
                                <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-600">
                                    <span>{selectedApplication.candidate_email}</span>
                                    <span>{selectedApplication.candidate_phone}</span>
                                    <span>{selectedApplication.candidate_location}</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase">Poste</h3>
                                <p className="text-gray-800">{selectedApplication.job_title}</p>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase">Date de candidature</h3>
                                <p className="text-gray-800">{formatDate(selectedApplication.applied_at)}</p>
                            </div>
                            {selectedApplication.cover_letter && (
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase">Lettre de motivation</h3>
                                    <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-xl mt-1">{selectedApplication.cover_letter}</p>
                                </div>
                            )}
                            {selectedApplication.cv_url && (
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase">CV</h3>
                                    <a href={selectedApplication.cv_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:underline text-sm">
                                        <FileText size={14} /> Télécharger le CV
                                    </a>
                                </div>
                            )}
                        </div>
                        <div className="sticky bottom-0 bg-gray-50 p-4 border-t border-gray-100 flex gap-3">
                            {selectedApplication.status === 'pending' && (
                                <>
                                    <button
                                        onClick={() => {
                                            handleStatusChange(selectedApplication.id, 'accepted');
                                            setIsModalOpen(false);
                                        }}
                                        disabled={updatingStatus === selectedApplication.id}
                                        className="flex-1 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {updatingStatus === selectedApplication.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                                        Accepter
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleStatusChange(selectedApplication.id, 'rejected');
                                            setIsModalOpen(false);
                                        }}
                                        disabled={updatingStatus === selectedApplication.id}
                                        className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {updatingStatus === selectedApplication.id ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
                                        Refuser
                                    </button>
                                </>
                            )}
                            <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}