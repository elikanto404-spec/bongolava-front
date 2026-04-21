"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    HelpCircle, MessageCircle, Mail, Phone, FileText,
    ChevronDown, ChevronRight, Search, Send, Star,
    BookOpen, Video, Download, Award, Sparkles,
    CheckCircle2, AlertCircle, Loader2, ExternalLink,
    Globe, User, Briefcase, FileCheck, Heart, Bell,
    ShieldCheck, TrendingUp, Zap, X
} from 'lucide-react';
import { isAuthenticated, getUser } from '@/lib/auth';
import { contactAPI } from '@/lib/api';

interface FaqItem {
    id: number;
    question: string;
    answer: string;
    category: string;
}

interface GuideItem {
    id: number;
    title: string;
    description: string;
    duration: string;
    type: 'video' | 'article' | 'pdf';
    url: string;
}

export default function CandidateHelpPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [openFaqId, setOpenFaqId] = useState<number | null>(null);
    const [showContactForm, setShowContactForm] = useState(false);
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [sending, setSending] = useState(false);
    const [contactSuccess, setContactSuccess] = useState<string | null>(null);
    const [contactError, setContactError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);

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
        setUser(userData);
        setContactForm(prev => ({
            ...prev,
            name: userData?.name || '',
            email: userData?.email || ''
        }));
    }, [router]);

    const faqData: FaqItem[] = [
        { id: 1, category: "compte", question: "Comment créer un compte candidat ?", answer: "Cliquez sur 'Inscription' dans le menu principal, sélectionnez 'Candidat'. Remplissez le formulaire avec vos informations. Une fois inscrit, vous pourrez compléter votre profil." },
        { id: 2, category: "profil", question: "Comment compléter mon profil candidat ?", answer: "Après inscription, vous serez invité à compléter votre profil. Rendez-vous dans 'Mon profil' pour ajouter expériences, formations, compétences et CV." },
        { id: 3, category: "candidature", question: "Comment postuler à une offre d'emploi ?", answer: "Trouvez une offre dans 'Jobs', cliquez sur 'Postuler' et suivez les instructions. Votre candidature est transmise au recruteur." },
        { id: 4, category: "candidature", question: "Comment suivre mes candidatures ?", answer: "Dans 'Mes candidatures' vous voyez le statut de chaque candidature : En attente, Consultée, Acceptée ou Refusée." },
        { id: 5, category: "profil", question: "Comment modifier mon CV ?", answer: "Dans 'Mon profil', cliquez sur 'Modifier mon CV' pour mettre à jour vos informations et télécharger un nouveau fichier." },
        { id: 6, category: "offres", question: "Comment sauvegarder une offre ?", answer: "Cliquez sur l'icône cœur à côté d'une offre. Retrouvez vos offres sauvegardées dans 'Offres sauvegardées'." },
        { id: 7, category: "compte", question: "Comment réinitialiser mon mot de passe ?", answer: "Sur la page de connexion, cliquez sur 'Mot de passe oublié ?'. Vous recevrez un lien par email." },
        { id: 8, category: "notifications", question: "Comment configurer mes notifications ?", answer: "Rendez-vous dans 'Paramètres' > 'Notifications' pour choisir les alertes par email." },
        { id: 9, category: "candidature", question: "Que faire si ma candidature est acceptée ?", answer: "Le recruteur vous contactera directement pour organiser un entretien. Préparez-vous en vous renseignant sur l'entreprise." },
        { id: 10, category: "profil", question: "Pourquoi compléter mon profil ?", answer: "Un profil complet augmente votre visibilité auprès des recruteurs et vos chances d'être contacté." }
    ];

    const guidesData: GuideItem[] = [
        { id: 1, title: "Guide du candidat - Premiers pas", description: "Apprenez à utiliser toutes les fonctionnalités", duration: "10 min", type: "video", url: "#" },
        { id: 2, title: "Rédiger un CV qui attire", description: "Conseils pour optimiser votre CV", duration: "5 min", type: "article", url: "#" },
        { id: 3, title: "Préparer un entretien", description: "Les meilleures pratiques", duration: "15 min", type: "pdf", url: "#" },
        { id: 4, title: "Trouver sa voie professionnelle", description: "Comment choisir le métier qui vous correspond", duration: "8 min", type: "video", url: "#" }
    ];

    const categories = [
        { value: 'all', label: 'Toutes', icon: HelpCircle },
        { value: 'compte', label: 'Compte', icon: User },
        { value: 'profil', label: 'Profil & CV', icon: FileCheck },
        { value: 'candidature', label: 'Candidatures', icon: Briefcase },
        { value: 'offres', label: 'Offres', icon: Heart },
        { value: 'notifications', label: 'Notifications', icon: Bell }
    ];

    const filteredFaq = faqData.filter(faq => {
        const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
        const matchesSearch = searchTerm === '' ||
            faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'video': return <Video size={16} className="text-blue-600" />;
            case 'article': return <FileText size={16} className="text-green-600" />;
            case 'pdf': return <Download size={16} className="text-red-600" />;
            default: return <BookOpen size={16} className="text-gray-600" />;
        }
    };

    const handleContactSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        setContactError(null);
        setContactSuccess(null);
        try {
            await contactAPI.send({
                name: contactForm.name,
                email: contactForm.email,
                message: `[Support Candidat] ${contactForm.subject}\n\n${contactForm.message}`
            });
            setContactSuccess("✅ Message envoyé ! Réponse sous 24h.");
            setContactForm(prev => ({ ...prev, subject: '', message: '' }));
            setTimeout(() => {
                setContactSuccess(null);
                setShowContactForm(false);
            }, 3000);
        } catch (err) {
            setContactError("Erreur d'envoi. Veuillez réessayer.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header avec badge premium */}
            <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                    <Sparkles size={12} /> Aide & Support
                </div>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl">
                        <HelpCircle size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Centre d'aide</h1>
                        <p className="text-gray-500 text-sm">Trouvez des réponses ou contactez notre équipe</p>
                    </div>
                </div>
            </div>

            {/* Barre de recherche avec glassmorphism */}
            <div className="relative mb-8 group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl blur-md opacity-0 group-hover:opacity-20 transition duration-500" />
                <div className="relative bg-white rounded-2xl shadow-md border border-gray-100">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Rechercher une question (ex: comment postuler ?)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-transparent rounded-2xl text-gray-800 focus:outline-none"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
            </div>

            {/* Catégories sous forme de pills premium */}
            <div className="flex flex-wrap gap-2 mb-8">
                {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.value;
                    return (
                        <motion.button
                            key={cat.value}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedCategory(cat.value)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                                isActive
                                    ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <Icon size={14} />
                            {cat.label}
                        </motion.button>
                    );
                })}
            </div>

            {/* Section FAQ avec accordéon animé */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50/30">
                    <h2 className="text-lg font-bold text-gray-900">Questions fréquentes</h2>
                    <p className="text-xs text-gray-500">Les réponses aux questions les plus posées</p>
                </div>
                <div className="divide-y divide-gray-100">
                    {filteredFaq.length === 0 ? (
                        <div className="p-12 text-center">
                            <HelpCircle size={40} className="text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">Aucune question trouvée</p>
                            <p className="text-xs text-gray-400 mt-1">Essayez d'autres mots-clés</p>
                        </div>
                    ) : (
                        filteredFaq.map((faq) => (
                            <div key={faq.id} className="group">
                                <button
                                    onClick={() => setOpenFaqId(openFaqId === faq.id ? null : faq.id)}
                                    className="w-full px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition text-left"
                                >
                                    <span className="font-medium text-gray-800">{faq.question}</span>
                                    <motion.div
                                        animate={{ rotate: openFaqId === faq.id ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <ChevronDown size={18} className="text-gray-400" />
                                    </motion.div>
                                </button>
                                <AnimatePresence>
                                    {openFaqId === faq.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <div className="px-6 pb-4">
                                                <div className="w-10 h-0.5 bg-gradient-to-r from-blue-600 to-green-500 mb-3 rounded-full" />
                                                <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Guides et tutoriels */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50/30">
                    <div className="flex items-center gap-2">
                        <BookOpen size={20} className="text-blue-600" />
                        <h2 className="text-lg font-bold text-gray-900">Guides et tutoriels</h2>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Ressources pour mieux utiliser la plateforme</p>
                </div>
                <div className="p-6">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {guidesData.map((guide) => (
                            <a
                                key={guide.id}
                                href={guide.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block p-4 border border-gray-100 rounded-xl hover:shadow-md transition group"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    {getTypeIcon(guide.type)}
                                    <span className="text-[10px] text-gray-400">{guide.duration}</span>
                                </div>
                                <h3 className="font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition text-sm">
                                    {guide.title}
                                </h3>
                                <p className="text-xs text-gray-500">{guide.description}</p>
                                <div className="flex items-center gap-1 mt-3 text-blue-600 text-xs">
                                    Lire <ExternalLink size={10} />
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            {/* Conseils carrière */}
            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <Award size={20} className="text-yellow-600" />
                    <h2 className="text-lg font-bold text-gray-900">Conseils carrière</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="text-green-600 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-gray-800">Profil complet</p>
                            <p className="text-xs text-gray-600">Un profil à 100% reçoit 3x plus de visites</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="text-green-600 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-gray-800">CV à jour</p>
                            <p className="text-xs text-gray-600">Mettez à jour votre CV régulièrement</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="text-green-600 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-gray-800">Postulez rapidement</p>
                            <p className="text-xs text-gray-600">Les offres récentes ont plus de chances</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Contact avec glassmorphism */}
            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl p-6 mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <MessageCircle size={20} className="text-blue-600" />
                            <h2 className="text-lg font-bold text-gray-900">Vous n'avez pas trouvé votre réponse ?</h2>
                        </div>
                        <p className="text-gray-500 text-sm">Notre équipe est là pour vous aider</p>
                    </div>
                    {!showContactForm && (
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setShowContactForm(true)}
                            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center gap-2 shadow-md"
                        >
                            <Mail size={16} /> Contacter le support
                        </motion.button>
                    )}
                </div>

                <AnimatePresence>
                    {showContactForm && (
                        <motion.form
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={handleContactSubmit}
                            className="mt-6 space-y-4 overflow-hidden"
                        >
                            {contactError && (
                                <div className="p-3 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                                    <AlertCircle size={16} /> {contactError}
                                </div>
                            )}
                            {contactSuccess && (
                                <div className="p-3 bg-green-50 rounded-xl text-green-600 text-sm flex items-center gap-2">
                                    <CheckCircle2 size={16} /> {contactSuccess}
                                </div>
                            )}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 block mb-1">Nom</label>
                                    <input
                                        type="text"
                                        required
                                        value={contactForm.name}
                                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 block mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={contactForm.email}
                                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Sujet</label>
                                <input
                                    type="text"
                                    required
                                    value={contactForm.subject}
                                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Problème technique, question sur les offres..."
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Message</label>
                                <textarea
                                    rows={4}
                                    required
                                    value={contactForm.message}
                                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Décrivez votre demande en détail..."
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
                                >
                                    {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                    Envoyer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowContactForm(false);
                                        setContactError(null);
                                    }}
                                    className="px-6 py-2.5 border border-gray-300 rounded-xl text-gray-600 font-bold text-sm hover:bg-gray-50 transition"
                                >
                                    Annuler
                                </button>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </div>

            {/* Contact direct */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 text-center hover:shadow-md transition">
                    <Phone size={24} className="text-blue-600 mx-auto mb-2" />
                    <h3 className="font-bold text-gray-800">Par téléphone</h3>
                    <p className="text-sm text-gray-600 mt-1">+261 34 49 000 00</p>
                    <p className="text-xs text-gray-400 mt-1">Lun-Ven, 8h-17h</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-100 text-center hover:shadow-md transition">
                    <Mail size={24} className="text-green-600 mx-auto mb-2" />
                    <h3 className="font-bold text-gray-800">Par email</h3>
                    <p className="text-sm text-gray-600 mt-1">support@bongolavajobs.mg</p>
                    <p className="text-xs text-gray-400 mt-1">Réponse sous 24h</p>
                </div>
            </div>

            {/* Liens utiles */}
            <div className="p-5 bg-white rounded-2xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-800 mb-3">Liens utiles</h3>
                <div className="flex flex-wrap gap-4 text-sm">
                    <Link href="/mentions-legales" className="text-gray-500 hover:text-blue-600 transition">Mentions légales</Link>
                    <Link href="/cgu-candidat" className="text-gray-500 hover:text-blue-600 transition">CGU candidat</Link>
                    <Link href="/confidentialite" className="text-gray-500 hover:text-blue-600 transition">Politique de confidentialité</Link>
                </div>
            </div>
        </div>
    );
}