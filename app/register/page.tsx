"use client";

import React, { useState } from 'react';
import {
    User, Building2, Mail, Lock, ArrowRight,
    ChevronLeft, Sparkles, ShieldCheck,
    Eye, EyeOff, Loader2, AlertCircle, CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function RegisterPage() {
    const router = useRouter();
    const [role, setRole] = useState<'candidat' | 'recruteur'>('candidat');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [apiError, setApiError] = useState<string | null>(null);

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email requis';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email invalide';
        }

        if (!formData.password) {
            newErrors.password = 'Mot de passe requis';
        } else if (formData.password.length < 6) {
            newErrors.password = '6 caractères minimum';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
        }

        if (!acceptTerms) {
            newErrors.terms = 'Vous devez accepter les conditions générales';
        }

        setErrors(newErrors);
        setApiError(null);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setApiError(null);

        try {
            let response;
            if (role === 'candidat') {
                response = await authAPI.registerCandidate({
                    first_name: 'À',
                    last_name: 'compléter',
                    email: formData.email.trim().toLowerCase(),
                    password: formData.password,
                    age: 18,
                    location: 'À compléter',
                    job_target: 'À compléter',
                    skills: 'À compléter',
                    experiences: 'À compléter',
                    educations: 'À compléter'
                });
            } else {
                response = await authAPI.registerRecruiter({
                    email: formData.email.trim().toLowerCase(),
                    password: formData.password,
                    organization: 'À compléter',
                    sector: 'À compléter',
                    phone: 'À compléter',
                    address: 'À compléter',
                    website: null
                });
            }

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                localStorage.setItem('userRole', role);
                router.push(role === 'candidat' ? '/candidat/complete-profil' : '/recruteur/complete-profil');
            }
        } catch (err: any) {
            console.error("Erreur lors de l'inscription:", err);
            if (err.response?.data?.errors) {
                const apiErrors = err.response.data.errors;
                const newErrors: Record<string, string> = {};
                Object.keys(apiErrors).forEach(key => {
                    if (key === 'email') newErrors.email = apiErrors.email[0];
                    if (key === 'password') newErrors.password = apiErrors.password[0];
                });
                setErrors(newErrors);
            } else if (err.response?.data?.message) {
                setApiError(err.response.data.message);
            } else {
                setApiError("Erreur lors de la création du compte. Vérifiez que le backend est démarré.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
            {/* Bouton retour */}
            <Link
                href="/"
                className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-md rounded-2xl text-gray-600 font-bold text-[10px] uppercase tracking-wider hover:text-blue-600 transition-all shadow-md"
            >
                <ChevronLeft size={16} /> Retour
            </Link>

            {/* Badge inscription */}
            <div className="fixed top-6 right-6 z-50 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md">
                <Sparkles size={12} className="inline mr-1" /> Inscription
            </div>

            <div className="max-w-md w-full">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 p-6 md:p-8"
                >
                    {/* Header */}
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-xl mb-4">
                            <Sparkles size={12} className="text-blue-600" />
                            <span className="text-[8px] font-bold text-blue-600 uppercase tracking-wider">Inscription rapide</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                            Créer un compte
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Inscription en 30 secondes
                        </p>
                    </div>

                    {/* Sélecteur de rôle uniforme */}
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                        <button
                            type="button"
                            onClick={() => setRole('candidat')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                                role === 'candidat'
                                    ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-sm'
                                    : 'text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            <User size={14} /> Candidat
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('recruteur')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                                role === 'recruteur'
                                    ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-sm'
                                    : 'text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            <Building2 size={14} /> Recruteur
                        </button>
                    </div>

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {apiError && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-600 text-xs"
                            >
                                <AlertCircle size={14} /> {apiError}
                            </motion.div>
                        )}

                        {/* Email */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 ml-2 block mb-1">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className={`w-full pl-10 pr-3 py-3 bg-white border rounded-xl outline-none transition-all text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                        errors.email ? 'border-red-400' : 'border-gray-200'
                                    }`}
                                    placeholder="votre@email.com"
                                />
                            </div>
                            {errors.email && <p className="text-red-500 text-[10px] mt-1 ml-2">{errors.email}</p>}
                        </div>

                        {/* Mot de passe */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 ml-2 block mb-1">
                                Mot de passe
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className={`w-full pl-10 pr-10 py-3 bg-white border rounded-xl outline-none transition-all text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                        errors.password ? 'border-red-400' : 'border-gray-200'
                                    }`}
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-500 text-[10px] mt-1 ml-2">{errors.password}</p>}
                        </div>

                        {/* Confirmation mot de passe */}
                        <div>
                            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 ml-2 block mb-1">
                                Confirmer mot de passe
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    className={`w-full pl-10 pr-3 py-3 bg-white border rounded-xl outline-none transition-all text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                        errors.confirmPassword ? 'border-red-400' : 'border-gray-200'
                                    }`}
                                    placeholder="••••••••"
                                />
                            </div>
                            {errors.confirmPassword && <p className="text-red-500 text-[10px] mt-1 ml-2">{errors.confirmPassword}</p>}
                        </div>

                        {/* Case à cocher CGU */}
                        <div className="flex items-start gap-2 pt-2">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={acceptTerms}
                                onChange={(e) => setAcceptTerms(e.target.checked)}
                                className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="terms" className="text-xs text-gray-600">
                                J'accepte les{' '}
                                <Link href="/mentions-legales" className="text-blue-600 hover:underline" target="_blank">
                                    conditions générales
                                </Link>{' '}
                                et la{' '}
                                <Link href="/privacy" className="text-blue-600 hover:underline" target="_blank">
                                    politique de confidentialité
                                </Link>
                            </label>
                        </div>
                        {errors.terms && <p className="text-red-500 text-[10px] ml-2">{errors.terms}</p>}

                        {/* Bouton d'inscription */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-all mt-4 shadow-md"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                            {isLoading ? 'Création...' : 'Créer mon compte'}
                        </motion.button>
                    </form>

                    <p className="mt-6 text-center text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                        Déjà inscrit ? <Link href="/login" className="text-blue-600 hover:underline">Se connecter</Link>
                    </p>

                    {/* Message de complétion */}
                    <div className="mt-6 p-3 bg-blue-50 rounded-xl text-center">
                        <p className="text-[10px] text-blue-700">
                            🔒 Après inscription, vous devrez compléter votre profil pour postuler ou publier des offres.
                        </p>
                    </div>

                    {/* Liens légaux */}
                    <div className="mt-6 pt-4 border-t border-gray-100 text-center text-[9px] text-gray-400">
                        <Link href="/mentions-legales" className="hover:underline mx-1">Mentions légales</Link>
                        <span>•</span>
                        <Link href="/cookies" className="hover:underline mx-1">Cookies</Link>
                        <span>•</span>
                        <Link href="/privacy" className="hover:underline mx-1">Confidentialité</Link>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}