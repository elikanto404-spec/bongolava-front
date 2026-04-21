"use client";

import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    Lock,
    Scale,
    FileText,
    EyeOff,
    Server,
    ChevronRight,
    Sparkles,
    Globe,
    Mail,
    Phone,
    Calendar,
    Award,
    CheckCircle2,
    AlertTriangle,
    BookOpen,
    Clock,
    Users,
    Building2,
    Database,
    Cookie,
    Printer,
    Download,
    ExternalLink,
    Heart,
    Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

// --- DONNÉES DES SECTIONS LÉGALES ---
const LEGAL_SECTIONS = [
    {
        id: "editeur",
        icon: <Scale className="text-blue-600" />,
        title: "Édition du site",
        color: "from-blue-500 to-blue-600",
        bgColor: "bg-blue-50",
        content: {
            description: "Le site Bongolava Jobs est édité par l'initiative technologique régionale dédiée à l'emploi dans le Bongolava.",
            details: [
                { label: "Responsable légal", value: "Jean de Dieu Rakotoarisoa" },
                { label: "Statut juridique", value: "Association à but non lucratif" },
                { label: "Siège social", value: "Lot II A 123, Tsiroanomandidy, Madagascar" },
                { label: "NIF", value: "2001 1234567" },
                { label: "STAT", value: "85 123 456 789" },
                { label: "Contact", value: "contact@bongolavajobs.mg", isLink: true, linkType: "mail" },
                { label: "Téléphone", value: "+261 34 49 000 00", isLink: true, linkType: "tel" }
            ]
        }
    },
    {
        id: "rgpd",
        icon: <Lock className="text-green-600" />,
        title: "Protection des Données (RGPD)",
        color: "from-green-500 to-emerald-600",
        bgColor: "bg-green-50",
        content: {
            description: "Vos données sont protégées par le cadre réglementaire de protection de la vie privée. Consultez notre <a href='/privacy' class='text-blue-600 hover:underline'>Politique de confidentialité</a> pour plus de détails.",
            highlights: [
                { title: "Sécurité des mots de passe", description: "Hachage complexe des mots de passe, aucune donnée sensible stockée en clair." },
                { title: "Droit d'accès et de suppression", description: "Vous pouvez modifier ou supprimer vos données depuis votre espace personnel." },
                { title: "Durée de conservation", description: "Données conservées 3 ans après dernière connexion." },
                { title: "Non-transfert des données", description: "Aucun transfert de données hors de Madagascar sans consentement." }
            ]
        }
    },
    {
        id: "hebergement",
        icon: <Server className="text-orange-600" />,
        title: "Hébergement",
        color: "from-orange-500 to-amber-600",
        bgColor: "bg-orange-50",
        content: {
            description: "La plateforme est hébergée sur des infrastructures sécurisées garantissant disponibilité et performance.",
            details: [
                { label: "Hébergeur", value: "Vercel Inc." },
                { label: "Adresse", value: "340 S Lemon Ave #4133, Walnut, CA 91789, USA" },
                { label: "Infrastructure", value: "Edge Network, serveurs sécurisés" },
                { label: "Certifications", value: "ISO 27001, SOC 2 Type II, RGPD compliant" }
            ],
            note: "Optimisé pour un accès fluide même avec des connexions bas débit locales."
        }
    },
    {
        id: "cookies",
        icon: <Cookie className="text-purple-600" />,
        title: "Gestion des Cookies",
        color: "from-purple-500 to-purple-600",
        bgColor: "bg-purple-50",
        content: {
            description: "Nous utilisons uniquement des cookies techniques nécessaires au fonctionnement de la plateforme. Paramétrez vos préférences sur notre <a href='/cookies' class='text-blue-600 hover:underline'>page de gestion des cookies</a>.",
            cookies: [
                { name: "session_id", purpose: "Gestion de session utilisateur", duration: "Session" },
                { name: "csrf_token", purpose: "Protection contre les attaques CSRF", duration: "Session" },
                { name: "preferences", purpose: "Préférences de l'utilisateur", duration: "12 mois" }
            ],
            note: "Aucun traçage publicitaire tiers n'est effectué."
        }
    },
    {
        id: "propriete",
        icon: <FileText className="text-gray-700" />,
        title: "Propriété Intellectuelle",
        color: "from-gray-500 to-gray-600",
        bgColor: "bg-gray-50",
        content: {
            description: "L'interface, le logo et l'architecture logicielle sont la propriété exclusive de Bongolava Jobs. Les logos du Ministère de la Jeunesse et des Sports ainsi que de la Région Bongolava sont des marques protégées.",
            elements: [
                "Marque déposée 'Bongolava Jobs'",
                "Design UI/UX protégé",
                "Code source propriétaire",
                "Contenus éditoriaux originaux",
                "Logos institutionnels (Ministère, Région)"
            ],
            note: "Toute reproduction non autorisée est interdite."
        }
    },
    {
        id: "responsabilite",
        icon: <AlertTriangle className="text-red-600" />,
        title: "Limitation de Responsabilité",
        color: "from-red-500 to-rose-600",
        bgColor: "bg-red-50",
        content: {
            description: "Bongolava Jobs agit comme une plateforme de mise en relation entre candidats et recruteurs. Nous modérons les contenus mais ne pouvons garantir l'exactitude des offres.",
            points: [
                "Nous ne sommes pas responsables du contenu des offres publiées par les recruteurs",
                "L'exactitude des informations fournies par les candidats relève de leur seule responsabilité",
                "Nous ne garantissons pas l'obtention d'un emploi",
                "En cas de litige, nous facilitons la médiation"
            ]
        }
    }
];

