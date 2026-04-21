"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    LayoutDashboard, Briefcase, Users, Calendar,
    TrendingUp, Eye, CheckCircle2, XCircle, Clock,
    FileText, Bell, AlertCircle, Loader2, Sparkles,
    Award, BarChart3, UserPlus, Building2, MessageCircle
} from 'lucide-react';
import { jobsAPI, eventsAPI, contactAPI } from '@/lib/api';

interface DashboardStats {
    totalJobs: number;
    pendingJobs: number;
    activeJobs: number;
    expiredJobs: number;
    totalUsers: number;
    totalCandidates: number;
    totalRecruiters: number;
    totalEvents: number;
    totalMessages: number;
    unreadMessages: number;
    totalViews: number;
}

interface RecentJob {
    id: number;
    title: string;
    company: string;
    status: string;
    created_at: string;
}

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats>({
        totalJobs: 0,
        pendingJobs: 0,
        activeJobs: 0,
        expiredJobs: 0,
        totalUsers: 0,
        totalCandidates: 0,
        totalRecruiters: 0,
        totalEvents: 0,
        totalMessages: 0,
        unreadMessages: 0,
        totalViews: 0
    });
    const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
    const [recentMessages, setRecentMessages] = useState<any[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Récupérer les offres
            const jobsRes = await jobsAPI.getAll();
            const jobs = jobsRes.data || [];

            // Calculer les stats des offres
            const pendingJobs = jobs.filter((j: any) => j.status === 'pending').length;
            const activeJobs = jobs.filter((j: any) => j.status === 'active').length;
            const expiredJobs = jobs.filter((j: any) => j.status === 'expired').length;

            // Récupérer les événements
            const eventsRes = await eventsAPI.getAll();
            const events = eventsRes.data || [];

            // Récupérer les messages
            try {
                const messagesRes = await contactAPI.getAll();
                const messages = messagesRes.data || [];
                setRecentMessages(messages.slice(0, 5));
            } catch (e) {
                console.log("API messages non disponible");
            }

            setStats({
                totalJobs: jobs.length,
                pendingJobs,
                activeJobs,
                expiredJobs,
                totalUsers: 0, // TODO: API utilisateurs
                totalCandidates: 0,
                totalRecruiters: 0,
                totalEvents: events.length,
                totalMessages: 0,
                unreadMessages: 0,
                totalViews: jobs.reduce((acc: number, j: any) => acc + (j.views_count || 0), 0)
            });

            setRecentJobs(jobs.slice(0, 5));
        } catch (error) {
            console.error("Erreur chargement dashboard:", error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { title: 'Total offres', value: stats.totalJobs, icon: Briefcase, color: 'bg-blue-500' },
        { title: 'En attente', value: stats.pendingJobs, icon: Clock, color: 'bg-yellow-500' },
        { title: 'Actives', value: stats.activeJobs, icon: CheckCircle2, color: 'bg-green-500' },
        { title: 'Expirées', value: stats.expiredJobs, icon: XCircle, color: 'bg-gray-500' },
        { title: 'Utilisateurs', value: stats.totalUsers || 0, icon: Users, color: 'bg-purple-500' },
        { title: 'Événements', value: stats.totalEvents, icon: Calendar, color: 'bg-orange-500' },
        { title: 'Messages', value: stats.totalMessages || 0, icon: MessageCircle, color: 'bg-indigo-500' },
        { title: 'Vues totales', value: stats.totalViews, icon: Eye, color: 'bg-teal-500' },
    ];

    const getStatusBadge = (status: string) => {
        const badges: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-700',
            active: 'bg-green-100 text-green-700',
            expired: 'bg-gray-100 text-gray-500',
            rejected: 'bg-red-100 text-red-700'
        };
        return badges[status] || 'bg-gray-100 text-gray-500';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du tableau de bord...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                    <Sparkles size={12} /> Administration
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <LayoutDashboard size={28} className="text-blue-600" />
                    Tableau de bord
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Vue d'ensemble de la plateforme Bongolava Jobs
                </p>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <div className={`w-8 h-8 ${stat.color} rounded-xl flex items-center justify-center`}>
                                    <Icon size={16} className="text-white" />
                                </div>
                                <span className="text-xl font-bold text-gray-900">{stat.value}</span>
                            </div>
                            <p className="text-[10px] text-gray-500">{stat.title}</p>
                        </div>
                    );
                })}
            </div>

            {/* Actions rapides */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Link href="/admin/offres">
                    <button className="w-full p-4 bg-white rounded-2xl shadow-sm border border-gray-100 text-left hover:shadow-md transition group">
                        <FileText size={20} className="text-blue-600 mb-2" />
                        <p className="font-bold text-gray-900">Modérer les offres</p>
                        <p className="text-[10px] text-gray-500">{stats.pendingJobs} en attente</p>
                    </button>
                </Link>
                <Link href="/admin/evenements">
                    <button className="w-full p-4 bg-white rounded-2xl shadow-sm border border-gray-100 text-left hover:shadow-md transition group">
                        <Calendar size={20} className="text-green-600 mb-2" />
                        <p className="font-bold text-gray-900">Gérer événements</p>
                        <p className="text-[10px] text-gray-500">{stats.totalEvents} événements</p>
                    </button>
                </Link>
                <Link href="/admin/messages">
                    <button className="w-full p-4 bg-white rounded-2xl shadow-sm border border-gray-100 text-left hover:shadow-md transition group">
                        <MessageCircle size={20} className="text-purple-600 mb-2" />
                        <p className="font-bold text-gray-900">Messages</p>
                        <p className="text-[10px] text-gray-500">{stats.unreadMessages} non lus</p>
                    </button>
                </Link>
                <Link href="/admin/utilisateurs">
                    <button className="w-full p-4 bg-white rounded-2xl shadow-sm border border-gray-100 text-left hover:shadow-md transition group">
                        <Users size={20} className="text-orange-600 mb-2" />
                        <p className="font-bold text-gray-900">Utilisateurs</p>
                        <p className="text-[10px] text-gray-500">{stats.totalUsers} inscrits</p>
                    </button>
                </Link>
            </div>

            {/* Offres récentes */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Offres récentes</h2>
                    <p className="text-xs text-gray-500">Les dernières offres publiées sur la plateforme</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Titre</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Entreprise</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Statut</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {recentJobs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        Aucune offre disponible
                                    </td>
                                </tr>
                            ) : (
                                recentJobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 font-medium text-gray-900">{job.title}</td>
                                        <td className="px-6 py-4 text-gray-600">{job.company}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[9px] font-bold ${getStatusBadge(job.status)}`}>
                                                {job.status === 'pending' ? 'En attente' : job.status === 'active' ? 'Active' : 'Expirée'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-gray-500 text-sm">
                                            {new Date(job.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <Link href={`/admin/offres/${job.id}`}>
                                                <button className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition">
                                                    Voir
                                                </button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Messages récents */}
            {recentMessages.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900">Derniers messages</h2>
                        <p className="text-xs text-gray-500">Messages de contact récents</p>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentMessages.map((msg: any) => (
                            <div key={msg.id} className="p-4 hover:bg-gray-50 transition">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-medium text-gray-900">{msg.name}</p>
                                        <p className="text-xs text-gray-500">{msg.email}</p>
                                        <p className="text-sm text-gray-600 mt-1 line-clamp-1">{msg.message}</p>
                                    </div>
                                    <Link href={`/admin/messages/${msg.id}`}>
                                        <button className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium">
                                            Lire
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Conseils */}
            <div className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                    <Award size={18} className="text-yellow-600" />
                    <h3 className="text-sm font-bold text-gray-900">Bonnes pratiques d'administration</h3>
                </div>
                <div className="grid md:grid-cols-3 gap-4 text-xs text-gray-600">
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                        <span>Validez les offres sous 24h pour maintenir la qualité</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                        <span>Répondez aux messages utilisateurs rapidement</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-green-600 mt-0.5" />
                        <span>Surveillez les offres expirées pour les supprimer</span>
                    </div>
                </div>
            </div>
        </div>
    );
}