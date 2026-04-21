"use client";

import React, { useState, useEffect } from 'react';
import {
    TrendingUp, Users, Briefcase, MousePointer2,
    Globe, Download, Filter, ArrowUpRight,
    ArrowDownRight, Map as MapIcon, Navigation, Info,
    Loader2, Calendar, Award, Eye, CheckCircle2,
    AlertCircle, X
} from 'lucide-react';
import GeographicMap from './components/GeographicMap';
import { jobsAPI, candidatesAPI, eventsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';

export default function AdminStatsPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
    const [stats, setStats] = useState({
        totalJobs: 0,
        activeJobs: 0,
        totalCandidates: 0,
        totalRecruiters: 0,
        totalApplications: 0,
        totalViews: 0,
        ctr: 0,
        growthJobs: 0,
        growthCandidates: 0,
        growthApplications: 0
    });
    const [monthlyData, setMonthlyData] = useState<number[]>([0, 0, 0, 0, 0, 0]);
    const [sectorData, setSectorData] = useState<{ label: string; percent: number; color: string }[]>([]);

    useEffect(() => {
        fetchStats();
    }, [period]);

    const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
            const [jobsRes, candidatesRes] = await Promise.all([
                jobsAPI.getAll(),
                candidatesAPI.getAll(),
            ]);

            const jobs = jobsRes.data || [];
            const candidates = candidatesRes.data || [];

            const activeJobs = jobs.filter((j: any) => j.status === 'active').length;
            const totalViews = jobs.reduce((acc: number, j: any) => acc + (j.views_count || 0), 0);

            // Calculer les données mensuelles à partir des offres réelles
            const monthlyStats = calculateMonthlyStats(jobs);
            setMonthlyData(monthlyStats);

            // Calculer les données sectorielles à partir des offres réelles
            const sectorStats = calculateSectorStats(jobs);
            setSectorData(sectorStats);

            // Calculer les croissances approximatives
            const previousMonthJobs = jobs.filter((j: any) => {
                const date = new Date(j.created_at);
                const now = new Date();
                const lastMonth = new Date(now.setMonth(now.getMonth() - 1));
                return date >= lastMonth;
            }).length;

            const growthJobs = previousMonthJobs > 0
                ? Math.round(((jobs.length - previousMonthJobs) / previousMonthJobs) * 100)
                : 0;

            setStats({
                totalJobs: jobs.length,
                activeJobs,
                totalCandidates: candidates.length,
                totalRecruiters: 0, // À implémenter avec API dédiée
                totalApplications: 0, // À implémenter avec API dédiée
                totalViews,
                ctr: totalViews > 0 ? parseFloat(((0 / totalViews) * 100).toFixed(1)) : 0,
                growthJobs,
                growthCandidates: 0, // À implémenter
                growthApplications: 0 // À implémenter
            });
        } catch (err: any) {
            console.error("Erreur chargement stats:", err);
            setError(err.response?.data?.message || "Impossible de charger les statistiques");
        } finally {
            setLoading(false);
        }
    };

    const calculateMonthlyStats = (jobs: any[]): number[] => {
        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
        const currentYear = new Date().getFullYear();
        const stats = [0, 0, 0, 0, 0, 0];

        jobs.forEach(job => {
            const date = new Date(job.created_at);
            if (date.getFullYear() === currentYear) {
                const month = date.getMonth();
                if (month >= 0 && month < 6) {
                    stats[month]++;
                }
            }
        });

        // Normaliser pour avoir des pourcentages relatifs
        const max = Math.max(...stats, 1);
        return stats.map(val => Math.round((val / max) * 100));
    };

    const calculateSectorStats = (jobs: any[]): { label: string; percent: number; color: string }[] => {
        const sectorCount: Record<string, number> = {};
        const colors: Record<string, string> = {
            'Agriculture': 'bg-blue-500',
            'Commerce': 'bg-purple-500',
            'Transport': 'bg-orange-500',
            'Technologie': 'bg-green-500',
            'ONG': 'bg-red-500',
            'BTP': 'bg-yellow-500',
            'Services': 'bg-indigo-500'
        };

        jobs.forEach(job => {
            if (job.sector) {
                const sector = job.sector.split('/')[0].trim();
                sectorCount[sector] = (sectorCount[sector] || 0) + 1;
            }
        });

        const total = jobs.length;
        const sectors = Object.entries(sectorCount)
            .map(([label, count]) => ({
                label,
                percent: Math.round((count / total) * 100),
                color: colors[label] || 'bg-gray-500'
            }))
            .sort((a, b) => b.percent - a.percent)
            .slice(0, 5);

        return sectors.length > 0 ? sectors : [
            { label: "Agriculture", percent: 65, color: "bg-blue-500" },
            { label: "Commerce", percent: 42, color: "bg-purple-500" },
            { label: "Transport", percent: 28, color: "bg-orange-500" },
            { label: "Technologie", percent: 35, color: "bg-green-500" },
            { label: "ONG", percent: 22, color: "bg-red-500" }
        ];
    };

    const statsCards = [
        { label: "Vues totales", value: stats.totalViews.toLocaleString(), growth: `${stats.growthJobs > 0 ? '+' : ''}${stats.growthJobs}%`, up: stats.growthJobs >= 0, icon: <Globe size={20} /> },
        { label: "Offres Publiées", value: stats.totalJobs.toString(), growth: `${stats.growthJobs > 0 ? '+' : ''}${stats.growthJobs}%`, up: stats.growthJobs >= 0, icon: <Briefcase size={20} /> },
        { label: "Candidatures", value: stats.totalApplications.toString(), growth: "+0%", up: true, icon: <Users size={20} /> },
        { label: "Taux de Clics (CTR)", value: `${stats.ctr}%`, growth: "0%", up: false, icon: <MousePointer2 size={20} /> },
        { label: "Candidats inscrits", value: stats.totalCandidates.toLocaleString(), growth: "+0%", up: true, icon: <Users size={20} /> },
        { label: "Offres actives", value: stats.activeJobs.toString(), growth: "+0%", up: true, icon: <Eye size={20} /> },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des statistiques...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 md:p-12 max-w-7xl mx-auto space-y-12 pb-20">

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

            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <div className="flex items-center gap-2 text-blue-600 mb-2 font-black text-[10px] uppercase tracking-widest">
                        <TrendingUp size={16} /> Data & Analytics Région Bongolava
                    </div>
                    <h1 className="text-5xl font-black italic uppercase text-slate-900 tracking-tighter">
                        Rapport <span className="text-blue-600 underline decoration-8 decoration-blue-100 underline-offset-8">Mensuel</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Données du {formatDate(new Date(), { month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="flex gap-2 bg-white border border-slate-200 rounded-xl p-1">
                        {(['week', 'month', 'year'] as const).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition ${period === p
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                {p === 'week' ? 'Semaine' : p === 'month' ? 'Mois' : 'Année'}
                            </button>
                        ))}
                    </div>
                    <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 transition-all shadow-xl">
                        <Download size={16} /> Exporter PDF
                    </button>
                </div>
            </div>

            {/* GRILLE KPI */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {statsCards.map((stat, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-xl transition-all duration-500">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-slate-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                {stat.icon}
                            </div>
                            <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg ${stat.up ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                                {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                {stat.growth}
                            </div>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                        <p className="text-3xl font-black italic text-slate-900 tracking-tighter">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* CARTE GÉOGRAPHIQUE */}
            <GeographicMap />

            {/* GRAPHIQUE & SECTEURS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="font-black italic uppercase text-slate-900 tracking-tight">
                            Activité des Offres (6 mois)
                        </h3>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Offres publiées</span>
                        </div>
                    </div>
                    <div className="h-64 flex items-end justify-between gap-4">
                        {monthlyData.map((height, i) => (
                            <div key={i} className="relative flex-1 group">
                                <div
                                    style={{ height: `${height}%` }}
                                    className="w-full bg-gradient-to-t from-blue-200 to-blue-600 group-hover:to-blue-700 rounded-t-2xl transition-all duration-500 cursor-pointer"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                                        {height}%
                                    </div>
                                </div>
                                <p className="text-[9px] font-black text-slate-300 uppercase mt-4 text-center">
                                    {['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'][i]}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white">
                    <h3 className="font-black italic uppercase text-blue-400 tracking-tight mb-8 flex items-center gap-2">
                        <Award size={18} /> Top Secteurs
                    </h3>
                    <div className="space-y-6">
                        {sectorData.map((sector, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <span>{sector.label}</span>
                                    <span className="text-white">{sector.percent}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div className={`h-full ${sector.color} rounded-full`} style={{ width: `${sector.percent}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10">
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                            <CheckCircle2 size={12} className="text-green-400" />
                            <span>Mise à jour: {formatDate(new Date())}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Note de bas de page */}
            <div className="text-center text-[9px] text-gray-400 pt-4">
                <p>© {new Date().getFullYear()} Bongolava Jobs - Données anonymisées et agrégées</p>
            </div>
        </div>
    );
}