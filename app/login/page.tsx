"use client";

import React, { useState, useEffect } from 'react';
import {
    Mail, Lock, ArrowRight, Sparkles,
    ChevronLeft, Eye, EyeOff, AlertCircle, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { authAPI } from '@/lib/api';

export default function LoginPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            router.push('/');
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Veuillez remplir tous les champs');
            return;
        }

        if (!email.includes('@')) {
            setError('Email invalide');
            return;
        }

        setIsLoading(true);

        try {
            const response = await authAPI.login({ email, password });

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));

                // Redirection selon le rôle
                const role = response.data.user.role;
                if (role === 'admin') {
                    router.push('/admin');
                } else if (role === 'recruiter') {
                    router.push('/recruteur');
                } else {
                    router.push('/candidat/dashboard');
                }
            }
        } catch (err: any) {
            console.error("Erreur de connexion:", err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Email ou mot de passe incorrect');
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

            {/* Badge connexion */}
            <div className="fixed top-6 right-6 z-50 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md">
                <Sparkles size={12} className="inline mr-1" /> Connexion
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
                            <span className="text-[8px] font-bold text-blue-600 uppercase tracking-wider">Accès sécurisé</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                            Bienvenue
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Connectez-vous à votre espace (candidat ou recruteur)
                        </p>
                    </div>

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-600 text-xs"
                            >
                                <AlertCircle size={14} /> {error}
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
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-3 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-gray-800 placeholder:text-gray-400 text-sm"
                                    placeholder="votre@email.com"
                                    required
                                />
                            </div>
                        </div>

                        {/* Mot de passe */}
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 ml-2">
                                    Mot de passe
                                </label>
                                <button
                                    type="button"
                                    className="text-[9px] font-bold text-blue-600 hover:underline"
                                >
                                    Mot de passe oublié ?
                                </button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-10 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-gray-800 placeholder:text-gray-400 text-sm"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Bouton de connexion */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-50 shadow-md"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                            {isLoading ? 'Connexion...' : 'Se connecter'}
                        </motion.button>
                    </form>

                    {/* Lien d'inscription */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-400 text-[10px]">
                            Nouveau sur Bongolava Jobs ?
                        </p>
                        <Link
                            href="/register"
                            className="inline-block mt-1 text-blue-600 font-bold text-sm hover:underline"
                        >
                            Créer un compte gratuitement →
                        </Link>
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