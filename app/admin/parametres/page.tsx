"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Settings, Globe, Shield, Bell, Mail, Database,
    Save, Loader2, AlertCircle, CheckCircle2,
    Sparkles, Monitor, Moon, Sun, Smartphone,
    Users, Briefcase, Calendar, DollarSign,
    Lock, Key, Eye, EyeOff, X
} from 'lucide-react';
import { isAuthenticated, getUser } from '@/lib/auth';

interface GeneralSettings {
    site_name: string;
    site_description: string;
    contact_email: string;
    contact_phone: string;
    address: string;
    region_focus: string;
}

interface ModuleSettings {
    jobs_enabled: boolean;
    candidates_enabled: boolean;
    events_enabled: boolean;
    chatbot_enabled: boolean;
}

interface SecuritySettings {
    require_email_verification: boolean;
    max_login_attempts: number;
    session_timeout: number;
    maintenance_mode: boolean;
}

export default function AdminSettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'general' | 'modules' | 'security'>('general');

    // Paramètres généraux
    const [generalSettings, setGeneralSettings] = useState<GeneralSettings>({
        site_name: 'Bongolava Jobs',
        site_description: 'Plateforme d\'emploi pour la région Bongolava à Madagascar',
        contact_email: 'contact@bongolavajobs.mg',
        contact_phone: '+261 34 49 000 00',
        address: 'Tsiroanomandidy, Région Bongolava, Madagascar',
        region_focus: 'Bongolava (118)'
    });

    // Modules
    const [moduleSettings, setModuleSettings] = useState<ModuleSettings>({
        jobs_enabled: true,
        candidates_enabled: true,
        events_enabled: true,
        chatbot_enabled: true
    });

    // Sécurité
    const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
        require_email_verification: true,
        max_login_attempts: 5,
        session_timeout: 30,
        maintenance_mode: false
    });

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }
        const user = getUser();
        if (user?.role !== 'admin') {
            router.push('/');
            return;
        }
        loadSettings();
        setLoading(false);
    }, [router]);

    const loadSettings = () => {
        // Charger les préférences depuis localStorage
        const savedGeneral = localStorage.getItem('admin_general_settings');
        const savedModules = localStorage.getItem('admin_module_settings');
        const savedSecurity = localStorage.getItem('admin_security_settings');

        if (savedGeneral) {
            try {
                setGeneralSettings(JSON.parse(savedGeneral));
            } catch (e) { }
        }
        if (savedModules) {
            try {
                setModuleSettings(JSON.parse(savedModules));
            } catch (e) { }
        }
        if (savedSecurity) {
            try {
                setSecuritySettings(JSON.parse(savedSecurity));
            } catch (e) { }
        }
    };

    const saveGeneralSettings = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            localStorage.setItem('admin_general_settings', JSON.stringify(generalSettings));
            // TODO: Appel API pour sauvegarder
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Paramètres généraux sauvegardés");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError("Erreur lors de la sauvegarde");
        } finally {
            setSaving(false);
        }
    };

    const saveModuleSettings = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            localStorage.setItem('admin_module_settings', JSON.stringify(moduleSettings));
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Configuration des modules sauvegardée");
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
            localStorage.setItem('admin_security_settings', JSON.stringify(securitySettings));
            await new Promise(resolve => setTimeout(resolve, 500));
            setSuccess("✅ Paramètres de sécurité sauvegardés");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError("Erreur lors de la sauvegarde");
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: 'general', label: 'Général', icon: Settings },
        { id: 'modules', label: 'Modules', icon: Globe },
        { id: 'security', label: 'Sécurité', icon: Shield }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des paramètres...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Configuration
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black italic uppercase text-slate-900 tracking-tighter">
                        Paramètres
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Configurez les paramètres de la plateforme</p>
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-600 text-sm">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">
                        <X size={16} />
                    </button>
                </div>
            )}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 text-green-600 text-sm">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-black text-[10px] uppercase tracking-wider transition ${isActive
                                    ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                    : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            <Icon size={14} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Contenu Général */}
            {activeTab === 'general' && (
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                Nom du site
                            </label>
                            <input
                                type="text"
                                value={generalSettings.site_name}
                                onChange={(e) => setGeneralSettings({ ...generalSettings, site_name: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                Description du site
                            </label>
                            <textarea
                                rows={3}
                                value={generalSettings.site_description}
                                onChange={(e) => setGeneralSettings({ ...generalSettings, site_description: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                    Email de contact
                                </label>
                                <input
                                    type="email"
                                    value={generalSettings.contact_email}
                                    onChange={(e) => setGeneralSettings({ ...generalSettings, contact_email: e.target.value })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                    Téléphone de contact
                                </label>
                                <input
                                    type="text"
                                    value={generalSettings.contact_phone}
                                    onChange={(e) => setGeneralSettings({ ...generalSettings, contact_phone: e.target.value })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                Adresse
                            </label>
                            <input
                                type="text"
                                value={generalSettings.address}
                                onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                                Région ciblée
                            </label>
                            <input
                                type="text"
                                value={generalSettings.region_focus}
                                onChange={(e) => setGeneralSettings({ ...generalSettings, region_focus: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                    </div>
                    <button
                        onClick={saveGeneralSettings}
                        disabled={saving}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                    >
                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Sauvegarder les modifications
                    </button>
                </div>
            )}

            {/* Contenu Modules */}
            {activeTab === 'modules' && (
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Briefcase size={16} className="text-blue-600" />
                                    Module Offres d'emploi
                                </p>
                                <p className="text-[9px] text-slate-400">Activer/désactiver la publication des offres</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={moduleSettings.jobs_enabled}
                                    onChange={(e) => setModuleSettings({ ...moduleSettings, jobs_enabled: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Users size={16} className="text-green-600" />
                                    Module Annuaire talents
                                </p>
                                <p className="text-[9px] text-slate-400">Activer/désactiver l'annuaire des candidats</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={moduleSettings.candidates_enabled}
                                    onChange={(e) => setModuleSettings({ ...moduleSettings, candidates_enabled: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Calendar size={16} className="text-orange-600" />
                                    Module Événements
                                </p>
                                <p className="text-[9px] text-slate-400">Activer/désactiver les événements</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={moduleSettings.events_enabled}
                                    onChange={(e) => setModuleSettings({ ...moduleSettings, events_enabled: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div className="flex justify-between items-center py-3">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Sparkles size={16} className="text-purple-600" />
                                    Assistant IA (ChatBot)
                                </p>
                                <p className="text-[9px] text-slate-400">Activer/désactiver le chatbot</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={moduleSettings.chatbot_enabled}
                                    onChange={(e) => setModuleSettings({ ...moduleSettings, chatbot_enabled: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                    <button
                        onClick={saveModuleSettings}
                        disabled={saving}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                    >
                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Sauvegarder la configuration
                    </button>
                </div>
            )}

            {/* Contenu Sécurité */}
            {activeTab === 'security' && (
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Mail size={16} className="text-blue-600" />
                                    Vérification email obligatoire
                                </p>
                                <p className="text-[9px] text-slate-400">Les utilisateurs doivent vérifier leur email</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={securitySettings.require_email_verification}
                                    onChange={(e) => setSecuritySettings({ ...securitySettings, require_email_verification: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                            <div>
                                <p className="font-bold text-slate-800 flex items-center gap-2">
                                    <Lock size={16} className="text-red-600" />
                                    Mode maintenance
                                </p>
                                <p className="text-[9px] text-slate-400">Rendre le site inaccessible aux utilisateurs</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={securitySettings.maintenance_mode}
                                    onChange={(e) => setSecuritySettings({ ...securitySettings, maintenance_mode: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">
                                Tentatives de connexion max
                            </label>
                            <select
                                value={securitySettings.max_login_attempts}
                                onChange={(e) => setSecuritySettings({ ...securitySettings, max_login_attempts: parseInt(e.target.value) })}
                                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                            >
                                <option value="3">3 tentatives</option>
                                <option value="5">5 tentatives</option>
                                <option value="10">10 tentatives</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">
                                Durée de session (minutes)
                            </label>
                            <select
                                value={securitySettings.session_timeout}
                                onChange={(e) => setSecuritySettings({ ...securitySettings, session_timeout: parseInt(e.target.value) })}
                                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                            >
                                <option value="15">15 minutes</option>
                                <option value="30">30 minutes</option>
                                <option value="60">1 heure</option>
                                <option value="120">2 heures</option>
                            </select>
                        </div>
                    </div>
                    <button
                        onClick={saveSecuritySettings}
                        disabled={saving}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                    >
                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Sauvegarder les paramètres
                    </button>
                </div>
            )}
        </div>
    );
}