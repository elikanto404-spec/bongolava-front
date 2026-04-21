"use client";

import React, { useState, useEffect } from 'react';
import {
    BarChart3, TrendingUp, Eye, Users, Briefcase,
    Calendar, Download, Filter, ChevronDown,
    Award, Target, Clock, Share2, Heart, Zap
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate } from '@/utils/format';

interface JobStats {
    id: number;
    title: string;
    views: number;
    applications: number;
    conversionRate: number;
    status: string;
    created_at: string;
}

interface PeriodStats {
    label: string;
    views: number;
    applications: number;
}

export default function StatistiquesPage() {
    const [loading, setLoading] = useState(true);
    const [jobs, setJobs] = useState<any[]>([]);
    const [stats, setStats] = useState<JobStats[]>([]);
    const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
    const [periodData, setPeriodData] = useState<PeriodStats[]>([]);
    const [totalViews, setTotalViews] = useState(0);
    const [totalApplications, setTotalApplications] = useState(0);
    const [avgConversionRate, setAvgConversionRate] = useState(0);
    const [bestJob, setBestJob] = useState<JobStats | null>(null);

    useEffect(() => {
        if (!isAuthenticated()) return;
        const user = getUser();
        if (user?.role !== 'recruiter') return;
        fetchData();
    }, []);

    useEffect(() => {
        if (jobs.length > 0) {
            calculateStats();
            generatePeriodData();
        }
    }, [jobs, period]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await jobsAPI.getMyJobs();
            const jobsData = response.data || [];
            setJobs(jobsData);
        } catch (err) {
            console.error("Erreur:", err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = () => {
        // Données mockées (à remplacer par API réelle)
        const mockStats: JobStats[] = jobs.map((job, index) => {
            const views = Math.floor(Math.random() * 500) + 50;
            const applications = Math.floor(Math.random() * views * 0.15);
            const conversionRate = views > 0 ? (applications / views) * 100 : 0;
            return {
                id: job.id,
                title: job.title,
                views: views,
                applications: applications,
                conversionRate: parseFloat(conversionRate.toFixed(1)),
                status: job.status,
                created_at: job.created_at
            };
        });

        setStats(mockStats);

        const totalV = mockStats.reduce((sum, s) => sum + s.views, 0);
        const totalA = mockStats.reduce((sum, s) => sum + s.applications, 0);

        setTotalViews(totalV);
        setTotalApplications(totalA);
        setAvgConversionRate(totalV > 0 ? parseFloat(((totalA / totalV) * 100).toFixed(1)) : 0);

        const best = [...mockStats].sort((a, b) => b.applications - a.applications)[0];
        setBestJob(best || null);
    };

    const generatePeriodData = () => {
        // Données mockées par période
        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const weeks = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];

        let labels: string[] = [];
        let viewsData: number[] = [];
        let appsData: number[] = [];

        if (period === 'week') {
            labels = weeks;
            viewsData = [45, 62, 78, 53];
            appsData = [5, 8, 12, 7];
        } else if (period === 'month') {
            labels = months.slice(0, 6);
            viewsData = [120, 145, 168, 190, 210, 245];
            appsData = [15, 18, 22, 28, 32, 38];
        } else {
            labels = ['2022', '2023', '2024', '2025'];
            viewsData = [450, 680, 890, 1250];
            appsData = [45, 78, 112, 168];
        }

        setPeriodData(labels.map((label, i) => ({
            label,
            views: viewsData[i],
            applications: appsData[i]
        })));
    };

    const getMaxValue = () => {
        const allValues = [...periodData.map(d => d.views), ...periodData.map(d => d.applications)];
        return Math.max(...allValues, 100);
    };

    const maxValue = getMaxValue();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement des statistiques...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <BarChart3 size={28} className="text-blue-600" />
                            Statistiques
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">
                            Analysez les performances de vos offres d'emploi
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {(['week', 'month', 'year'] as const).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${period === p
                                        ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                {p === 'week' ? 'Cette semaine' : p === 'month' ? 'Ce mois' : 'Cette année'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Cartes KPI */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Eye size={20} className="text-blue-600" />
                        <span className="text-2xl font-bold text-gray-900">{totalViews}</span>
                    </div>
                    <p className="text-xs text-gray-500">Vues totales</p>
                    <div className="mt-2 text-[10px] text-green-600">+12% vs mois dernier</div>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Users size={20} className="text-green-600" />
                        <span className="text-2xl font-bold text-gray-900">{totalApplications}</span>
                    </div>
                    <p className="text-xs text-gray-500">Candidatures</p>
                    <div className="mt-2 text-[10px] text-green-600">+8% vs mois dernier</div>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Target size={20} className="text-purple-600" />
                        <span className="text-2xl font-bold text-gray-900">{avgConversionRate}%</span>
                    </div>
                    <p className="text-xs text-gray-500">Taux de conversion</p>
                    <div className="mt-2 text-[10px] text-green-600">+2.5% vs mois dernier</div>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                        <Briefcase size={20} className="text-orange-600" />
                        <span className="text-2xl font-bold text-gray-900">{jobs.length}</span>
                    </div>
                    <p className="text-xs text-gray-500">Offres actives</p>
                    <div className="mt-2 text-[10px] text-gray-400">{stats.filter(s => s.status === 'active').length} publiées</div>
                </div>
            </div>

            {/* Graphique */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-900">Évolution des performances</h2>
                    <div className="flex gap-4 text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                            <span className="text-gray-500">Vues</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="text-gray-500">Candidatures</span>
                        </div>
                    </div>
                </div>

                <div className="relative h-64">
                    <div className="absolute inset-0 flex items-end justify-between gap-4">
                        {periodData.map((data, index) => {
                            const viewsHeight = (data.views / maxValue) * 200;
                            const appsHeight = (data.applications / maxValue) * 200;
                            return (
                                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="relative w-full flex justify-center gap-1 h-52">
                                        <div
                                            className="w-8 bg-blue-600 rounded-t-lg transition-all duration-500 hover:bg-blue-700 cursor-pointer"
                                            style={{ height: `${viewsHeight}px` }}
                                        >
                                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition">
                                                {data.views}
                                            </div>
                                        </div>
                                        <div
                                            className="w-8 bg-green-500 rounded-t-lg transition-all duration-500 hover:bg-green-600 cursor-pointer"
                                            style={{ height: `${appsHeight}px` }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-gray-500">{data.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Top offre */}
            {bestJob && (
                <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
                    <div className="flex items-center gap-2 mb-3">
                        <Award size={20} className="text-yellow-600" />
                        <h2 className="text-lg font-bold text-gray-900">Offre la plus performante</h2>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{bestJob.title}</h3>
                            <div className="flex gap-4 mt-2 text-sm">
                                <span className="flex items-center gap-1 text-gray-600"><Eye size={14} /> {bestJob.views} vues</span>
                                <span className="flex items-center gap-1 text-gray-600"><Users size={14} /> {bestJob.applications} candidatures</span>
                                <span className="flex items-center gap-1 text-green-600"><Target size={14} /> {bestJob.conversionRate}% conversion</span>
                            </div>
                        </div>
                        <div className="px-4 py-2 bg-white rounded-xl text-center">
                            <p className="text-2xl font-bold text-blue-600">{bestJob.conversionRate}%</p>
                            <p className="text-[9px] text-gray-500">Taux de conversion</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Détail par offre */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Détail par offre</h2>
                    <p className="text-xs text-gray-500">Performances individuelles de vos annonces</p>
                </div>

                {stats.length === 0 ? (
                    <div className="p-12 text-center">
                        <Briefcase size={40} className="text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">Aucune offre pour le moment</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Offre</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Statut</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Vues</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Candidatures</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Conversion</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Publiée le</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {stats.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-gray-900">{job.title}</p>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[9px] font-bold ${job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {job.status === 'active' ? 'Active' : 'Expirée'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-gray-700">{job.views}</td>
                                        <td className="px-6 py-4 text-center font-bold text-gray-700">{job.applications}</td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-20">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-blue-600 to-green-500 rounded-full"
                                                        style={{ width: `${job.conversionRate}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-medium text-gray-600">{job.conversionRate}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center text-sm text-gray-500">
                                            {formatDate(job.created_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Conseils */}
            <div className="mt-8 p-5 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                    <Zap size={18} className="text-yellow-600" />
                    <h3 className="text-sm font-bold text-gray-900">Conseils pour améliorer vos performances</h3>
                </div>
                <div className="grid md:grid-cols-3 gap-4 text-xs text-gray-600">
                    <div className="flex items-start gap-2">
                        <CheckCircle size={14} className="text-green-600 mt-0.5" />
                        <span>Ajoutez une fourchette de salaire pour +40% de candidatures</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle size={14} className="text-green-600 mt-0.5" />
                        <span>Utilisez des mots-clés pertinents dans le titre</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle size={14} className="text-green-600 mt-0.5" />
                        <span>Partagez vos offres sur les réseaux sociaux</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Icône CheckCircle
function CheckCircle(props: any) {
    return (
        <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    );
}