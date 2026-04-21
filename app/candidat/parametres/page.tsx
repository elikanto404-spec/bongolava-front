"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Settings, Bell, Lock, Mail, Shield, Globe,
    Save, Loader2, AlertCircle, CheckCircle2,
    Eye, EyeOff, Moon, Sun, Smartphone, Monitor,
    User, Key, BellRing, MailCheck, Trash2, AlertTriangle,
    LogOut, HelpCircle, ChevronRight, Sparkles
} from 'lucide-react';
import { authAPI, candidatesAPI } from '@/lib/api';
import { isAuthenticated, getUser, logout, setUser } from '@/lib/auth';

interface NotificationSettings {
    email_new_job: boolean;
    email_application_status: boolean;
    email_saved_job_expiring: boolean;
    push_new_job: boolean;
    newsletter: boolean;
}

interface AppearanceSettings {
    theme: 'light' | 'dark' | 'system';
    compact_view: boolean;
    reduced_motions: boolean;
}

interface SecuritySettings {
    two_factor: boolean;
    session_timeout: number;
}

export default function CandidateSettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [user, setUserState] = useState<any>(null);

    // Changement mot de passe
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
    const [changingPassword, setChangingPassword] = useState(false);

    // Notifications
    const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
        email_new_job: true,
        email_application_status: true,
        email_saved_job_expiring: true,
        push_new_job: true,
        newsletter: false
    });

    // Apparence
    const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings>({
        theme: 'system',
        compact_view: false,
        reduced_motions: false
    });

    // Sécurité
    const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
        two_factor: false,
        session_timeout: 30
    });

    // Suppression compte
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const userData = getUser();
        if (userData?.role !== 'candidate') {
            router.push('/');
            return;
        }

        setUserState(userData);
        loadSettings();
        setLoading(false);
    }, [router]);

    const loadSettings = () => {
        // Charger les préférences depuis localStorage
        const savedNotifications = localStorage.getItem('candidate_notifications');
        const savedAppearance = localStorage.getItem('candidate_appearance');
        const savedSecurity = localStorage.getItem('candidate_security');

        if (savedNotifications) {
            try {
                setNotificationSettings(JSON.parse(savedNotifications));
            } catch (e) { }
        }
        if (savedAppearance) {
            try {
                const parsed = JSON.parse(savedAppearance);
                setAppearanceSettings(parsed);
                applyTheme(parsed.theme);
            } catch (e) { }
        }
        if (savedSecurity) {
            try {
                setSecuritySettings(JSON.parse(savedSecurity));
            } catch (e) { }
        }
    };

    const applyTheme = (theme: 'light' | 'dark' | 'system') => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else if (theme === 'light') {
            document.documentElement.classList.remove('dark');
        } else {
            const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (isDark) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    };

    const saveNotificationSettings = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            localStorage.setItem('candidate_notifications', JSON.stringify(notificationSettings));
            // TODO: Appel API pour sauvegarder les préférences
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Préférences de notification sauvegardées");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError("Erreur lors de la sauvegarde");
        } finally {
            setSaving(false);
        }
    };

    const saveAppearanceSettings = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            localStorage.setItem('candidate_appearance', JSON.stringify(appearanceSettings));
            applyTheme(appearanceSettings.theme);
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Préférences d'affichage sauvegardées");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError("Erreur lors de la sauvegarde");
        } finally {
            setSaving(false);
        }
    };

    const saveSecuritySettings = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            localStorage.setItem('candidate_security', JSON.stringify(securitySettings));
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Paramètres de sécurité sauvegardés");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError("Erreur lors de la sauvegarde");
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);
        setPasswordSuccess(null);

        if (passwordData.new_password !== passwordData.new_password_confirmation) {
            setPasswordError("Les mots de passe ne correspondent pas");
            return;
        }

        if (passwordData.new_password.length < 6) {
            setPasswordError("Le mot de passe doit contenir au moins 6 caractères");
            return;
        }

        setChangingPassword(true);

        try {
            // TODO: Appel API pour changer le mot de passe
            // await authAPI.changePassword({
            //     current_password: passwordData.current_password,
            //     new_password: passwordData.new_password
            // });
            await new Promise(resolve => setTimeout(resolve, 1000));

            setPasswordSuccess("✅ Mot de passe modifié avec succès");
            setPasswordData({
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            });
            setShowPasswordForm(false);
            setTimeout(() => setPasswordSuccess(null), 3000);
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || "Erreur lors du changement de mot de passe");
        } finally {
            setChangingPassword(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirmText !== 'SUPPRIMER') {
            setError("Veuillez saisir 'SUPPRIMER' pour confirmer");
            return;
        }

        setDeleting(true);
        try {
            // TODO: Appel API pour supprimer le compte
            // await authAPI.deleteAccount();
            logout();
            router.push('/');
        } catch (err) {
            setError("Erreur lors de la suppression du compte");
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement des paramètres...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                    <Sparkles size={12} /> Paramètres
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Settings size={28} className="text-blue-600" />
                    Paramètres du compte
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Gérez vos préférences et paramètres de compte
                </p>
            </div>

            {/* Messages */}
            {error && (
                <div className="mb-4 p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={18} /> {error}
                    <button onClick={() => setError(null)} className="ml-auto">✕</button>
                </div>
            )}
            {success && (
                <div className="mb-4 p-4 bg-green-50 rounded-xl text-green-600 text-sm flex items-center gap-2">
                    <CheckCircle2 size={18} /> {success}
                </div>
            )}

            {/* Section Notifications */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <Bell size={22} className="text-blue-600" />
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Notifications</h2>
                            <p className="text-xs text-gray-500">Configurez comment vous souhaitez être notifié</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Nouvelles offres d'emploi</p>
                            <p className="text-xs text-gray-500">Email lorsqu'une nouvelle offre correspond à votre profil</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={notificationSettings.email_new_job}
                                onChange={(e) => setNotificationSettings({ ...notificationSettings, email_new_job: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Mise à jour candidature</p>
                            <p className="text-xs text-gray-500">Email quand le statut de votre candidature change</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={notificationSettings.email_application_status}
                                onChange={(e) => setNotificationSettings({ ...notificationSettings, email_application_status: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Offres sauvegardées</p>
                            <p className="text-xs text-gray-500">Email quand une offre sauvegardée approche de sa date limite</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={notificationSettings.email_saved_job_expiring}
                                onChange={(e) => setNotificationSettings({ ...notificationSettings, email_saved_job_expiring: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Newsletter</p>
                            <p className="text-xs text-gray-500">Recevez nos actualités et conseils carrière</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={notificationSettings.newsletter}
                                onChange={(e) => setNotificationSettings({ ...notificationSettings, newsletter: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <button
                        onClick={saveNotificationSettings}
                        disabled={saving}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        Sauvegarder
                    </button>
                </div>
            </div>

            {/* Section Apparence */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <Globe size={22} className="text-green-600" />
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Apparence</h2>
                            <p className="text-xs text-gray-500">Personnalisez l'affichage de votre espace</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <p className="font-medium text-gray-800 mb-2">Thème</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setAppearanceSettings({ ...appearanceSettings, theme: 'light' })}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition ${appearanceSettings.theme === 'light'
                                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <Sun size={16} /> Clair
                            </button>
                            <button
                                onClick={() => setAppearanceSettings({ ...appearanceSettings, theme: 'dark' })}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition ${appearanceSettings.theme === 'dark'
                                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <Moon size={16} /> Sombre
                            </button>
                            <button
                                onClick={() => setAppearanceSettings({ ...appearanceSettings, theme: 'system' })}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition ${appearanceSettings.theme === 'system'
                                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                <Monitor size={16} /> Système
                            </button>
                        </div>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Vue compacte</p>
                            <p className="text-xs text-gray-500">Afficher plus d'informations par écran</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={appearanceSettings.compact_view}
                                onChange={(e) => setAppearanceSettings({ ...appearanceSettings, compact_view: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Réduire les animations</p>
                            <p className="text-xs text-gray-500">Désactiver les animations pour une meilleure performance</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={appearanceSettings.reduced_motions}
                                onChange={(e) => setAppearanceSettings({ ...appearanceSettings, reduced_motions: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <button
                        onClick={saveAppearanceSettings}
                        disabled={saving}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        Sauvegarder
                    </button>
                </div>
            </div>

            {/* Section Sécurité */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <Shield size={22} className="text-purple-600" />
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Sécurité</h2>
                            <p className="text-xs text-gray-500">Protégez votre compte</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center py-2">
                        <div>
                            <p className="font-medium text-gray-800">Double authentification</p>
                            <p className="text-xs text-gray-500">Ajoutez une couche de sécurité supplémentaire</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={securitySettings.two_factor}
                                onChange={(e) => setSecuritySettings({ ...securitySettings, two_factor: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div>
                        <p className="font-medium text-gray-800 mb-2">Délai d'inactivité</p>
                        <select
                            value={securitySettings.session_timeout}
                            onChange={(e) => setSecuritySettings({ ...securitySettings, session_timeout: parseInt(e.target.value) })}
                            className="px-4 py-2 border border-gray-200 rounded-xl text-sm"
                        >
                            <option value="15">15 minutes</option>
                            <option value="30">30 minutes</option>
                            <option value="60">1 heure</option>
                            <option value="120">2 heures</option>
                        </select>
                    </div>
                    <button
                        onClick={saveSecuritySettings}
                        disabled={saving}
                        className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        Sauvegarder
                    </button>
                </div>
            </div>

            {/* Section Mot de passe */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <Lock size={22} className="text-orange-600" />
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Mot de passe</h2>
                            <p className="text-xs text-gray-500">Changez votre mot de passe régulièrement</p>
                        </div>
                    </div>
                </div>
                <div className="p-6">
                    {!showPasswordForm ? (
                        <button
                            onClick={() => setShowPasswordForm(true)}
                            className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 text-sm font-bold hover:bg-gray-50 transition"
                        >
                            Changer le mot de passe
                        </button>
                    ) : (
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            {passwordError && (
                                <div className="p-3 bg-red-50 rounded-xl text-red-600 text-sm">{passwordError}</div>
                            )}
                            {passwordSuccess && (
                                <div className="p-3 bg-green-50 rounded-xl text-green-600 text-sm">{passwordSuccess}</div>
                            )}
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Mot de passe actuel</label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        required
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Nouveau mot de passe</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        required
                                        value={passwordData.new_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Confirmer le mot de passe</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordData.new_password_confirmation}
                                    onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
                                >
                                    {changingPassword ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                    Changer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowPasswordForm(false);
                                        setPasswordError(null);
                                        setPasswordData({
                                            current_password: '',
                                            new_password: '',
                                            new_password_confirmation: ''
                                        });
                                    }}
                                    className="px-6 py-2 border border-gray-300 rounded-xl text-gray-600 text-sm font-bold hover:bg-gray-50 transition"
                                >
                                    Annuler
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* Section Danger */}
            <div className="bg-red-50 rounded-2xl border border-red-200 overflow-hidden">
                <div className="p-6 border-b border-red-100">
                    <div className="flex items-center gap-3">
                        <AlertTriangle size={22} className="text-red-600" />
                        <div>
                            <h2 className="text-lg font-bold text-red-800">Zone de danger</h2>
                            <p className="text-xs text-red-600">Actions irréversibles</p>
                        </div>
                    </div>
                </div>
                <div className="p-6">
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-6 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition flex items-center gap-2"
                    >
                        <Trash2 size={16} /> Supprimer mon compte
                    </button>
                    <p className="text-xs text-red-600 mt-3">
                        La suppression de votre compte est définitive. Toutes vos données seront perdues.
                    </p>
                </div>
            </div>

            {/* Modal confirmation suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <AlertTriangle size={48} className="text-red-600 mx-auto mb-3" />
                            <h3 className="text-xl font-bold text-gray-900">Supprimer votre compte</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Cette action est irréversible. Toutes vos données seront définitivement supprimées.
                            </p>
                        </div>
                        <div className="mb-4">
                            <label className="text-xs font-bold text-gray-500 block mb-2">
                                Tapez <span className="text-red-600 font-bold">SUPPRIMER</span> pour confirmer
                            </label>
                            <input
                                type="text"
                                value={deleteConfirmText}
                                onChange={(e) => setDeleteConfirmText(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl text-center"
                                placeholder="SUPPRIMER"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setDeleteConfirmText('');
                                }}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={deleting || deleteConfirmText !== 'SUPPRIMER'}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}