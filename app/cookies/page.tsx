"use client";

import React, { useState, useEffect } from 'react';
import {
    Cookie,
    ShieldCheck,
    Lock,
    Eye,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    ArrowRight,
    Globe,
    Settings,
    X,
    Info
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CookiesPage() {
    const [cookiePreferences, setCookiePreferences] = useState({
        necessary: true,
        functional: true,
        analytics: false,
        marketing: false
    });
    const [originalPreferences, setOriginalPreferences] = useState(cookiePreferences);
    const [showBanner, setShowBanner] = useState(false);
    const [saved, setSaved] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [openFaq, setOpenFaq] = useState(false);

    useEffect(() => {
        const cookiesAccepted = localStorage.getItem('cookiesAccepted');
        if (!cookiesAccepted) {
            setShowBanner(true);
        } else {
            const prefs = localStorage.getItem('cookiePreferences');
            if (prefs) {
                const parsed = JSON.parse(prefs);
                setCookiePreferences(parsed);
                setOriginalPreferences(parsed);
            }
        }
    }, []);

    // Détecter les changements
    useEffect(() => {
        const hasChanges = JSON.stringify(cookiePreferences) !== JSON.stringify(originalPreferences);
        setHasChanges(hasChanges);
    }, [cookiePreferences, originalPreferences]);

    const savePreferences = () => {
        localStorage.setItem('cookiePreferences', JSON.stringify(cookiePreferences));
        localStorage.setItem('cookiesAccepted', 'true');
        setOriginalPreferences(cookiePreferences);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        setShowBanner(false);
        setHasChanges(false);
    };

    const acceptAll = () => {
        const allTrue = {
            necessary: true,
            functional: true,
            analytics: true,
            marketing: true
        };
        setCookiePreferences(allTrue);
        setOriginalPreferences(allTrue);
        localStorage.setItem('cookiePreferences', JSON.stringify(allTrue));
        localStorage.setItem('cookiesAccepted', 'true');
        setShowBanner(false);
        setHasChanges(false);
    };

    const rejectAll = () => {
        const allFalse = {
            necessary: true,
            functional: false,
            analytics: false,
            marketing: false
        };
        setCookiePreferences(allFalse);
        setOriginalPreferences(allFalse);
        localStorage.setItem('cookiePreferences', JSON.stringify(allFalse));
        localStorage.setItem('cookiesAccepted', 'true');
        setShowBanner(false);
        setHasChanges(false);
    };

    const cookieTypes = [
        {
            id: 'necessary',
            name: 'Cookies nécessaires',
            description: 'Ces cookies sont essentiels au fonctionnement du site. Ils ne peuvent pas être désactivés.',
            icon: <Lock size={16} />,
            required: true,
            cookies: [
                { name: 'session_id', purpose: 'Gestion de session utilisateur', duration: 'Session', tooltip: 'Permet de rester connecté(e) pendant votre navigation.' },
                { name: 'csrf_token', purpose: 'Protection contre les attaques CSRF', duration: 'Session', tooltip: 'Protège vos formulaires contre les attaques de type cross-site request forgery.' }
            ]
        },
        {
            id: 'functional',
            name: 'Cookies fonctionnels',
            description: 'Ces cookies permettent d\'améliorer l\'expérience utilisateur et de mémoriser vos préférences.',
            icon: <Settings size={16} />,
            required: false,
            cookies: [
                { name: 'preferences', purpose: 'Préférences utilisateur (langue, thème)', duration: '12 mois', tooltip: 'Sauvegarde vos réglages comme le mode sombre ou la langue.' }
            ]
        },
        {
            id: 'analytics',
            name: 'Cookies analytiques',
            description: 'Ces cookies nous aident à comprendre comment les visiteurs interagissent avec le site.',
            icon: <Eye size={16} />,
            required: false,
            cookies: [
                { name: '_ga', purpose: 'Analyse du trafic Google Analytics', duration: '24 mois', tooltip: 'Utilisé pour distinguer les utilisateurs uniques.' },
                { name: '_gid', purpose: 'Identification des sessions', duration: '24 heures', tooltip: 'Permet de suivre votre activité sur le site.' }
            ]
        },
        {
            id: 'marketing',
            name: 'Cookies marketing',
            description: 'Ces cookies sont utilisés pour vous proposer des publicités pertinentes.',
            icon: <Globe size={16} />,
            required: false,
            cookies: [
                { name: '_fbp', purpose: 'Publicités Facebook', duration: '3 mois', tooltip: 'Utilisé par Facebook pour diffuser des publicités personnalisées.' },
                { name: '_gcl_au', purpose: 'Google Ads conversion', duration: '3 mois', tooltip: 'Mesure l’efficacité des campagnes Google Ads.' }
            ]
        }
    ];

    // Composant Tooltip simple
    const Tooltip = ({ text, children }: { text: string; children: React.ReactNode }) => (
        <div className="relative group inline-flex items-center">
            {children}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                {text}
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900" />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 py-12 pt-20 md:pt-24">
            {/* Bannière de consentement (identique) */}
            {showBanner && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="fixed bottom-0 left-0 right-0 z-50 bg-white shadow-2xl border-t border-gray-200 p-6 md:p-8"
                >
                    <div className="max-w-6xl mx-auto">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <Cookie size={28} className="text-blue-600" />
                                    <h3 className="text-xl font-bold text-gray-900">Gestion des cookies</h3>
                                </div>
                                <p className="text-gray-600 text-sm">
                                    Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic et personnaliser le contenu.
                                    Vous pouvez personnaliser vos préférences ci-dessous.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={rejectAll}
                                    className="px-5 py-2.5 border border-gray-300 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition"
                                >
                                    Tout refuser
                                </button>
                                <button
                                    onClick={acceptAll}
                                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl text-sm font-bold hover:opacity-90 transition shadow-md"
                                >
                                    Tout accepter
                                </button>
                                <a
                                    href="#preferences"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        document.getElementById('preferences')?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="px-5 py-2.5 bg-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-200 transition"
                                >
                                    Personnaliser
                                </a>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-4 py-2 rounded-full mb-5 shadow-md">
                        <Cookie size={14} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Politique des cookies</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
                        Gestion des <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-500">Cookies</span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Découvrez comment nous utilisons les cookies pour améliorer votre expérience sur Bongolava Jobs.
                    </p>
                </motion.div>

                {/* Message de confirmation */}
                {saved && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3"
                    >
                        <CheckCircle2 size={20} className="text-green-600" />
                        <span className="text-green-700 font-medium text-sm">Vos préférences ont été sauvegardées.</span>
                    </motion.div>
                )}

                {/* Indicateur de modifications en attente */}
                {hasChanges && (
                    <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-sm">
                        <AlertCircle size={16} />
                        Vous avez des modifications non enregistrées.
                    </div>
                )}

                {/* Section des préférences */}
                <div id="preferences" className="space-y-6 mb-10">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Settings size={24} className="text-blue-600" />
                        Personnaliser vos cookies
                    </h2>

                    <div className="space-y-4">
                        {cookieTypes.map((type) => (
                            <div key={type.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-start gap-3 flex-1">
                                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                            {type.icon}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{type.name}</h3>
                                            <p className="text-gray-500 text-sm mt-1">{type.description}</p>
                                        </div>
                                    </div>
                                    <div className="shrink-0">
                                        {type.required ? (
                                            <span className="px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold">
                                                Toujours actifs
                                            </span>
                                        ) : (
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={cookiePreferences[type.id as keyof typeof cookiePreferences]}
                                                    onChange={(e) => setCookiePreferences({
                                                        ...cookiePreferences,
                                                        [type.id]: e.target.checked
                                                    })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                <span className="ml-3 text-sm font-medium text-gray-700">
                                                    {cookiePreferences[type.id as keyof typeof cookiePreferences] ? 'Activé' : 'Désactivé'}
                                                </span>
                                            </label>
                                        )}
                                    </div>
                                </div>

                                {/* Détail des cookies avec tooltip */}
                                <div className="border-t border-gray-100 bg-gray-50/50 p-4">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Cookies concernés :</p>
                                    <div className="space-y-3">
                                        {type.cookies.map((cookie, i) => (
                                            <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
                                                <div className="flex items-center gap-1">
                                                    <span className="font-mono text-xs text-gray-600">{cookie.name}</span>
                                                    <Tooltip text={cookie.tooltip}>
                                                        <Info size={12} className="text-gray-400 cursor-help hover:text-blue-500 transition" />
                                                    </Tooltip>
                                                </div>
                                                <span className="text-gray-500 text-xs flex-1">{cookie.purpose}</span>
                                                <span className="text-gray-400 text-[10px] whitespace-nowrap">{cookie.duration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-4 justify-end pt-4">
                        <button
                            onClick={rejectAll}
                            className="px-6 py-3 border border-gray-300 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition"
                        >
                            Tout refuser
                        </button>
                        <button
                            onClick={savePreferences}
                            className={`px-6 py-3 rounded-xl text-sm font-bold transition shadow-md ${
                                hasChanges
                                    ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white animate-pulse'
                                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            }`}
                            disabled={!hasChanges}
                        >
                            Enregistrer mes préférences
                        </button>
                    </div>
                </div>

                {/* Section explicative en accordéon */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <button
                        onClick={() => setOpenFaq(!openFaq)}
                        className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition"
                    >
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={22} className="text-green-600" />
                            <h2 className="text-xl font-bold text-gray-900">Qu'est-ce qu'un cookie ?</h2>
                        </div>
                        <ArrowRight size={18} className={`transform transition-transform duration-200 ${openFaq ? 'rotate-90' : ''}`} />
                    </button>
                    {openFaq && (
                        <div className="p-5 pt-0 border-t border-gray-100">
                            <p className="text-gray-600 text-sm leading-relaxed mb-4">
                                Un cookie est un petit fichier texte déposé sur votre ordinateur, tablette ou smartphone lors de la visite d'un site web.
                                Il permet de conserver des informations sur votre navigation et d'améliorer votre expérience.
                            </p>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 size={16} className="text-green-500 mt-0.5" />
                                    <span className="text-gray-600 text-sm">Cookies strictement nécessaires : toujours actifs</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 size={16} className="text-green-500 mt-0.5" />
                                    <span className="text-gray-600 text-sm">Cookies fonctionnels : amélioration de l'expérience</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 size={16} className="text-green-500 mt-0.5" />
                                    <span className="text-gray-600 text-sm">Cookies analytiques : statistiques anonymes</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 size={16} className="text-green-500 mt-0.5" />
                                    <span className="text-gray-600 text-sm">Cookies marketing : publicités ciblées</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Liens utiles */}
                <div className="mt-8 text-center">
                    <Link href="/mentions-legales" className="text-blue-600 text-sm hover:underline mx-3">
                        Mentions légales
                    </Link>
                    <Link href="/privacy" className="text-blue-600 text-sm hover:underline mx-3">
                        Politique de confidentialité
                    </Link>
                </div>
            </div>
        </div>
    );
}