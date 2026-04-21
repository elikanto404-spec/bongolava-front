"use client";

import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    Lock,
    Eye,
    Database,
    Mail,
    Phone,
    MapPin,
    FileText,
    CheckCircle2,
    Sparkles,
    AlertTriangle,
    Clock,
    Users,
    Building2,
    Server,
    Globe,
    ArrowRight,
    ArrowUp
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function PrivacyPage() {
    const [showScrollTop, setShowScrollTop] = useState(false);
    const lastUpdate = "Avril 2026";

    useEffect(() => {
        const handleScroll = () => setShowScrollTop(window.scrollY > 300);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const sections = [
        {
            id: "collecte",
            icon: <Database size={20} />,
            title: "Collecte des données",
            color: "from-blue-500 to-blue-600",
            bgColor: "bg-blue-50",
            content: {
                description: "Nous collectons uniquement les données nécessaires au fonctionnement de la plateforme et à la mise en relation entre candidats et recruteurs.",
                items: [
                    { label: "Candidats", value: "Nom, prénom, email, téléphone, localisation, CV, expériences, compétences" },
                    { label: "Recruteurs", value: "Nom de l'organisation, email, téléphone, adresse, secteur d'activité" },
                    { label: "Données techniques", value: "Adresse IP, type de navigateur, pages visitées (anonymisées)" }
                ]
            }
        },
        {
            id: "finalite",
            icon: <Eye size={20} />,
            title: "Finalité du traitement",
            color: "from-green-500 to-emerald-600",
            bgColor: "bg-green-50",
            content: {
                description: "Vos données sont utilisées exclusivement pour :",
                items: [
                    { label: "Mise en relation", value: "Permettre aux recruteurs de consulter votre profil et vous contacter" },
                    { label: "Publication d'offres", value: "Diffuser vos offres d'emploi et recevoir des candidatures" },
                    { label: "Amélioration du service", value: "Analyser l'utilisation de la plateforme pour l'optimiser" },
                    { label: "Communications", value: "Vous informer des nouvelles offres et événements (avec votre consentement)" }
                ],
                note: "Aucune revente de données à des tiers n'est pratiquée."
            }
        },
        {
            id: "protection",
            icon: <Lock size={20} />,
            title: "Protection des données",
            color: "from-purple-500 to-purple-600",
            bgColor: "bg-purple-50",
            content: {
                description: "Nous mettons en œuvre des mesures de sécurité avancées pour protéger vos données :",
                items: [
                    { label: "Chiffrement SSL/TLS", value: "Toutes les connexions sont sécurisées par HTTPS (cadenas visible dans votre navigateur)." },
                    { label: "Hachage des mots de passe", value: "Les mots de passe sont hachés (non lisibles par nos équipes)." },
                    { label: "Accès restreint", value: "Seuls les administrateurs autorisés ont accès aux données." },
                    { label: "Sauvegardes", value: "Sauvegardes quotidiennes chiffrées." },
                    { label: "Audits réguliers", value: "Contrôles de sécurité réguliers." }
                ]
            }
        },
        {
            id: "conservation",
            icon: <Clock size={20} />,
            title: "Durée de conservation",
            color: "from-red-500 to-rose-600",
            bgColor: "bg-red-50",
            content: {
                description: "Vos données sont conservées pour une durée limitée :",
                items: [
                    { label: "Comptes actifs", value: "Tant que votre compte est actif." },
                    { label: "Comptes inactifs", value: "3 ans après la dernière connexion (suppression automatique)." },
                    { label: "Candidatures", value: "2 ans après la clôture de l'offre." },
                    { label: "Messages", value: "1 an après la fin de la relation." }
                ],
                note: "Passé ces délais, vos données sont anonymisées ou supprimées définitivement."
            }
        },
        {
            id: "transfert",
            icon: <Globe size={20} />,
            title: "Partage et transfert des données",
            color: "from-indigo-500 to-indigo-600",
            bgColor: "bg-indigo-50",
            content: {
                description: "Vos données ne sont jamais vendues. Elles sont partagées uniquement dans les cas suivants :",
                items: [
                    { label: "Recruteurs", value: "Votre profil est visible par les recruteurs lorsque vous postulez ou rendez votre profil public." },
                    { label: "Prestataires techniques", value: "Hébergement (Vercel, AWS), analyse anonymisée." },
                    { label: "Obligations légales", value: "Sur réquisition judiciaire." }
                ],
                note: "Les données ne sont pas transférées hors de Madagascar sans votre consentement explicite."
            }
        },
        {
            id: "droits",
            icon: <ShieldCheck size={20} />,
            title: "Vos droits",
            color: "from-orange-500 to-amber-600",
            bgColor: "bg-orange-50",
            content: {
                description: "Conformément au RGPD, vous disposez des droits suivants. Vous pouvez les exercer directement depuis votre espace personnel ou en nous contactant.",
                items: [
                    { label: "Droit d'accès", value: "Consultez vos données dans votre tableau de bord." },
                    { label: "Droit de rectification", value: "Modifiez vos informations à tout moment." },
                    { label: "Droit à l'effacement", value: "Supprimez votre compte (option disponible dans les paramètres)." },
                    { label: "Droit à la portabilité", value: "Récupérez vos données (export JSON/PDF)." },
                    { label: "Droit d'opposition", value: "Refusez certains traitements (ex : emails marketing)." }
                ],
                action: {
                    text: "Accéder à mon espace personnel",
                    href: "/dashboard",
                    icon: <ArrowRight size={14} />
                }
            }
        },
        {
            id: "cookies",
            icon: <Server size={20} />,
            title: "Cookies",
            color: "from-teal-500 to-teal-600",
            bgColor: "bg-teal-50",
            content: {
                description: "Nous utilisons des cookies pour améliorer votre expérience. Vous pouvez paramétrer vos préférences sur notre page dédiée.",
                items: [
                    { label: "Cookies essentiels", value: "Nécessaires au fonctionnement du site (session, authentification)." },
                    { label: "Cookies fonctionnels", value: "Mémorisent vos préférences (thème, langue)." },
                    { label: "Cookies analytiques", value: "Mesurent l'audience du site (anonymisés, désactivables)." }
                ],
                link: { text: "Gérer mes cookies", href: "/cookies" }
            }
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 pt-20 md:pt-24">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-4 py-2 rounded-full mb-5 shadow-md">
                        <ShieldCheck size={14} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Confidentialité & RGPD</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
                        Politique de <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-500">Confidentialité</span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        La protection de vos données personnelles est notre priorité. Découvrez comment nous les collectons, utilisons et protégeons.
                    </p>
                    <div className="mt-4 text-xs text-gray-400">
                        Dernière mise à jour : {lastUpdate}
                    </div>
                </motion.div>

                {/* Navigation rapide sticky */}
                <div className="sticky top-20 z-20 mb-8 bg-white rounded-xl shadow-sm border border-gray-100 p-3">
                    <div className="flex flex-wrap gap-2 justify-center">
                        {sections.map(section => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:bg-gray-100 transition"
                            >
                                {section.title}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Sections */}
                <div className="space-y-6">
                    {sections.map((section, idx) => (
                        <motion.section
                            key={section.id}
                            id={section.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm scroll-mt-24"
                        >
                            <div className={`flex items-center gap-3 p-5 ${section.bgColor} border-b border-gray-100`}>
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} text-white flex items-center justify-center shadow-sm`}>
                                    {section.icon}
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">{section.title}</h2>
                            </div>
                            <div className="p-5 space-y-4">
                                <p className="text-gray-600 text-sm leading-relaxed">{section.content.description}</p>
                                <div className="space-y-3">
                                    {section.content.items.map((item, i) => (
                                        <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                                            <CheckCircle2 size={14} className="text-green-500 mt-0.5 shrink-0" />
                                            <div>
                                                <span className="font-bold text-gray-800 text-xs">{item.label}</span>
                                                <p className="text-gray-500 text-xs mt-0.5">{item.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {section.content.note && (
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <p className="text-blue-700 text-xs italic">{section.content.note}</p>
                                    </div>
                                )}
                                {section.content.action && (
                                    <Link href={section.content.action.href}>
                                        <button className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition">
                                            {section.content.action.text} {section.content.action.icon}
                                        </button>
                                    </Link>
                                )}
                                {section.content.link && (
                                    <Link href={section.content.link.href}>
                                        <button className="inline-flex items-center gap-1 text-blue-600 text-xs font-bold hover:underline">
                                            {section.content.link.text} <ArrowRight size={12} />
                                        </button>
                                    </Link>
                                )}
                            </div>
                        </motion.section>
                    ))}
                </div>

                {/* Contact DPO */}
                <div className="mt-10 p-6 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 rounded-full text-white text-[9px] font-bold uppercase tracking-wider mb-4">
                        <ShieldCheck size={12} /> Délégué à la Protection des Données
                    </div>
                    <h3 className="text-xl font-bold mb-2">Besoin d'aide ?</h3>
                    <p className="text-white/80 text-sm mb-4">
                        Pour toute question relative à vos données personnelles ou pour exercer vos droits :
                    </p>
                    <div className="flex flex-wrap justify-center gap-4 text-sm">
                        <span className="flex items-center gap-2"><Mail size={14} /> dpo@bongolavajobs.mg</span>
                        <span className="flex items-center gap-2"><Phone size={14} /> +261 34 49 000 00</span>
                        <span className="flex items-center gap-2"><MapPin size={14} /> Tsiroanomandidy, Bongolava</span>
                    </div>
                </div>

                {/* Liens utiles */}
                <div className="mt-8 text-center">
                    <Link href="/mentions-legales" className="text-blue-600 text-sm hover:underline mx-3">
                        Mentions légales
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link href="/cookies" className="text-blue-600 text-sm hover:underline mx-3">
                        Politique des cookies
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link href="/cgv" className="text-blue-600 text-sm hover:underline mx-3">
                        Conditions générales
                    </Link>
                </div>

                {/* Copyright */}
                <div className="mt-8 text-center text-[10px] text-gray-400">
                    © {new Date().getFullYear()} Bongolava Jobs. Tous droits réservés.
                </div>
            </div>

            {/* Bouton retour en haut */}
            {showScrollTop && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-6 right-6 z-50 w-10 h-10 bg-white rounded-full shadow-lg border border-gray-200 flex items-center justify-center text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300"
                    aria-label="Retour en haut"
                >
                    <ArrowUp size={18} />
                </button>
            )}
        </div>
    );
}