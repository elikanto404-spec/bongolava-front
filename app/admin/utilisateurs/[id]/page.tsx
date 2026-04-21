"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ArrowLeft, User, Mail, Phone, MapPin, Calendar,
    Briefcase, GraduationCap, Award, FileText, CheckCircle,
    XCircle, Clock, Building2, Globe, Link as LinkIcon,
    Loader2, AlertCircle, Sparkles, Shield, MailCheck,
    UserCheck, UserX, Ban, Eye, Download, Trash2
} from 'lucide-react';
import { formatDate } from '@/utils/format';

interface UserDetails {
    id: number;
    name: string;
    email: string;
    role: 'candidate' | 'recruiter' | 'admin';
    phone: string | null;
    status: 'active' | 'blocked' | 'pending';
    created_at: string;
    email_verified_at: string | null;
    profile: CandidateProfile | RecruiterProfile | null;
}

interface CandidateProfile {
    first_name: string;
    last_name: string;
    age: number;
    location: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
    certifications: string;
    languages: string;
    photo_path: string | null;
    cv_path: string | null;
    profile_completion: number;
}

interface RecruiterProfile {
    organization: string;
    sector: string;
    phone: string;
    address: string;
    website: string | null;
    logo_path: string | null;
    profile_completion: number;
}

export default function AdminUserDetailPage() {
    const router = useRouter();
    const params = useParams();
    const userId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<UserDetails | null>(null);
    const [showBlockConfirm, setShowBlockConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        fetchUserDetails();
    }, [userId]);

    const fetchUserDetails = async () => {
        setLoading(true);
        try {
            // TODO: Remplacer par l'appel API réel
            // const response = await adminAPI.getUser(userId);
            // setUser(response.data);

            // Données mockées pour le développement
            const isCandidate = parseInt(userId) % 2 === 1;
            const mockUser: UserDetails = {
                id: parseInt(userId),
                name: isCandidate ? "Jean Rakoto" : "Entreprise ABC",
                email: isCandidate ? "jean.rakoto@email.mg" : "contact@abc.mg",
                role: isCandidate ? "candidate" : "recruiter",
                phone: "034 12 345 67",
                status: "active",
                created_at: "2026-03-01T00:00:00Z",
                email_verified_at: "2026-03-01T00:00:00Z",
                profile: isCandidate ? {
                    first_name: "Jean",
                    last_name: "Rakoto",
                    age: 28,
                    location: "Tsiroanomandidy, Bongolava",
                    job_target: "Développeur Web",
                    skills: "PHP, Laravel, JavaScript, React",
                    experiences: "3 ans chez Web Agency Bongolava\nDéveloppeur full stack",
                    educations: "Licence en Informatique - Université de Madagascar",
                    certifications: "Certification Laravel - 2024",
                    languages: "Français, Malgache, Anglais",
                    photo_path: null,
                    cv_path: null,
                    profile_completion: 85
                } : {
                    organization: "Entreprise ABC",
                    sector: "Technologie / Informatique",
                    phone: "034 12 345 67",
                    address: "Tsiroanomandidy, Bongolava",
                    website: "https://abc.mg",
                    logo_path: null,
                    profile_completion: 70
                }
            };
            setUser(mockUser);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger les détails de l'utilisateur");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async () => {
        if (!user) return;
        setUpdating(true);
        try {
            // TODO: Appel API pour changer le statut
            // await adminAPI.updateUserStatus(user.id, user.status === 'active' ? 'blocked' : 'active');
            setUser(prev => prev ? { ...prev, status: prev.status === 'active' ? 'blocked' : 'active' } : null);
            setShowBlockConfirm(false);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors du changement de statut");
        } finally {
            setUpdating(false);
        }
    };

    const handleDeleteAccount = async () => {
        setUpdating(true);
        try {
            // TODO: Appel API pour supprimer le compte
            // await adminAPI.deleteUser(user.id);
            router.push('/admin/utilisateurs');
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de la suppression");
        } finally {
            setUpdating(false);
        }
    };

    const getRoleIcon = () => {
        if (!user) return <Shield size={20} />;
        if (user.role === 'candidate') return <User size={20} />;
        if (user.role === 'recruiter') return <Building2 size={20} />;
        return <Shield size={20} />;
    };

    const getRoleColor = () => {
        if (!user) return 'bg-gray-100 text-gray-600';
        if (user.role === 'candidate') return 'bg-blue-100 text-blue-700';
        if (user.role === 'recruiter') return 'bg-green-100 text-green-700';
        return 'bg-purple-100 text-purple-700';
    };

    const getStatusBadge = () => {
        if (!user) return null;
        const configs = {
            active: { label: 'Actif', class: 'bg-green-100 text-green-700', icon: CheckCircle },
            blocked: { label: 'Bloqué', class: 'bg-red-100 text-red-700', icon: XCircle },
            pending: { label: 'En attente', class: 'bg-yellow-100 text-yellow-700', icon: Clock }
        };
        const config = configs[user.status];
        const Icon = config.icon;
        return <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold ${config.class}`}><Icon size={12} /> {config.label}</span>;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des détails...</p>
                </div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center max-w-md">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Erreur</h2>
                    <p className="text-gray-500">{error || "Utilisateur non trouvé"}</p>
                    <button onClick={() => router.push('/admin/utilisateurs')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">
                        Retour à la liste
                    </button>
                </div>
            </div>
        );
    }

    const isCandidate = user.role === 'candidate';
    const candidateProfile = user.profile as CandidateProfile;
    const recruiterProfile = user.profile as RecruiterProfile;

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <button onClick={() => router.push('/admin/utilisateurs')} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 text-[10px] font-black uppercase tracking-widest mb-4 transition">
                        <ArrowLeft size={14} /> Retour à la liste
                    </button>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Détail utilisateur
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black italic uppercase text-slate-900 tracking-tighter">
                        {user.name}
                    </h1>
                    <div className="flex flex-wrap gap-3 mt-3">
                        <span className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold ${getRoleColor()}`}>
                            {getRoleIcon()} {user.role === 'candidate' ? 'Candidat' : user.role === 'recruiter' ? 'Recruteur' : 'Administrateur'}
                        </span>
                        {getStatusBadge()}
                        {user.email_verified_at && (
                            <span className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 rounded-xl text-[10px] font-bold">
                                <MailCheck size={12} /> Email vérifié
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowBlockConfirm(true)}
                        disabled={updating}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg ${user.status === 'active' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'}`}
                    >
                        {user.status === 'active' ? <Ban size={14} /> : <UserCheck size={14} />}
                        {user.status === 'active' ? 'Bloquer' : 'Débloquer'}
                    </button>
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={updating}
                        className="flex items-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg"
                    >
                        <Trash2 size={14} /> Supprimer
                    </button>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Colonne gauche - Informations générales */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Carte identité */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-4">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-xl font-black text-slate-900">{user.name}</h2>
                            <p className="text-slate-500 text-sm mt-1">{user.email}</p>
                            {user.phone && <p className="text-slate-500 text-sm mt-1">📞 {user.phone}</p>}
                            <div className="w-full mt-4 pt-4 border-t border-slate-100">
                                <div className="flex justify-between text-xs text-slate-500 mb-1">
                                    <span>Complétion du profil</span>
                                    <span className="font-bold text-blue-600">{user.profile?.profile_completion || 0}%</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-600 to-green-500 rounded-full" style={{ width: `${user.profile?.profile_completion || 0}%` }} />
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-4 flex items-center gap-1">
                                <Calendar size={12} /> Inscrit le {formatDate(user.created_at)}
                            </p>
                        </div>
                    </div>

                    {/* Statistiques */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4">Statistiques</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Candidatures</span>
                                <span className="text-xl font-bold text-slate-900">12</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Offres publiées</span>
                                <span className="text-xl font-bold text-slate-900">{user.role === 'recruiter' ? '8' : '-'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-600">Vues du profil</span>
                                <span className="text-xl font-bold text-slate-900">156</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Colonne droite - Détails du profil */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Profil Candidat ou Recruteur */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                            <FileText size={14} /> Détails du profil {isCandidate ? 'Candidat' : 'Recruteur'}
                        </h3>

                        {isCandidate ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Prénom</p>
                                        <p className="text-slate-800 font-medium">{candidateProfile.first_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Nom</p>
                                        <p className="text-slate-800 font-medium">{candidateProfile.last_name}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Âge</p>
                                    <p className="text-slate-800 font-medium">{candidateProfile.age} ans</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Localisation</p>
                                    <p className="text-slate-800 font-medium">{candidateProfile.location}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Métier recherché</p>
                                    <p className="text-slate-800 font-medium">{candidateProfile.job_target}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Compétences</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {candidateProfile.skills?.split(',').map((skill, i) => (
                                            <span key={i} className="px-2 py-0.5 bg-slate-100 rounded-full text-[9px] text-slate-600">{skill.trim()}</span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Expériences</p>
                                    <p className="text-slate-700 text-sm whitespace-pre-line">{candidateProfile.experiences}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Formations</p>
                                    <p className="text-slate-700 text-sm whitespace-pre-line">{candidateProfile.educations}</p>
                                </div>
                                {candidateProfile.certifications && (
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Certifications</p>
                                        <p className="text-slate-700 text-sm">{candidateProfile.certifications}</p>
                                    </div>
                                )}
                                {candidateProfile.languages && (
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Langues</p>
                                        <p className="text-slate-700 text-sm">{candidateProfile.languages}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Organisation</p>
                                    <p className="text-slate-800 font-medium">{recruiterProfile.organization}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Secteur d'activité</p>
                                    <p className="text-slate-800 font-medium">{recruiterProfile.sector}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Adresse</p>
                                    <p className="text-slate-800 font-medium">{recruiterProfile.address}</p>
                                </div>
                                {recruiterProfile.website && (
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Site web</p>
                                        <a href={recruiterProfile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline">
                                            {recruiterProfile.website}
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Documents */}
                    {isCandidate && candidateProfile.cv_path && (
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                            <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                                <Download size={14} /> Documents
                            </h3>
                            <a href={candidateProfile.cv_path} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition">
                                <FileText size={20} className="text-blue-600" />
                                <div>
                                    <p className="text-sm font-bold text-slate-800">CV du candidat</p>
                                    <p className="text-[9px] text-slate-400">Télécharger le CV</p>
                                </div>
                                <Download size={16} className="ml-auto text-slate-400" />
                            </a>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal confirmation blocage */}
            {showBlockConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${user.status === 'active' ? 'bg-red-100' : 'bg-green-100'}`}>
                                {user.status === 'active' ? <Ban size={28} className="text-red-600" /> : <UserCheck size={28} className="text-green-600" />}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{user.status === 'active' ? 'Bloquer' : 'Débloquer'} l'utilisateur</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                {user.status === 'active'
                                    ? `Êtes-vous sûr de vouloir bloquer ${user.name} ? Il ne pourra plus se connecter.`
                                    : `Êtes-vous sûr de vouloir débloquer ${user.name} ? Il pourra à nouveau se connecter.`}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setShowBlockConfirm(false)} className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                                Annuler
                            </button>
                            <button onClick={handleStatusChange} disabled={updating} className={`flex-1 py-2 rounded-xl font-medium transition flex items-center justify-center gap-2 ${user.status === 'active' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'}`}>
                                {updating ? <Loader2 size={16} className="animate-spin" /> : (user.status === 'active' ? <Ban size={16} /> : <UserCheck size={16} />)}
                                Confirmer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal confirmation suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Trash2 size={28} className="text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Supprimer le compte</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Êtes-vous sûr de vouloir supprimer définitivement le compte de <strong>{user.name}</strong> ? Cette action est irréversible.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">
                                Annuler
                            </button>
                            <button onClick={handleDeleteAccount} disabled={updating} className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition flex items-center justify-center gap-2">
                                {updating ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}