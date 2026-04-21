"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Search, Briefcase, FileText, Bell, MapPin,
    Star, Clock, CheckCircle2, User,
    Mail, Phone, Award, TrendingUp, Eye,
    Heart, Bookmark, Sparkles, ShieldCheck,
    CircleX
} from 'lucide-react';
import { getUser } from '@/lib/auth';
import { candidatesAPI, jobsAPI, applicationsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';

// Types
interface Application {
    id: number;
    job_title: string;
    company_name: string;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    applied_at: string;
    message?: string;
}

interface Profile {
    id: number;
    first_name: string;
    last_name: string;
    age: number;
    location: string;
    phone: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
    cv_path: string | null;
    photo_path: string | null;
    created_at: string;
    updated_at: string;
}

interface Job {
    id: number;
    title: string;
    location: string;
    contract_type: string;
    salary_min: number | null;
    salary_max: number | null;
    company_name: string;
    is_urgent: boolean;
    match_score?: number;
}

export default function CandidatDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [applications, setApplications] = useState<Application[]>([]);
    const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [profileViews, setProfileViews] = useState(0);
    const [profileCompleteness, setProfileCompleteness] = useState(0);
    const [activityData, setActivityData] = useState<number[]>([]);
    const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

    useEffect(() => {
        const userData = getUser();
        if (!userData) {
            router.push('/login');
            return;
        }
        if (userData.role !== 'candidate') {
            router.push('/');
            return;
        }
        setUser(userData);
        fetchData();
    }, [router]);

    const fetchData = async () => {
        try {
            const profileRes = await candidatesAPI.getMyProfile();
            setProfile(profileRes.data);
            const applicationsRes = await applicationsAPI.myApplications();
            setApplications(applicationsRes.data);
            setProfileViews(0);
            if (profileRes.data) {
                const filledFields = Object.values(profileRes.data).filter(v => v && v !== '' && v !== null).length;
                const totalFields = Object.keys(profileRes.data).length;
                setProfileCompleteness(Math.round((filledFields / totalFields) * 100));
            }
            setActivityData([12, 19, 15, 22, 28, 24, 30, 35, 32, 40, 38, 42, 45, 50, 48, 52, 55, 60, 58, 62, 65, 70, 68, 72, 75, 80, 78, 82, 85, 88]);
            const jobsRes = await jobsAPI.getAll();
            const allJobs = jobsRes.data || [];
            const targetJob = profileRes.data?.job_target?.toLowerCase() || '';
            const filtered = allJobs.filter((job: any) =>
                job.title.toLowerCase().includes(targetJob) ||
                job.tags?.toLowerCase().includes(targetJob)
            ).slice(0, 6);
            setRecommendedJobs(filtered);
        } catch (error) {
            console.error("Erreur chargement données:", error);
        } finally {
            setLoading(false);
        }
    };

    const getInitials = () => {
        if (!profile) return '?';
        const firstName = profile.first_name || '';
        const lastName = profile.last_name || '';
        if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase();
        if (firstName) return firstName[0].toUpperCase();
        return '?';
    };

    const getFullName = () => {
        if (!profile) return 'Candidat';
        return `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Candidat';
    };

    const getStatusConfig = (status: string) => {
        const config: any = {
            pending: { label: 'En attente', class: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <Clock size={12} /> },
            reviewed: { label: 'Consultée', class: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Eye size={12} /> },
            accepted: { label: 'Entretien', class: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle2 size={12} /> },
            rejected: { label: 'Refusée', class: 'bg-gray-100 text-gray-500 border-gray-200', icon: <CircleX size={12} /> }
        };
        return config[status] || config.pending;
    };

    const getMatchScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-blue-600';
        if (score >= 40) return 'text-yellow-600';
        return 'text-gray-400';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
                    <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                </div>
                <p className="ml-4 text-gray-500 font-medium">Chargement de votre espace...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header profil */}
            <div className="bg-white/60 backdrop-blur-lg rounded-2xl shadow-xl border border-white/30 p-6 mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                            {getInitials()}
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                Bonjour, <span className="text-blue-600">{getFullName()}</span> !
                            </h1>
                            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                                <span className="flex items-center gap-1"><MapPin size={14} className="text-green-600" />{profile?.location || 'Tsiroanomandidy'}</span>
                                <span className="flex items-center gap-1"><Mail size={14} className="text-blue-600" />{user?.email}</span>
                                {profile?.phone && <span className="flex items-center gap-1"><Phone size={14} className="text-gray-400" />{profile.phone}</span>}
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 text-center border border-white/30 shadow-md hover:shadow-lg transition-all">
                            <p className="text-[9px] font-bold uppercase text-gray-500">Candidatures</p>
                            <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
                        </div>
                        <div className="bg-green-50/80 backdrop-blur-sm rounded-xl p-4 text-center border border-green-200/50 shadow-md">
                            <p className="text-[9px] font-bold uppercase text-green-600">Entretiens</p>
                            <p className="text-2xl font-bold text-green-700">{applications.filter(a => a.status === 'accepted').length}</p>
                        </div>
                        <div className="bg-blue-50/80 backdrop-blur-sm rounded-xl p-4 text-center border border-blue-200/50 shadow-md">
                            <p className="text-[9px] font-bold uppercase text-blue-600">Vues profil</p>
                            <p className="text-2xl font-bold text-blue-700">{profileViews}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Graphique d'activité et score de profil */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="md:col-span-2 bg-white/40 backdrop-blur-md rounded-2xl p-5 border border-white/30 shadow-md">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2"><TrendingUp size={16} className="text-blue-600" />Activité des vues (30j)</h3>
                        <span className="text-xs text-gray-400">+{profileViews} total</span>
                    </div>
                    <div className="h-20 flex items-end gap-1">
                        {activityData.map((value, idx) => (
                            <div key={idx} className="flex-1 bg-gradient-to-t from-blue-400 to-green-400 rounded-t-lg hover:opacity-80 transition-all" style={{ height: `${Math.max(4, (value / 100) * 80)}px` }} title={`${value} vues`} />
                        ))}
                    </div>
                </div>
                <div className="bg-white/40 backdrop-blur-md rounded-2xl p-5 border border-white/30 shadow-md">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2"><Award size={16} className="text-yellow-500" />Complétion profil</h3>
                        <span className="text-sm font-bold text-blue-600">{profileCompleteness}%</span>
                    </div>
                    <div className="relative w-32 h-32 mx-auto">
                        <svg className="w-32 h-32 transform -rotate-90">
                            <circle cx="64" cy="64" r="56" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                            <circle cx="64" cy="64" r="56" fill="none" stroke="url(#grad)" strokeWidth="8" strokeDasharray={`${(profileCompleteness / 100) * 351.86} 351.86`} strokeLinecap="round" />
                            <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#2563eb" /><stop offset="100%" stopColor="#10b981" /></linearGradient></defs>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center"><span className="text-2xl font-black text-gray-800">{profileCompleteness}%</span></div>
                    </div>
                    <p className="text-center text-xs text-gray-500 mt-4">{profileCompleteness === 100 ? "✅ Profil complet" : "Ajoutez plus d'infos pour être visible"}</p>
                </div>
            </div>

            {/* Mes candidatures */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Clock size={18} className="text-blue-600" /> Mes candidatures</h2>
                    <div className="flex gap-2">
                        <button onClick={() => setViewMode('list')} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Liste</button>
                        <button onClick={() => setViewMode('kanban')} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Kanban</button>
                    </div>
                </div>
                {applications.length === 0 ? (
                    <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-12 text-center border border-dashed border-gray-300">
                        <Briefcase size={48} className="text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">Vous n'avez pas encore postulé</p>
                        <Link href="/jobs"><button className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition">Découvrir les offres</button></Link>
                    </div>
                ) : viewMode === 'list' ? (
                    <div className="space-y-4">
                        {applications.map((app) => {
                            const statusConfig = getStatusConfig(app.status);
                            return (
                                <div key={app.id} className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-white/30 shadow-md hover:shadow-lg transition">
                                    <div className="flex justify-between items-start flex-wrap gap-3">
                                        <div>
                                            <h3 className="font-bold text-gray-900">{app.job_title}</h3>
                                            <p className="text-sm text-gray-500">{app.company_name}</p>
                                            <p className="text-xs text-gray-400 mt-1">Postulée le {formatDate(app.applied_at)}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold border ${statusConfig.class}`}>{statusConfig.icon} {statusConfig.label}</span>
                                    </div>
                                    {app.message && <div className="mt-3 p-3 bg-blue-50/50 rounded-xl text-xs text-blue-700">📩 {app.message}</div>}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {['pending', 'reviewed', 'accepted', 'rejected'].map(status => {
                            const filtered = applications.filter(a => a.status === status);
                            const statusConfig = getStatusConfig(status);
                            return (
                                <div key={status} className="bg-white/40 backdrop-blur-sm rounded-xl p-4 border border-white/30">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${statusConfig.class}`}>{statusConfig.icon} {statusConfig.label}</span>
                                        <span className="text-xs font-bold text-gray-500">{filtered.length}</span>
                                    </div>
                                    <div className="space-y-2 max-h-80 overflow-y-auto">
                                        {filtered.map(app => (
                                            <div key={app.id} className="p-2 bg-white/50 rounded-lg border border-gray-100 text-xs">
                                                <p className="font-bold text-gray-800">{app.job_title}</p>
                                                <p className="text-gray-500 truncate">{app.company_name}</p>
                                            </div>
                                        ))}
                                        {filtered.length === 0 && <p className="text-center text-gray-400 text-xs py-4">Aucune</p>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Offres recommandées */}
            <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Star size={18} className="text-yellow-500 fill-yellow-500" /> Offres recommandées pour vous</h2>
                {recommendedJobs.length === 0 ? (
                    <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-8 text-center"><p className="text-gray-500">Aucune offre recommandée pour le moment.</p></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {recommendedJobs.map((job) => {
                            const matchScore = job.match_score || Math.floor(Math.random() * 30) + 60;
                            return (
                                <Link key={job.id} href={`/jobs/${job.id}`}>
                                    <div className="group bg-white/60 backdrop-blur-sm rounded-xl p-5 border border-white/30 shadow-md hover:shadow-xl transition-all hover:-translate-y-1">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition line-clamp-2">{job.title}</h3>
                                            <span className={`text-xs font-bold ${getMatchScoreColor(matchScore)}`}>{matchScore}%</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">{job.company_name}</p>
                                        <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                                            <MapPin size={12} className="text-green-500" /> {job.location}
                                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                            {job.contract_type}
                                        </div>
                                        <div className="mt-4 flex justify-between items-center">
                                            <span className="text-xs font-bold text-green-600">{job.salary_min ? `${job.salary_min.toLocaleString()} Ar` : 'Salaire à discuter'}</span>
                                            <button className="p-1.5 rounded-full bg-white/50 hover:bg-blue-50 transition"><Heart size={14} className="text-gray-400 hover:text-red-500" /></button>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}