"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Building2, Phone, MapPin, Globe,
    CheckCircle2, Loader2, AlertCircle,
    Save, Edit2, X, Camera, ChevronLeft,
    Briefcase, Calendar
} from 'lucide-react';
import { recruitersAPI } from '@/lib/api';
import { isAuthenticated, getUser, logout } from '@/lib/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface RecruiterProfile {
    id: number;
    user_id: number;
    organization: string;
    sector: string;
    phone: string;
    address: string;
    website: string | null;
    logo_path: string | null;
    created_at: string;
    updated_at: string;
}

export default function RecruiterProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [profile, setProfile] = useState<RecruiterProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        organization: '',
        sector: '',
        phone: '',
        address: '',
        website: ''
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getUser();
        if (user?.role !== 'recruiter') {
            router.push('/');
            return;
        }

        fetchProfile();
    }, [router]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await recruitersAPI.getMyProfile();
            const data = response.data;
            setProfile(data);
            setFormData({
                organization: data.organization || '',
                sector: data.sector || '',
                phone: data.phone || '',
                address: data.address || '',
                website: data.website || ''
            });
            if (data.logo_path) {
                setLogoPreview(data.logo_path.startsWith('http')
                    ? data.logo_path
                    : `${API_BASE_URL}/storage/${data.logo_path}`);
            }
            setError(null);
        } catch (err: any) {
            console.error("Erreur:", err);
            if (err.response?.status === 401) {
                logout();
                router.push('/login');
            } else {
                setError("Impossible de charger votre profil. Vérifiez votre connexion.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        if (!formData.organization.trim()) {
            setError("Le nom de l'organisation est requis");
            setSaving(false);
            return;
        }
        if (!formData.phone.trim()) {
            setError("Le numéro de téléphone est requis");
            setSaving(false);
            return;
        }
        if (!formData.address.trim()) {
            setError("L'adresse est requise");
            setSaving(false);
            return;
        }

        try {
            await recruitersAPI.updateMyProfile({
                organization: formData.organization,
                sector: formData.sector,
                phone: formData.phone,
                address: formData.address,
                website: formData.website || null
            });
            setSuccess("Profil mis à jour avec succès !");
            setIsEditing(false);
            await fetchProfile();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            console.error("Erreur:", err);
            const errorMsg = err.response?.data?.message || "Erreur lors de la mise à jour";
            setError(errorMsg);
        } finally {
            setSaving(false);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setError("Format d'image non supporté. Utilisez JPG, PNG, GIF ou WEBP");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image trop volumineuse (max 2MB)");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => setLogoPreview(reader.result as string);
        reader.readAsDataURL(file);

        setUploadingLogo(true);
        setError(null);
        setSuccess(null);

        const formData = new FormData();
        formData.append('logo', file);

        try {
            const response = await recruitersAPI.uploadLogo(formData);
            console.log("Upload succès:", response.data);
            setSuccess("Logo mis à jour avec succès !");

            const profileResponse = await recruitersAPI.getMyProfile();
            setProfile(profileResponse.data);
            if (profileResponse.data.logo_path) {
                setLogoPreview(profileResponse.data.logo_path.startsWith('http')
                    ? profileResponse.data.logo_path
                    : `${API_BASE_URL}/storage/${profileResponse.data.logo_path}`);
            }
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            console.error("Erreur upload:", err);
            const errorMsg = err.response?.data?.errors?.logo?.[0] ||
                err.response?.data?.message ||
                "Erreur lors de l'upload du logo";
            setError(errorMsg);
            if (profile?.logo_path) {
                setLogoPreview(profile.logo_path.startsWith('http')
                    ? profile.logo_path
                    : `${API_BASE_URL}/storage/${profile.logo_path}`);
            } else {
                setLogoPreview(null);
            }
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleCancelEdit = () => {
        if (profile) {
            setFormData({
                organization: profile.organization || '',
                sector: profile.sector || '',
                phone: profile.phone || '',
                address: profile.address || '',
                website: profile.website || ''
            });
        }
        setIsEditing(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">Chargement du profil...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto">
                {/* Retour */}
                <div className="mb-6">
                    <Link href="/recruteur" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 transition text-sm">
                        <ChevronLeft size={18} />
                        Retour au tableau de bord
                    </Link>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-3">
                        <AlertCircle size={18} />
                        {error}
                        <button onClick={() => setError(null)} className="ml-auto"><X size={16} /></button>
                    </div>
                )}
                {success && (
                    <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-600 text-sm flex items-center gap-3">
                        <CheckCircle2 size={18} />
                        {success}
                        <button onClick={() => setSuccess(null)} className="ml-auto"><X size={16} /></button>
                    </div>
                )}

                {/* Carte profil */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* En-tête avec logo et infos principales */}
                    <div className="p-6 border-b border-gray-100">
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            {/* Logo */}
                            <div className="relative group">
                                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Logo"
                                            className="w-full h-full object-cover"
                                            onError={() => setLogoPreview(null)}
                                        />
                                    ) : (
                                        <Building2 size={40} className="text-gray-400" />
                                    )}
                                </div>
                                <button
                                    onClick={() => logoInputRef.current?.click()}
                                    disabled={uploadingLogo}
                                    className="absolute bottom-1 right-1 bg-white p-1.5 rounded-full shadow-md border border-gray-200 hover:bg-gray-50 transition disabled:opacity-50"
                                >
                                    {uploadingLogo ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                                </button>
                                <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                                    onChange={handleLogoUpload}
                                    className="hidden"
                                />
                            </div>

                            {/* Nom et secteur */}
                            <div className="flex-1 text-center sm:text-left">
                                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                                    {profile?.organization || "Mon entreprise"}
                                </h1>
                                {profile?.sector && (
                                    <p className="text-gray-500 text-sm mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                                        <Briefcase size={14} />
                                        {profile.sector}
                                    </p>
                                )}
                                <p className="text-xs text-gray-400 mt-2 flex items-center justify-center sm:justify-start gap-1">
                                    <Calendar size={12} />
                                    Membre depuis {profile?.created_at
                                        ? new Date(profile.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
                                        : '—'}
                                </p>
                            </div>

                            {/* Boutons d'action */}
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-gray-700 text-sm font-medium hover:bg-gray-200 transition"
                                >
                                    <Edit2 size={14} />
                                    Modifier
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleCancelEdit}
                                        className="px-4 py-2 border border-gray-300 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={saving}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                                    >
                                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                        {saving ? 'Enregistrement...' : 'Enregistrer'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Corps du profil */}
                    <div className="p-6">
                        {!isEditing ? (
                            <div className="space-y-5">
                                <InfoRow icon={<Phone size={16} />} label="Téléphone" value={profile?.phone} />
                                <InfoRow icon={<MapPin size={16} />} label="Adresse" value={profile?.address} />
                                <InfoRow icon={<Globe size={16} />} label="Site web" value={profile?.website} isLink />
                            </div>
                        ) : (
                            <form className="space-y-5">
                                <FormField label="Nom de l'organisation" required>
                                    <input
                                        type="text"
                                        value={formData.organization}
                                        onChange={e => setFormData({ ...formData, organization: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </FormField>
                                <FormField label="Secteur d'activité">
                                    <input
                                        type="text"
                                        value={formData.sector}
                                        onChange={e => setFormData({ ...formData, sector: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Ex: Technologies, Agriculture..."
                                    />
                                </FormField>
                                <FormField label="Téléphone" required>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="034 00 000 00"
                                    />
                                </FormField>
                                <FormField label="Adresse" required>
                                    <input
                                        type="text"
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Tsiroanomandidy, Bongolava"
                                    />
                                </FormField>
                                <FormField label="Site web">
                                    <input
                                        type="url"
                                        value={formData.website}
                                        onChange={e => setFormData({ ...formData, website: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="https://..."
                                    />
                                </FormField>
                            </form>
                        )}
                    </div>
                </div>

                {/* Actions supplémentaires */}
                <div className="mt-6 flex justify-center">
                    <Link href="/recruteur/offres/nouvelle">
                        <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2">
                            <Briefcase size={14} />
                            Publier une offre
                        </button>
                    </Link>
                </div>

                {/* Note discrète */}
                <p className="text-center text-xs text-gray-400 mt-6">
                    Les informations de votre profil sont visibles par les candidats
                </p>
            </div>
        </div>
    );
}

// Composants d'affichage réutilisables
const InfoRow = ({ icon, label, value, isLink }: { icon: React.ReactNode; label: string; value?: string | null; isLink?: boolean }) => (
    <div className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-0">
        <div className="text-gray-400 mt-0.5">{icon}</div>
        <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-0.5">{label}</p>
            {value ? (
                isLink ? (
                    <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm break-all hover:underline">
                        {value}
                    </a>
                ) : (
                    <p className="text-gray-900 text-sm break-words">{value}</p>
                )
            ) : (
                <p className="text-gray-400 text-sm italic">Non renseigné</p>
            )}
        </div>
    </div>
);

const FormField = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);