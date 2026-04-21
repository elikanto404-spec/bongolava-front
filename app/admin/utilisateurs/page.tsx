"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users, Search, Filter, Eye, Ban, CheckCircle,
    Loader2, AlertCircle, Sparkles, UserCheck, UserX,
    Building2, User, Mail, Calendar, MoreVertical,
    Download, Shield, ShieldCheck, ShieldAlert, X
} from 'lucide-react';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'candidate' | 'recruiter' | 'admin';
    phone: string | null;
    status: 'active' | 'blocked' | 'pending';
    created_at: string;
    profile_completion: number;
    organization?: string;
}

export default function AdminUsersPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [updatingUser, setUpdatingUser] = useState<number | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            // Appel API réel pour récupérer tous les utilisateurs
            const response = await api.get('/admin/users');
            const usersData = response.data || [];

            // Calculer le pourcentage de complétion du profil pour chaque utilisateur
            const formattedUsers = usersData.map((user: any) => ({
                ...user,
                profile_completion: calculateProfileCompletion(user)
            }));

            setUsers(formattedUsers);
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Impossible de charger les utilisateurs");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const calculateProfileCompletion = (user: any): number => {
        if (user.role === 'candidate') {
            const profile = user.candidate_profile || {};
            const fields = [
                profile.first_name, profile.last_name, profile.age,
                profile.location, profile.phone, profile.job_target,
                profile.skills, profile.experiences, profile.educations
            ];
            const filledCount = fields.filter(f => f && f !== '' && f !== null).length;
            return Math.round((filledCount / 9) * 100);
        } else if (user.role === 'recruiter') {
            const profile = user.recruiter_profile || {};
            const fields = [
                profile.organization, profile.sector, profile.phone,
                profile.address, profile.website
            ];
            const filledCount = fields.filter(f => f && f !== '' && f !== null).length;
            return Math.round((filledCount / 5) * 100);
        }
        return 100; // Admin a toujours 100%
    };

    const handleBlockUser = async (userId: number, currentStatus: string) => {
        setUpdatingUser(userId);
        setError(null);
        const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked';

        try {
            // Appel API pour bloquer/débloquer l'utilisateur
            await api.put(`/admin/users/${userId}/status`, { status: newStatus });

            // Mise à jour locale
            setUsers(prev => prev.map(u =>
                u.id === userId ? { ...u, status: newStatus as 'active' | 'blocked' | 'pending' } : u
            ));
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Erreur lors du changement de statut");
        } finally {
            setUpdatingUser(null);
        }
    };

    const getRoleBadge = (role: string) => {
        const configs = {
            candidate: { label: 'Candidat', class: 'bg-blue-100 text-blue-700', icon: User },
            recruiter: { label: 'Recruteur', class: 'bg-green-100 text-green-700', icon: Building2 },
            admin: { label: 'Admin', class: 'bg-purple-100 text-purple-700', icon: Shield }
        };
        const config = configs[role as keyof typeof configs] || configs.candidate;
        const Icon = config.icon;
        return <span className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${config.class}`}><Icon size={10} /> {config.label}</span>;
    };

    const getStatusBadge = (status: string) => {
        const configs = {
            active: { label: 'Actif', class: 'bg-green-100 text-green-700' },
            blocked: { label: 'Bloqué', class: 'bg-red-100 text-red-700' },
            pending: { label: 'En attente', class: 'bg-yellow-100 text-yellow-700' }
        };
        const config = configs[status as keyof typeof configs] || configs.pending;
        return <span className={`px-2 py-1 rounded-full text-[9px] font-bold ${config.class}`}>{config.label}</span>;
    };

    const filteredUsers = users.filter(user => {
        if (searchTerm && !user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !user.email.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (roleFilter !== 'all' && user.role !== roleFilter) return false;
        if (statusFilter !== 'all' && user.status !== statusFilter) return false;
        return true;
    });

    const stats = {
        total: users.length,
        candidates: users.filter(u => u.role === 'candidate').length,
        recruiters: users.filter(u => u.role === 'recruiter').length,
        admins: users.filter(u => u.role === 'admin').length,
        blocked: users.filter(u => u.status === 'blocked').length,
        pending: users.filter(u => u.status === 'pending').length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des utilisateurs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Gestion des utilisateurs
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black italic uppercase text-slate-900 tracking-tighter">
                        Utilisateurs
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Gérez les comptes candidats et recruteurs</p>
                </div>
                <button
                    onClick={() => {
                        // Exporter les utilisateurs en CSV
                        const csvContent = [
                            ['ID', 'Nom', 'Email', 'Rôle', 'Statut', 'Date d\'inscription'],
                            ...users.map(u => [u.id, u.name, u.email, u.role, u.status, formatDate(u.created_at)])
                        ].map(row => row.join(',')).join('\n');
                        const blob = new Blob([csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `utilisateurs_${formatDate(new Date())}.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                    }}
                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg"
                >
                    <Download size={14} /> Exporter CSV
                </button>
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

            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                    <p className="text-[9px] text-slate-400 uppercase tracking-wider">Total</p>
                </div>
                <div className="bg-blue-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-700">{stats.candidates}</p>
                    <p className="text-[9px] text-blue-600 uppercase tracking-wider">Candidats</p>
                </div>
                <div className="bg-green-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-green-700">{stats.recruiters}</p>
                    <p className="text-[9px] text-green-600 uppercase tracking-wider">Recruteurs</p>
                </div>
                <div className="bg-purple-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-purple-700">{stats.admins}</p>
                    <p className="text-[9px] text-purple-600 uppercase tracking-wider">Admins</p>
                </div>
                <div className="bg-red-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-red-700">{stats.blocked}</p>
                    <p className="text-[9px] text-red-600 uppercase tracking-wider">Bloqués</p>
                </div>
                <div className="bg-yellow-50 rounded-2xl p-4 shadow-sm">
                    <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
                    <p className="text-[9px] text-yellow-600 uppercase tracking-wider">En attente</p>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les rôles</option>
                        <option value="candidate">Candidats</option>
                        <option value="recruiter">Recruteurs</option>
                        <option value="admin">Administrateurs</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="active">Actifs</option>
                        <option value="pending">En attente</option>
                        <option value="blocked">Bloqués</option>
                    </select>
                </div>
            </div>

            {/* Tableau des utilisateurs */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                {filteredUsers.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun utilisateur</h3>
                        <p className="text-gray-500 text-sm">Aucun utilisateur ne correspond à vos critères</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80 border-b border-slate-100">
                                <tr className="text-left">
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Utilisateur</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Contact</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Rôle</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Statut</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Complétion</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Inscrit le</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="group hover:bg-slate-50/50 transition-all cursor-pointer" onClick={() => router.push(`/admin/utilisateurs/${user.id}`)}>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 text-sm">{user.name}</p>
                                                    {user.organization && <p className="text-[9px] text-slate-400">{user.organization}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="flex items-center gap-1 text-[10px] text-slate-600">
                                                    <Mail size={10} className="text-blue-500" /> {user.email}
                                                </span>
                                                {user.phone && (
                                                    <span className="flex items-center gap-1 text-[10px] text-slate-500">
                                                        <span>📞</span> {user.phone}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {getRoleBadge(user.role)}
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {getStatusBadge(user.status)}
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-gradient-to-r from-blue-600 to-green-500 rounded-full" style={{ width: `${user.profile_completion}%` }} />
                                                </div>
                                                <span className="text-[9px] font-bold text-slate-600">{user.profile_completion}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center text-[10px] text-slate-500">
                                            {formatDate(user.created_at)}
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={() => router.push(`/admin/utilisateurs/${user.id}`)}
                                                    className="p-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 hover:border-blue-200 transition"
                                                    title="Voir détails"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleBlockUser(user.id, user.status)}
                                                    disabled={updatingUser === user.id}
                                                    className={`p-2 rounded-xl transition shadow-sm disabled:opacity-50 ${user.status === 'blocked'
                                                            ? 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white'
                                                            : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'
                                                        }`}
                                                    title={user.status === 'blocked' ? 'Débloquer' : 'Bloquer'}
                                                >
                                                    {updatingUser === user.id ? (
                                                        <Loader2 size={14} className="animate-spin" />
                                                    ) : user.status === 'blocked' ? (
                                                        <UserCheck size={14} />
                                                    ) : (
                                                        <UserX size={14} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        {filteredUsers.length} utilisateur(s) sur {users.length}
                    </p>
                    <button onClick={fetchUsers} className="flex items-center gap-2 text-[9px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-wider">
                        Rafraîchir <Loader2 size={10} />
                    </button>
                </div>
            </div>
        </div>
    );
}