"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import {
    HelpCircle,
    ChevronDown,
    ChevronUp,
    Search,
    User,
    Briefcase,
    ShieldCheck,
    Sparkles,
    MessageCircle,
    Mail,
    Phone,
    Clock,
    CheckCircle2,
    Star,
    Award,
    Users,
    Building2,
    Smartphone,
    X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

// --- DONNÉES DE LA FAQ ---
const FAQ_CATEGORIES = [
    {
        id: "candidats",
        title: "Espace Candidats",
        icon: <User className="text-blue-600" />,
        color: "from-blue-500 to-blue-600",
        bgColor: "bg-blue-50",
        questions: [
            {
                question: "Comment créer mon profil gratuitement ?",
                slug: "comment-creer-mon-profil",
                answer: "Cliquez sur 'Créer un profil' depuis la page de connexion. Renseignez votre métier, vos compétences et téléversez votre CV au format PDF. L'inscription est gratuite et prend moins de 5 minutes.",
                tags: ["inscription", "débutant"]
            },
            {
                question: "Puis-je modifier mes informations après inscription ?",
                slug: "modifier-mes-informations",
                answer: "Oui, vous pouvez gérer, modifier ou supprimer vos informations à tout moment depuis votre espace personnel.",
                tags: ["profil", "modification"]
            },
            {
                question: "Mes données personnelles sont-elles sécurisées ?",
                slug: "donnees-personnelles-securisees",
                answer: "Oui. Vos mots de passe sont hachés et vos données sensibles ne sont jamais visibles publiquement. Nous respectons le RGPD.",
                tags: ["sécurité", "données", "rgpd"]
            },
            {
                question: "Comment postuler à une offre d'emploi ?",
                slug: "postuler-offre-emploi",
                answer: "Connectez-vous, cliquez sur 'Postuler' sur l'offre qui vous intéresse. Votre CV sera transmis au recruteur.",
                tags: ["candidature", "postuler"]
            },
            {
                question: "Puis-je sauvegarder des offres pour plus tard ?",
                slug: "sauvegarder-offres",
                answer: "Oui, cliquez sur l'icône cœur pour sauvegarder vos offres favorites. Retrouvez-les dans votre espace personnel.",
                tags: ["sauvegarde", "favoris"]
            }
        ]
    },
    {
        id: "recruteurs",
        title: "Espace Recruteurs",
        icon: <Briefcase className="text-green-600" />,
        color: "from-green-500 to-emerald-600",
        bgColor: "bg-green-50",
        questions: [
            {
                question: "Comment publier une offre d'emploi ?",
                slug: "publier-offre-emploi",
                answer: "Créez votre compte recruteur, accédez à votre tableau de bord et saisissez les informations de votre offre. La publication est instantanée.",
                tags: ["publication", "offre"]
            },
            {
                question: "Puis-je consulter l'annuaire des candidats ?",
                slug: "consulter-annuaire-candidats",
                answer: "Oui, les recruteurs ont accès à l'annuaire complet avec filtres par métier, compétences et localisation.",
                tags: ["annuaire", "recherche"]
            },
            {
                question: "Combien coûte la publication d'une offre ?",
                slug: "cout-publication-offre",
                answer: "La publication est gratuite pour les entreprises de la région Bongolava.",
                tags: ["tarifs", "gratuit"]
            },
            {
                question: "Comment gérer les candidatures reçues ?",
                slug: "gerer-candidatures",
                answer: "Toutes les candidatures sont centralisées dans votre tableau de bord pour un suivi facile.",
                tags: ["candidatures", "gestion"]
            }
        ]
    },
    {
        id: "technique",
        title: "Technique & Mobile",
        icon: <Smartphone className="text-orange-500" />,
        color: "from-orange-500 to-amber-600",
        bgColor: "bg-orange-50",
        questions: [
            {
                question: "Le site fonctionne-t-il sur mobile ?",
                slug: "site-mobile",
                answer: "Oui, la plateforme est conçue en 'Mobile-First' et optimisée pour les connexions mobiles de la région.",
                tags: ["mobile", "responsive"]
            },
            {
                question: "Puis-je télécharger mon CV depuis mon téléphone ?",
                slug: "telecharger-cv-mobile",
                answer: "Oui, vous pouvez télécharger votre CV au format PDF depuis votre mobile.",
                tags: ["cv", "téléchargement"]
            }
        ]
    },
    {
        id: "securite",
        title: "Sécurité & Confidentialité",
        icon: <ShieldCheck className="text-purple-600" />,
        color: "from-purple-500 to-purple-600",
        bgColor: "bg-purple-50",
        questions: [
            {
                question: "Comment mes données sont-elles protégées ?",
                slug: "protection-donnees",
                answer: "Vos données sont cryptées et stockées sur des serveurs sécurisés. Les mots de passe sont hachés.",
                tags: ["protection", "cryptage"]
            },
            {
                question: "Puis-je supprimer définitivement mon compte ?",
                slug: "supprimer-compte",
                answer: "Oui, vous pouvez supprimer votre compte depuis les paramètres. Vos données seront effacées.",
                tags: ["suppression", "compte"]
            }
        ]
    }
];

