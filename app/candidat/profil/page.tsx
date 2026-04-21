"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    User, Mail, Phone, MapPin, Briefcase, GraduationCap,
    Award, CheckCircle2, Loader2, Sparkles, AlertCircle,
    Save, X, Camera, Globe, Calendar, Link as LinkIcon,
    Edit2, Heart, Eye, FileText, Upload, ChevronRight, ChevronLeft,
    Building2, Star, Trophy, BookOpen, Code2, TrendingUp
} from 'lucide-react';
import { candidatesAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { getStorageUrl } from '@/lib/config';

interface CandidateProfile {
    id: number;
    first_name: string;
    last_name: string;
    age: number;
    gender: string;
    location: string;
    address: string;
    phone: string;
    email: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
    certifications: string;
    languages: string;
    portfolio: string;
    linkedin: string;
    github: string;
    photo_path: string | null;
    cv_path: string | null;
    experience_level: string;
    created_at: string;
    updated_at: string;
}

export default function CandidateProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [modalStep, setModalStep] = useState(1);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [profile, setProfile] = useState<CandidateProfile | null>(null);
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', age: '', gender: '',
        phone: '', location: '', address: '', email: '', job_target: '',
        skills: '', experiences: '', educations: '',
        certifications: '', languages: '', portfolio: '', linkedin: '', github: ''
    });
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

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
        fetchProfile();
    }, [router]);

    const fetchProfile = async () => {
        try {
            const response = await candidatesAPI.getMyProfile();
            const data = response.data;
            setProfile(data);
            setFormData({
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                age: data.age?.toString() || '',
                gender: data.gender || '',
                phone: data.phone || '',
                location: data.location || '',
                address: data.address || '',
                email: data.email || '',
                job_target: data.job_target || '',
                skills: data.skills || '',
                experiences: data.experiences || '',
                educations: data.educations || '',
                certifications: data.certifications || '',
                languages: data.languages || '',
                portfolio: data.portfolio || '',
                linkedin: data.linkedin || '',
                github: data.github || ''
            });
            if (data.photo_path) {
                setPhotoPreview(getStorageUrl(data.photo_path));
            }
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger votre profil");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            await candidatesAPI.updateMyProfile({
                first_name: formData.first_name,
                last_name: formData.last_name,
                age: parseInt(formData.age) || null,
                gender: formData.gender || null,
                phone: formData.phone,
                location: formData.location,
                address: formData.address,
                job_target: formData.job_target,
                skills: formData.skills,
                experiences: formData.experiences,
                educations: formData.educations,
                certifications: formData.certifications,
                languages: formData.languages,
                portfolio: formData.portfolio,
                linkedin: formData.linkedin,
                github: formData.github
            });
            setSuccess("✅ Profil mis à jour avec succès !");
            setShowEditModal(false);
            setModalStep(1);
            fetchProfile();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de la mise à jour du profil");
        } finally {
            setSaving(false);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError("Format d'image non supporté. Utilisez JPG, PNG ou GIF");
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError("Image trop volumineuse (max 2MB)");
            return;
        }
        setUploadingPhoto(true);
        setError(null);

        const reader = new FileReader();
        reader.onloadend = () => setPhotoPreview(reader.result as string);
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('photo', file);
        try {
            const response = await candidatesAPI.uploadPhoto(formData);
            if (response.data) {
                setSuccess("✅ Photo mise à jour avec succès !");
                setPhotoPreview(getStorageUrl(response.data.photo_path));
                setProfile(prev => prev ? { ...prev, photo_path: response.data.photo_path } : null);
                setTimeout(() => setSuccess(null), 3000);
            }
        } catch (err: any) {
            console.error("Erreur upload:", err);
            const errorMsg = err.response?.data?.errors?.photo?.[0] ||
                err.response?.data?.message ||
                "Erreur lors de l'upload de la photo";
            setError(errorMsg);
            if (profile?.photo_path) {
                setPhotoPreview(getStorageUrl(profile.photo_path));
            } else {
                setPhotoPreview(null);
            }
        } finally {
            setUploadingPhoto(false);
        }
    };

    const nextStep = () => setModalStep(s => Math.min(s + 1, 4));
    const prevStep = () => setModalStep(s => Math.max(s - 1, 1));

    const modalSteps = [
        { number: 1, title: "Identité", icon: User },
        { number: 2, title: "Profil pro", icon: Briefcase },
        { number: 3, title: "Certifications", icon: Award },
        { number: 4, title: "Liens", icon: LinkIcon }
    ];

    const getInitials = () => {
        if (!profile) return '?';
        const firstName = profile.first_name || '';
        const lastName = profile.last_name || '';
        if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase();
        if (firstName) return firstName[0].toUpperCase();
        return '?';
    };

    const completionRate = profile ?
        Math.round(Object.values(formData).filter(v => v && v !== '').length / 17 * 100) : 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
                        <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Chargement de votre profil...</p>
                </div>
            </div>
        );
    }

    const stats = [
        { label: "Candidatures", value: 0, icon: Briefcase, color: "blue" },
        { label: "Entretiens", value: 0, icon: Calendar, color: "green" },
        { label: "Vues profil", value: 0, icon: Eye, color: "purple" },
        { label: "Complétion", value: `${completionRate}%`, icon: Star, color: "yellow" }
    ];

    return (
        <div className="max-w-6xl mx-auto">
            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto hover:bg-red-100 p-1 rounded-lg transition">✕</button>
                </div>
            )}
            {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl text-green-600 text-sm flex items-center gap-2 animate-in fade-in duration-300">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Mon profil</h1>
                    <p className="text-sm text-gray-500">Gérez vos informations personnelles et votre CV</p>
                </div>
                <button
                    onClick={() => setShowEditModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                    <Edit2 size={16} /> Modifier mon CV
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
                <div className="flex flex-wrap items-center gap-5">
                    <div className="relative group">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center overflow-hidden shadow-md ring-4 ring-white">
                            {photoPreview ? (
                                <img src={photoPreview} className="w-full h-full object-cover" alt="Photo" />
                            ) : profile?.photo_path ? (
                                <img
                                    src={getStorageUrl(profile.photo_path) || undefined}
                                    className="w-full h-full object-cover"
                                    alt="Photo"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                        setPhotoPreview(null);
                                    }}
                                />
                            ) : (
                                <span className="text-2xl font-bold text-white">{getInitials()}</span>
                            )}
                        </div>
                        <button
                            onClick={() => photoInputRef.current?.click()}
                            disabled={uploadingPhoto}
                            className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-md hover:scale-110 transition disabled:opacity-50"
                        >
                            {uploadingPhoto ? <Loader2 size={12} className="animate-spin text-blue-600" /> : <Camera size={12} className="text-blue-600" />}
                        </button>
                        <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold text-gray-900">{profile?.first_name} {profile?.last_name}</h2>
                        <p className="text-gray-500 text-sm">{profile?.job_target || "Candidat"}</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
                        <Trophy size={14} className="text-blue-600" />
                        <span className="text-xs font-bold text-blue-700">{completionRate}% complété</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition">
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg bg-${stat.color}-50 flex items-center justify-center`}>
                                <stat.icon size={16} className={`text-${stat.color}-600`} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">{stat.label}</p>
                                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="divide-y divide-gray-100">
                    <div className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <Briefcase size={18} className="text-blue-600" />
                            <h3 className="font-bold text-gray-900">Expériences professionnelles</h3>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-gray-700 text-sm whitespace-pre-line">
                                {profile?.experiences || "Aucune expérience renseignée"}
                            </p>
                        </div>
                    </div>

                    <div className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <GraduationCap size={18} className="text-purple-600" />
                            <h3 className="font-bold text-gray-900">Formations</h3>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-gray-700 text-sm whitespace-pre-line">
                                {profile?.educations || "Aucune formation renseignée"}
                            </p>
                        </div>
                    </div>

                    {profile?.certifications && (
                        <div className="p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <Award size={18} className="text-amber-600" />
                                <h3 className="font-bold text-gray-900">Certifications</h3>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4">
                                <p className="text-gray-700 text-sm whitespace-pre-line">{profile.certifications}</p>
                            </div>
                        </div>
                    )}

                    {profile?.languages && (
                        <div className="p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <Globe size={18} className="text-green-600" />
                                <h3 className="font-bold text-gray-900">Langues</h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {profile.languages.split(',').map((lang, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">{lang.trim()}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {(profile?.portfolio || profile?.linkedin || profile?.github) && (
                        <div className="p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <LinkIcon size={18} className="text-indigo-600" />
                                <h3 className="font-bold text-gray-900">Liens & Réseaux</h3>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {profile.portfolio && (
                                    <a href={profile.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
                                        🌐 Portfolio
                                    </a>
                                )}
                                {profile.linkedin && (
                                    <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
                                        💼 LinkedIn
                                    </a>
                                )}
                                {profile.github && (
                                    <a href={profile.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-gray-800 hover:text-white transition">
                                        🐙 GitHub
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-6 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                <Sparkles size={12} className="text-yellow-500" />
                Un CV complet augmente vos chances d'être contacté par les recruteurs
            </div>

            {showEditModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 bg-white rounded-t-3xl p-6 border-b z-10">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Modifier mon CV</h2>
                                    <p className="text-gray-500 text-sm">Étape {modalStep} sur 4</p>
                                </div>
                                <button onClick={() => { setShowEditModal(false); setModalStep(1); }} className="p-2 hover:bg-gray-100 rounded-xl transition">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex justify-between">
                                {modalSteps.map((s) => (
                                    <div key={s.number} className="flex-1 text-center">
                                        <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${modalStep >= s.number ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}>
                                            {modalStep > s.number ? <CheckCircle2 size={16} /> : <s.icon size={16} />}
                                        </div>
                                        <p className={`text-[10px] font-bold mt-2 ${modalStep >= s.number ? 'text-blue-600' : 'text-gray-400'}`}>{s.title}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="relative mt-3">
                                <div className="absolute top-0 left-0 h-1 bg-gray-200 rounded-full w-full"></div>
                                <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-600 to-green-500 rounded-full transition-all duration-300" style={{ width: `${(modalStep - 1) / 3 * 100}%` }}></div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {modalStep === 1 && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-600 block mb-2">Prénom</label>
                                            <input type="text" value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-600 block mb-2">Nom</label>
                                            <input type="text" value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-600 block mb-2">Âge</label>
                                            <input type="number" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-600 block mb-2">Genre</label>
                                            <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800">
                                                <option value="">Non spécifié</option>
                                                <option value="male">Homme</option>
                                                <option value="female">Femme</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Téléphone</label>
                                        <input type="tel" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Localisation</label>
                                        <input type="text" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Adresse complète</label>
                                        <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                </div>
                            )}

                            {modalStep === 2 && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Métier recherché</label>
                                        <input type="text" value={formData.job_target} onChange={e => setFormData({ ...formData, job_target: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Compétences (séparées par des virgules)</label>
                                        <input type="text" value={formData.skills} onChange={e => setFormData({ ...formData, skills: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                        <p className="text-[10px] text-gray-400 mt-1">Ex: PHP, Laravel, React, MySQL</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Expériences professionnelles</label>
                                        <textarea rows={4} value={formData.experiences} onChange={e => setFormData({ ...formData, experiences: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition resize-none text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Formations</label>
                                        <textarea rows={3} value={formData.educations} onChange={e => setFormData({ ...formData, educations: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition resize-none text-gray-800" />
                                    </div>
                                </div>
                            )}

                            {modalStep === 3 && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Certifications</label>
                                        <textarea rows={3} value={formData.certifications} onChange={e => setFormData({ ...formData, certifications: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition resize-none text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Langues (séparées par des virgules)</label>
                                        <input type="text" value={formData.languages} onChange={e => setFormData({ ...formData, languages: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                </div>
                            )}

                            {modalStep === 4 && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">Portfolio (URL)</label>
                                        <input type="url" value={formData.portfolio} onChange={e => setFormData({ ...formData, portfolio: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">LinkedIn (URL)</label>
                                        <input type="url" value={formData.linkedin} onChange={e => setFormData({ ...formData, linkedin: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-600 block mb-2">GitHub (URL)</label>
                                        <input type="url" value={formData.github} onChange={e => setFormData({ ...formData, github: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-gray-800" />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between gap-3 pt-4 border-t mt-4">
                                {modalStep > 1 && (
                                    <button type="button" onClick={prevStep} className="px-6 py-2.5 border border-gray-300 rounded-xl font-medium text-gray-600 hover:bg-gray-50 transition">
                                        <ChevronLeft size={16} className="inline mr-1" /> Précédent
                                    </button>
                                )}
                                {modalStep < 4 ? (
                                    <button type="button" onClick={nextStep} className={`px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-medium hover:opacity-90 transition ${modalStep === 1 ? 'ml-auto' : ''}`}>
                                        Suivant <ChevronRight size={16} className="inline ml-1" />
                                    </button>
                                ) : (
                                    <button type="submit" disabled={saving} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-medium hover:opacity-90 transition ml-auto disabled:opacity-50 flex items-center gap-2">
                                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                        {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}