const LAST_UPDATE = "Avril 2026";

export default function Mentions() {
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState<string | null>(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 100);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Fonction pour afficher du HTML dans la description (liens)
    const renderDescription = (description: string) => {
        return <div dangerouslySetInnerHTML={{ __html: description }} />;
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50">
            {/* --- HERO SECTION --- */}
            <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 pt-24 pb-16 overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/20 rounded-full blur-[100px]"></div>
                </div>

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                            <ShieldCheck size={14} className="text-white" />
                            <span className="text-white text-[10px] font-bold uppercase tracking-wider">Cadre Juridique</span>
                            <Sparkles size={12} className="text-yellow-300" />
                        </div>

                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tighter mb-4">
                            Mentions <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">Légales</span>
                        </h1>

                        <p className="text-white/80 text-base max-w-2xl mx-auto">
                            Transparence et protection de vos données. Découvrez nos engagements juridiques.
                        </p>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap justify-center gap-3 mt-8">
                        {[
                            { icon: <ShieldCheck size={14} />, label: "100% Sécurisé" },
                            { icon: <Lock size={14} />, label: "RGPD Conforme" },
                            { icon: <Globe size={14} />, label: "Local & Transparent" }
                        ].map((item, i) => (
                            <div key={i} className="bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 border border-white/20">
                                <span className="text-blue-200">{item.icon}</span>
                                <span className="text-white text-[9px] font-bold uppercase">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Navigation rapide sticky */}
                <div className="sticky top-20 z-20 mb-8 bg-white rounded-xl shadow-sm border border-gray-100 p-3">
                    <div className="flex flex-wrap gap-2 justify-center">
                        {LEGAL_SECTIONS.map(section => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                                    setActiveSection(section.id);
                                }}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeSection === section.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}
                            >
                                {section.title.split(' ')[0]}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Sections légales */}
                <div className="space-y-10">
                    {LEGAL_SECTIONS.map((section, idx) => (
                        <motion.section
                            key={section.id}
                            id={section.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: idx * 0.05 }}
                            className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm"
                        >
                            {/* En-tête */}
                            <div className={`flex items-center gap-3 p-5 ${section.bgColor} border-b border-gray-100`}>
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} text-white flex items-center justify-center shadow-sm`}>
                                    {section.icon}
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">{section.title}</h2>
                            </div>

                            {/* Contenu */}
                            <div className="p-5 space-y-4">
                                <div className="text-gray-600 text-sm leading-relaxed">
                                    {renderDescription(section.content.description)}
                                </div>

                                {/* Détails */}
                                {section.content.details && (
                                    <div className="grid md:grid-cols-2 gap-3">
                                        {section.content.details.map((detail, i) => (
                                            <div key={i} className="flex items-start gap-2">
                                                <ChevronRight size={14} className="text-blue-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase block">{detail.label}</span>
                                                    {'isLink' in detail && detail.isLink ? (
                                                        <a
                                                            href={detail.linkType === "mail" ? `mailto:${detail.value}` : `tel:${detail.value}`}
                                                            className="text-gray-800 font-medium text-sm hover:text-blue-600 transition"
                                                        >
                                                            {detail.value}
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-800 font-medium text-sm">{detail.value}</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Highlights (RGPD) */}
                                {section.content.highlights && (
                                    <div className="grid md:grid-cols-2 gap-3">
                                        {section.content.highlights.map((highlight, i) => (
                                            <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                                                <CheckCircle2 size={14} className="text-green-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <h4 className="font-bold text-gray-800 text-xs">{highlight.title}</h4>
                                                    <p className="text-gray-500 text-[11px]">{highlight.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Cookies table */}
                                {section.content.cookies && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm border border-gray-100 rounded-lg">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-500">Cookie</th>
                                                    <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-500">Finalité</th>
                                                    <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-500">Durée</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {section.content.cookies.map((cookie, i) => (
                                                    <tr key={i} className="border-t border-gray-100">
                                                        <td className="px-3 py-2 text-xs text-gray-600 font-mono">{cookie.name}</td>
                                                        <td className="px-3 py-2 text-xs text-gray-600">{cookie.purpose}</td>
                                                        <td className="px-3 py-2 text-xs text-gray-600">{cookie.duration}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Éléments (propriété) */}
                                {section.content.elements && (
                                    <div className="flex flex-wrap gap-2">
                                        {section.content.elements.map((element, i) => (
                                            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-medium">
                                                {element}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Points (responsabilité) */}
                                {section.content.points && (
                                    <ul className="space-y-2">
                                        {section.content.points.map((point, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <AlertTriangle size={12} className="text-red-500 mt-0.5 shrink-0" />
                                                <span className="text-gray-600 text-xs">{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {/* Note */}
                                {section.content.note && (
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <p className="text-blue-700 text-xs italic">{section.content.note}</p>
                                    </div>
                                )}
                            </div>
                        </motion.section>
                    ))}
                </div>

                {/* Sceau officiel + footer légal */}
                <div className="mt-10 pt-6 border-t border-gray-200">
                    {/* Sceau de validation officielle */}
                    <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border border-blue-100 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Award size={24} className="text-blue-600" />
                            <span className="text-sm font-black text-gray-800">Plateforme officielle validée par la Région Bongolava</span>
                        </div>
                        <p className="text-xs text-gray-500">Bongolava Jobs est une initiative certifiée par la Direction Régionale de l'Emploi et de la Formation Professionnelle.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-3 text-[10px] text-gray-400">
                            <Calendar size={12} />
                            <span>Dernière mise à jour : {LAST_UPDATE}</span>
                            <Award size={12} />
                            <span>Version 2.0</span>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => window.print()} className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-lg text-[10px] font-bold text-gray-600 hover:bg-gray-200 transition">
                                <Printer size={12} /> Imprimer
                            </button>
                            <Link href="/contact">
                                <button className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold hover:bg-blue-700 transition">
                                    <Mail size={12} /> Contacter
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}