// Statistiques
const STATS = [
    { value: "5000+", label: "Utilisateurs", icon: <Users size={18} /> },
    { value: "150+", label: "Entreprises", icon: <Building2 size={18} /> },
    { value: "98%", label: "Satisfaction", icon: <Star size={18} /> },
    { value: "24/7", label: "Support", icon: <Clock size={18} /> }
];

// Génération des slugs uniques pour chaque question
const allQuestionsFlat = FAQ_CATEGORIES.flatMap(cat =>
    cat.questions.map(q => ({ ...q, categoryId: cat.id, categoryTitle: cat.title }))
);
const slugToQuestion = new Map(allQuestionsFlat.map(q => [q.slug, q]));

// Composant qui utilise useSearchParams
function FAQContent() {
    const searchParams = useSearchParams();
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});
    const [isMobile, setIsMobile] = useState(false);

    // Détection mobile pour le menu déroulant
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Ouvrir une question via l'URL (slug)
    useEffect(() => {
        const slug = window.location.hash.slice(1);
        if (slug && slugToQuestion.has(slug)) {
            const q = slugToQuestion.get(slug)!;
            setActiveCategory(q.categoryId);
            const itemKey = `${q.categoryId}-${q.slug}`;
            setOpenItems(prev => ({ ...prev, [itemKey]: true }));
            // Faire défiler jusqu'à la question après un court délai
            setTimeout(() => {
                const element = document.getElementById(itemKey);
                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 200);
        }
    }, []);

    const toggleItem = (categoryId: string, slug: string) => {
        const key = `${categoryId}-${slug}`;
        setOpenItems(prev => ({ ...prev, [key]: !prev[key] }));
        // Mettre à jour l'URL sans recharger
        const newHash = openItems[key] ? '' : slug;
        window.history.pushState(null, '', `#${newHash}`);
    };

    // Filtrer les questions selon la recherche
    const filteredCategories = FAQ_CATEGORIES.map(category => ({
        ...category,
        questions: category.questions.filter(q =>
            q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        )
    })).filter(category => category.questions.length > 0);

    const hasResults = filteredCategories.some(c => c.questions.length > 0);
    const resetSearch = () => setSearchQuery("");

    // JSON-LD pour Schema.org
    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": allQuestionsFlat.map(q => ({
            "@type": "Question",
            "name": q.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": q.answer
            }
        }))
    };

    return (
        <>
            {/* JSON-LD */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />

            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50">
                {/* --- HERO SECTION --- */}
                <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 pt-24 pb-20 overflow-hidden">
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[100px]"></div>
                        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/20 rounded-full blur-[100px]"></div>
                    </div>

                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="text-center max-w-3xl mx-auto">
                            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                                <HelpCircle size={14} className="text-white" />
                                <span className="text-white text-[10px] font-bold uppercase tracking-wider">Centre d'aide</span>
                                <Sparkles size={12} className="text-yellow-300" />
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tighter mb-4">
                                Questions <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">Fréquentes</span>
                            </h1>
                            <p className="text-white/80 text-base md:text-lg max-w-2xl mx-auto">
                                Tout ce que vous devez savoir sur Bongolava Jobs. Des réponses rapides pour une expérience optimale.
                            </p>
                        </div>

                        {/* Barre de recherche */}
                        <div className="mt-8 max-w-xl mx-auto">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Rechercher une question..."
                                    className="w-full pl-12 pr-4 py-3 bg-white rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={resetSearch}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        <X size={18} />
                                    </button>
                                )}
                            </div>
                            {searchQuery && (
                                <p className="text-white/70 text-xs text-center mt-2">
                                    {filteredCategories.reduce((acc, cat) => acc + cat.questions.length, 0)} résultat(s)
                                </p>
                            )}
                        </div>

                        {/* Statistiques */}
                        <div className="mt-10 flex flex-wrap justify-center gap-6">
                            {STATS.map((stat, i) => (
                                <div key={i} className="text-center">
                                    <div className="flex items-center justify-center gap-1 text-white">
                                        {stat.icon}
                                        <span className="text-xl font-bold text-white">{stat.value}</span>
                                    </div>
                                    <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* --- MAIN CONTENT --- */}
                <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    {/* Navigation par catégories : version desktop (boutons) ou mobile (dropdown) */}
                    {isMobile ? (
                        <div className="mb-8">
                            <select
                                value={activeCategory || ''}
                                onChange={(e) => setActiveCategory(e.target.value || null)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Toutes les catégories</option>
                                {FAQ_CATEGORIES.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.title}</option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2 mb-8 justify-center">
                            <button
                                onClick={() => setActiveCategory(null)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!activeCategory ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                            >
                                Toutes
                            </button>
                            {FAQ_CATEGORIES.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${activeCategory === cat.id ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                                >
                                    {cat.icon}
                                    {cat.title.split(' ')[0]}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Résultats des questions */}
                    <AnimatePresence mode="wait">
                        {!hasResults && searchQuery ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-16 bg-white rounded-2xl border border-gray-100"
                            >
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search size={24} className="text-gray-300" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Aucun résultat</h3>
                                <p className="text-gray-500 text-sm">Essayez avec d'autres mots-clés.</p>
                                <button
                                    onClick={resetSearch}
                                    className="mt-4 text-blue-600 text-sm font-bold hover:underline"
                                >
                                    Réinitialiser
                                </button>
                            </motion.div>
                        ) : (
                            <div className="space-y-8">
                                {filteredCategories.map((category) => {
                                    if (activeCategory && category.id !== activeCategory) return null;

                                    return (
                                        <motion.section
                                            key={category.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm"
                                        >
                                            <div className="flex items-center gap-3 p-5 border-b border-gray-100 bg-gray-50/50">
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.color} text-white flex items-center justify-center shadow-sm`}>
                                                    {category.icon}
                                                </div>
                                                <h2 className="text-lg font-bold text-gray-900">{category.title}</h2>
                                                <span className="px-2 py-0.5 bg-gray-200 rounded-full text-[10px] font-bold text-gray-500">
                                                    {category.questions.length}
                                                </span>
                                            </div>

                                            <div className="divide-y divide-gray-100">
                                                {category.questions.map((item) => {
                                                    const itemKey = `${category.id}-${item.slug}`;
                                                    const isOpen = openItems[itemKey];

                                                    return (
                                                        <div key={item.slug} id={itemKey}>
                                                            <button
                                                                onClick={() => toggleItem(category.id, item.slug)}
                                                                className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                                                                aria-expanded={isOpen}
                                                            >
                                                                <span className="text-sm font-semibold text-gray-800 pr-4">
                                                                    {item.question}
                                                                </span>
                                                                {isOpen ? (
                                                                    <ChevronUp size={18} className="text-blue-600 shrink-0" />
                                                                ) : (
                                                                    <ChevronDown size={18} className="text-gray-400 shrink-0" />
                                                                )}
                                                            </button>

                                                            <AnimatePresence>
                                                                {isOpen && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: "auto", opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        transition={{ duration: 0.2 }}
                                                                    >
                                                                        <div className="px-5 pb-5">
                                                                            <div className="w-10 h-0.5 bg-blue-600 mb-3 rounded-full"></div>
                                                                            <p className="text-gray-600 text-sm leading-relaxed">
                                                                                {item.answer}
                                                                            </p>
                                                                            <div className="flex flex-wrap gap-2 mt-3">
                                                                                {item.tags.map(tag => (
                                                                                    <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-[9px] font-medium">
                                                                                        #{tag}
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </motion.section>
                                    );
                                })}
                            </div>
                        )}
                    </AnimatePresence>

                    {/* CTA Contact */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mt-12"
                    >
                        <div className="bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl p-8 text-center">
                            <div className="inline-flex p-3 bg-white/20 rounded-xl mb-4">
                                <MessageCircle size={24} className="text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">
                                Vous n'avez pas trouvé votre réponse ?
                            </h3>
                            <p className="text-white/80 text-sm mb-5 max-w-md mx-auto">
                                Notre équipe support est là pour vous aider.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Link href="/contact">
                                    <button className="px-6 py-2.5 bg-white text-blue-600 rounded-xl font-bold text-sm hover:bg-gray-100 transition-all shadow-md">
                                        Contacter le support
                                    </button>
                                </Link>
                            </div>
                            <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap justify-center gap-4 text-xs text-white/70">
                                <span className="flex items-center gap-1"><Mail size={12} /> support@bongolavajobs.mg</span>
                                <span className="flex items-center gap-1"><Phone size={12} /> +261 34 49 000 00</span>
                                <span className="flex items-center gap-1"><Clock size={12} /> Lun-Ven, 8h-17h</span>
                            </div>
                        </div>
                    </motion.div>
                </main>
            </div>
        </>
    );
}

// Composant principal avec Suspense
export default function FAQ() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement de la FAQ...</p>
                </div>
            </div>
        }>
            <FAQContent />
        </Suspense>
    );
}