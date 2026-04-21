"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import {
    Briefcase, Users, Eye, PlusCircle, Edit2, Trash2,
    AlertCircle, CheckCircle2, MapPin, Clock,
    Search, Phone, Globe, MoreHorizontal
} from 'lucide-react';
import { jobsAPI, recruitersAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { formatDate, formatSalary } from '@/utils/format';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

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

interface RecruiterProfile {
    id: number;
    organization: string;
    sector: string;
    logo_path: string | null;
    phone: string;
    address: string;
    website: string | null;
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

export default function RecruiterDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [jobs, setJobs] = useState<JobOffer[]>([]);
    const [profile, setProfile] = useState<RecruiterProfile | null>(null);
    const [imageError, setImageError] = useState(false);
    const [stats, setStats] = useState({ total: 0, pending: 0, active: 0, views: 0, applications: 0 });
    const [error, setError] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!isAuthenticated()) { router.push('/login'); return; }
        if (getUser()?.role !== 'recruiter') { router.push('/'); return; }
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [jobsRes, profileRes] = await Promise.allSettled([jobsAPI.getMyJobs(), recruitersAPI.getMyProfile()]);

            if (jobsRes.status === 'fulfilled') {
                const data = jobsRes.value.data || [];
                setJobs(data);
                setStats({
                    total: data.length,
                    pending: data.filter((j: JobOffer) => j.status === 'pending').length,
                    active: data.filter((j: JobOffer) => j.status === 'active').length,
                    views: data.reduce((acc: number, j: JobOffer) => acc + (j.views_count || 0), 0),
                    applications: data.reduce((acc: number, j: JobOffer) => acc + (j.applicants_count || 0), 0)
                });
            }
            if (profileRes.status === 'fulfilled') {
                setProfile(profileRes.value.data);
                setImageError(false);
            }
        } catch { setError("Erreur de chargement"); }
        finally { setLoading(false); }
    };

    const deleteJob = async (id: number) => {
        if (!confirm('Supprimer définitivement cette offre ?')) return;
        await jobsAPI.delete(id.toString());
        fetchData();
    };

    const getLogoUrl = () => {
        if (!profile?.logo_path) return null;
        return profile.logo_path.startsWith('http') ? profile.logo_path : `${API_BASE_URL}/storage/${profile.logo_path}`;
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

    const filteredJobs = jobs.filter(j =>
        (filterStatus === 'all' || j.status === filterStatus) &&
        j.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="w-12 h-12 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
                        {profile && (
                            <p className="text-gray-500 text-sm mt-0.5">
                                {profile.organization} · {profile.sector}
                            </p>
                        )}
                    </div>
                    <Link href="/recruteur/offres/nouvelle">
                        <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium shadow-sm hover:bg-blue-700 transition-colors">
                            <PlusCircle size={18} />
                            Publier une offre
                        </button>
                    </Link>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-3">
                        <AlertCircle size={18} />
                        {error}
                        <button onClick={fetchData} className="ml-auto text-red-700 text-xs underline">Réessayer</button>
                    </div>
                )}

                {/* Stats cards – design net */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    {[
                        { label: 'Offres totales', value: stats.total, icon: Briefcase },
                        { label: 'En attente', value: stats.pending, icon: Clock },
                        { label: 'Actives', value: stats.active, icon: CheckCircle2 },
                        { label: 'Vues totales', value: stats.views, icon: Eye },
                        { label: 'Candidats', value: stats.applications, icon: Users }
                    ].map((s, i) => (
                        <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">{s.label}</span>
                                <s.icon size={18} className="text-gray-400" />
                            </div>
                            <div className="text-3xl font-bold text-gray-900">
                                <AnimatedCounter target={s.value} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Profil entreprise – compact & clair */}
                {profile && (
                    <div className="bg-white rounded-xl p-5 mb-8 shadow-sm border border-gray-100 flex flex-wrap items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                            {getLogoUrl() && !imageError ? (
                                <img src={getLogoUrl()!} alt="" className="w-full h-full object-cover" onError={() => setImageError(true)} />
                            ) : (
                                profile.organization.charAt(0).toUpperCase()
                            )}
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <div className="font-semibold text-gray-900">{profile.organization}</div>
                            <div className="flex flex-wrap gap-x-6 gap-y-1 mt-1 text-sm text-gray-500">
                                <span className="flex items-center gap-1.5"><MapPin size={14} />{profile.address}</span>
                                <span className="flex items-center gap-1.5"><Phone size={14} />{profile.phone}</span>
                                {profile.website && (
                                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-600 hover:underline">
                                        <Globe size={14} />Site web
                                    </a>
                                )}
                            </div>
                        </div>
                        <Link href="/recruteur/complete-profil">
                            <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">Modifier</button>
                        </Link>
                    </div>
                )}

                {/* Liste des offres */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher une offre..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 w-64 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                            className="px-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="active">Actives</option>
                            <option value="expired">Expirées</option>
                            <option value="rejected">Refusées</option>
                        </select>
                    </div>

                    {filteredJobs.length === 0 ? (
                        <div className="py-16 text-center text-gray-500">
                            <Briefcase size={40} className="mx-auto mb-3 text-gray-300" />
                            <p className="font-medium">Aucune offre trouvée</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {searchTerm || filterStatus !== 'all' ? 'Ajustez vos filtres' : 'Publiez votre première offre'}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {filteredJobs.map(job => {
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
                    )}
                </div>
            </div>
        </div>
    );
}