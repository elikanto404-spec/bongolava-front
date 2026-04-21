"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    HelpCircle, MessageCircle, Mail, Phone, FileText,
    ChevronDown, ChevronRight, Search, Send, Star,
    BookOpen, Video, Download, Award, Sparkles,
    CheckCircle2, AlertCircle, Loader2, ExternalLink,
    Globe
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

export default function RecruiterHelpPage() {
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
        if (userData?.role !== 'recruiter') {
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
        {
            id: 1,
            category: "publication",
            question: "Comment publier une offre d'emploi ?",
            answer: "Pour publier une offre, rendez-vous dans l'onglet 'Mes offres' puis cliquez sur 'Publier une offre'. Remplissez le formulaire avec toutes les informations requises. Votre offre sera soumise à notre équipe pour validation avant d'être publiée."
        },
        {
            id: 2,
            category: "publication",
            question: "Combien de temps prend la validation d'une offre ?",
            answer: "Notre équipe valide les offres dans un délai maximum de 24h ouvrables. Vous recevrez une notification par email dès que votre offre sera approuvée."
        },
        {
            id: 3,
            category: "candidatures",
            question: "Comment consulter les candidatures reçues ?",
            answer: "Les candidatures sont accessibles dans l'onglet 'Candidatures'. Vous pouvez y voir toutes les candidatures, filtrer par offre ou par statut, et consulter le détail de chaque candidat."
        },
        {
            id: 4,
            category: "candidatures",
            question: "Puis-je contacter directement un candidat ?",
            answer: "Oui, vous pouvez contacter un candidat via son email ou téléphone présents dans sa candidature. Pour des raisons de sécurité, nous recommandons d'utiliser d'abord la messagerie interne."
        },
        {
            id: 5,
            category: "profil",
            question: "Comment modifier les informations de mon entreprise ?",
            answer: "Rendez-vous dans 'Profil entreprise' pour modifier votre logo, coordonnées, secteur d'activité et site web. Ces informations sont visibles par les candidats."
        },
        {
            id: 6,
            category: "facturation",
            question: "La plateforme est-elle gratuite ?",
            answer: "Oui, Bongolava Jobs est entièrement gratuit pour les recruteurs comme pour les candidats. Notre mission est de faciliter l'accès à l'emploi dans la région Bongolava."
        },
        {
            id: 7,
            category: "statistiques",
            question: "Comment suivre les performances de mes offres ?",
            answer: "L'onglet 'Statistiques' vous permet de visualiser le nombre de vues, de candidatures et le taux de conversion de chaque offre. Vous pouvez également consulter l'évolution dans le temps."
        },
        {
            id: 8,
            category: "publication",
            question: "Puis-je modifier une offre après publication ?",
            answer: "Oui, vous pouvez modifier une offre active tant qu'elle n'a pas expiré. Cependant, les offres en cours de validation ne peuvent pas être modifiées."
        }
    ];

    const guidesData: GuideItem[] = [
        {
            id: 1,
            title: "Guide du recruteur - Premiers pas",
            description: "Apprenez à utiliser toutes les fonctionnalités de la plateforme",
            duration: "10 min",
            type: "video",
            url: "#"
        },
        {
            id: 2,
            title: "Rédiger une offre qui attire les talents",
            description: "Conseils pour optimiser vos annonces",
            duration: "5 min",
            type: "article",
            url: "#"
        },
        {
            id: 3,
            title: "Guide de recrutement - Bonnes pratiques",
            description: "Les meilleures méthodes pour recruter efficacement",
            duration: "15 min",
            type: "pdf",
            url: "#"
        }
    ];

    const categories = [
        { value: 'all', label: 'Toutes les questions', icon: HelpCircle },
        { value: 'publication', label: 'Publication', icon: FileText },
        { value: 'candidatures', label: 'Candidatures', icon: MessageCircle },
        { value: 'profil', label: 'Profil entreprise', icon: Star },
        { value: 'statistiques', label: 'Statistiques', icon: CheckCircle2 },
        { value: 'facturation', label: 'Facturation', icon: Award }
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
                message: `[Support Recruteur] ${contactForm.subject}\n\n${contactForm.message}`
            });
            setContactSuccess("✅ Votre message a été envoyé. Notre équipe vous répondra sous 24h.");
            setContactForm(prev => ({ ...prev, subject: '', message: '' }));
            setTimeout(() => {
                setContactSuccess(null);
                setShowContactForm(false);
            }, 3000);
        } catch (err) {
            setContactError("Erreur lors de l'envoi. Veuillez réessayer.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <HelpCircle size={28} className="text-blue-600" />
                    Aide & Support
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Trouvez des réponses à vos questions ou contactez notre équipe
                </p>
            </div>

            {/* Barre de recherche */}
            <div className="relative mb-8">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Rechercher une question..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mb-8">
                {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.value;
                    return (
                        <button
                            key={cat.value}
                            onClick={() => setSelectedCategory(cat.value)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${isActive
                                ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                        >
                            <Icon size={14} />
                            {cat.label}
                        </button>
                    );
                })}
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Questions fréquentes</h2>
                    <p className="text-xs text-gray-500">Les réponses aux questions les plus posées</p>
                </div>
                <div className="divide-y divide-gray-100">
                    {filteredFaq.length === 0 ? (
                        <div className="p-12 text-center">
                            <HelpCircle size={40} className="text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">Aucune question trouvée</p>
                        </div>
                    ) : (
                        filteredFaq.map((faq) => (
                            <div key={faq.id}>
                                <button
                                    onClick={() => setOpenFaqId(openFaqId === faq.id ? null : faq.id)}
                                    className="w-full px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition text-left"
                                >
                                    <span className="font-medium text-gray-800">{faq.question}</span>
                                    {openFaqId === faq.id ? (
                                        <ChevronDown size={18} className="text-gray-400" />
                                    ) : (
                                        <ChevronRight size={18} className="text-gray-400" />
                                    )}
                                </button>
                                {openFaqId === faq.id && (
                                    <div className="px-6 pb-4">
                                        <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Guides */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Guides et tutoriels</h2>
                    <p className="text-xs text-gray-500">Ressources pour mieux utiliser la plateforme</p>
                </div>
                <div className="p-6">
                    <div className="grid md:grid-cols-3 gap-4">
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
                                <h3 className="font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition">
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

            {/* Contact Section */}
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
                        <button
                            onClick={() => setShowContactForm(true)}
                            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center gap-2"
                        >
                            <Mail size={16} /> Contacter le support
                        </button>
                    )}
                </div>

                {showContactForm && (
                    <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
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
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={contactForm.email}
                                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl"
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
                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl"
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
                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl resize-none"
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
                    </form>
                )}
            </div>

            {/* Contact direct */}
            <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 text-center">
                    <Phone size={24} className="text-blue-600 mx-auto mb-2" />
                    <h3 className="font-bold text-gray-800">Par téléphone</h3>
                    <p className="text-sm text-gray-600 mt-1">+261 34 49 000 00</p>
                    <p className="text-xs text-gray-400 mt-1">Lun-Ven, 8h-17h</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-100 text-center">
                    <Mail size={24} className="text-green-600 mx-auto mb-2" />
                    <h3 className="font-bold text-gray-800">Par email</h3>
                    <p className="text-sm text-gray-600 mt-1">support@bongolavajobs.mg</p>
                    <p className="text-xs text-gray-400 mt-1">Réponse sous 24h</p>
                </div>
            </div>

            {/* Liens utiles */}
            <div className="mt-8 p-5 bg-white rounded-2xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-800 mb-3">Liens utiles</h3>
                <div className="flex flex-wrap gap-4 text-sm">
                    <Link href="/mentions-legales" className="text-gray-500 hover:text-blue-600 transition">Mentions légales</Link>
                    <Link href="/cgu" className="text-gray-500 hover:text-blue-600 transition">CGU recruteur</Link>
                    <Link href="/confidentialite" className="text-gray-500 hover:text-blue-600 transition">Politique de confidentialité</Link>
                </div>
            </div>
        </div>
    );
}