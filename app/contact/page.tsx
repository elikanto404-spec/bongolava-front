"use client";

import React, { useState } from 'react';
import {
    Mail,
    Phone,
    MapPin,
    Send,
    MessageSquare,
    Clock,
    CheckCircle2,
    Sparkles,
    ArrowRight,
    User,
    Building2,
    HelpCircle,
    AlertCircle,
    Loader2,
    Globe,
    X
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { contactAPI } from '@/lib/api';

// Icônes réseaux sociaux
const LinkedinIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.771-.773 1.771-1.729V1.729C24 .774 23.204 0 22.225 0z" />
    </svg>
);

const TwitterIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.104c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 0021.68-11.693c0-.214 0-.428-.015-.642A9.936 9.936 0 0024 4.59z" />
    </svg>
);

const InstagramIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.336 3.608 1.311.975.975 1.249 2.242 1.311 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.336 2.633-1.311 3.608-.975.975-2.242 1.249-3.608 1.311-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.336-3.608-1.311-.975-.975-1.249-2.242-1.311-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.336-2.633 1.311-3.608.975-.975 2.242-1.249 3.608-1.311 1.266-.058 1.646-.07 4.85-.07zM12 0C8.741 0 8.332.014 7.052.072 5.77.13 4.905.334 4.142.63c-.78.306-1.459.717-2.126 1.384-.667.667-1.078 1.346-1.384 2.126-.296.763-.5 1.628-.558 2.91C.014 8.332 0 8.741 0 12c0 3.259.014 3.668.072 4.948.058 1.282.262 2.147.558 2.91.306.78.717 1.459 1.384 2.126.667.667 1.346 1.078 2.126 1.384.763.296 1.628.5 2.91.558 1.28.058 1.689.072 4.948.072s3.668-.014 4.948-.072c1.282-.058 2.147-.262 2.91-.558.78-.306 1.459-.717 2.126-1.384.667-.667 1.078-1.346 1.384-2.126.296-.763.5-1.628.558-2.91.058-1.28.072-1.689.072-4.948s-.014-3.668-.072-4.948c-.058-1.282-.262-2.147-.558-2.91-.306-.78-.717-1.459-1.384-2.126-.667-.667-1.346-1.078-2.126-1.384-.763-.296-1.628-.5-2.91-.558C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
);

export default function Contact() {
    const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // Honeypot anti-spam
    const [hp, setHp] = useState('');

    const validateField = (name: string, value: string) => {
        if (name === 'name') return !value.trim() ? 'Nom requis' : '';
        if (name === 'email') {
            if (!value.trim()) return 'Email requis';
            if (!/\S+@\S+\.\S+/.test(value)) return 'Email invalide';
            return '';
        }
        if (name === 'message') return !value.trim() ? 'Message requis' : '';
        return '';
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        newErrors.name = validateField('name', formData.name);
        newErrors.email = validateField('email', formData.email);
        newErrors.message = validateField('message', formData.message);
        setErrors(newErrors);
        return !newErrors.name && !newErrors.email && !newErrors.message;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) {
            setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Honeypot : si rempli, c'est un bot
        if (hp) return;
        if (!validateForm()) return;

        setStatus('sending');
        try {
            await contactAPI.send(formData);
            setStatus('success');
        } catch (error) {
            console.error("Erreur lors de l'envoi:", error);
            setStatus('error');
        }
    };

    const handleReset = () => {
        setStatus('idle');
        setFormData({ name: '', email: '', subject: '', message: '' });
        setErrors({});
        setTouched({});
        setHp('');
    };

    const contactMethods = [
        { icon: Mail, label: "Email", value: "contact@bongolavajobs.mg", color: "from-blue-500 to-blue-600", bg: "bg-blue-50", textColor: "text-blue-600", link: "mailto:contact@bongolavajobs.mg" },
        { icon: Phone, label: "Téléphone", value: "+261 34 49 000 00", color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50", textColor: "text-emerald-600", link: "tel:+261344900000" },
        { icon: MapPin, label: "Bureau", value: "Tsiroanomandidy, Bongolava", color: "from-red-500 to-red-600", bg: "bg-red-50", textColor: "text-red-600", link: "https://maps.google.com/?q=Tsiroanomandidy" },
        { icon: Clock, label: "Horaires", value: "Lun-Ven: 08h - 17h", color: "from-orange-500 to-orange-600", bg: "bg-orange-50", textColor: "text-orange-600", link: "#" }
    ];

    const faqs = [
        { question: "Comment créer mon compte ?", answer: "Cliquez sur 'Inscription' en haut à droite et choisissez votre profil (candidat ou recruteur)." },
        { question: "Les offres sont-elles vérifiées ?", answer: "Oui, toutes les offres sont validées par notre équipe avant publication." },
        { question: "Comment modifier mon CV ?", answer: "Connectez-vous à votre espace candidat, allez dans 'Mon profil' et téléversez un nouveau fichier." }
    ];

    const getInputClassName = (fieldName: string) => {
        const isError = errors[fieldName];
        const isTouched = touched[fieldName];
        const base = "w-full pl-9 pr-3 py-3 bg-gray-50 border rounded-lg outline-none transition-all text-sm";
        if (isTouched && isError) return `${base} border-red-300 focus:border-red-500`;
        if (isTouched && !isError && formData[fieldName as keyof typeof formData]) return `${base} border-green-400 focus:border-green-500`;
        return `${base} border-gray-200 focus:border-blue-500`;
    };

    return (
        <main className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 pt-8 md:pt-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                {/* --- HEADER SECTION --- */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-4 py-2 rounded-full mb-5 shadow-md">
                        <MessageSquare size={14} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Support 24h/24</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter mb-3">
                        <span className="text-gray-900">Parlons-en</span>
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-500">
                            ensemble
                        </span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Une question, une suggestion ou un projet de recrutement ? Notre équipe est là pour vous accompagner.
                    </p>
                </motion.div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* --- FORMULAIRE --- */}
                    <div className="lg:col-span-7">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden"
                        >
                            <div className="p-6 md:p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-500 rounded-xl flex items-center justify-center text-white shadow-sm">
                                        <Mail size={18} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Envoyez-nous un message</h2>
                                        <p className="text-gray-400 text-xs">Réponse sous 24h</p>
                                    </div>
                                </div>

                                {/* Honeypot anti-spam (caché) */}
                                <input type="text" name="hp" value={hp} onChange={(e) => setHp(e.target.value)} className="hidden" />

                                <AnimatePresence mode="wait">
                                    {status === 'success' ? (
                                        <motion.div
                                            key="success"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="py-12 text-center space-y-4"
                                        >
                                            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-md">
                                                <CheckCircle2 size={32} className="text-white" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-gray-900">Message envoyé !</h3>
                                            <p className="text-gray-500 text-sm max-w-sm mx-auto">
                                                Merci {formData.name.split(' ')[0]}, nous vous répondrons dans les plus brefs délais.
                                            </p>
                                            <button
                                                onClick={handleReset}
                                                className="mt-2 px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-bold text-xs hover:bg-gray-200 transition"
                                            >
                                                Envoyer un autre message
                                            </button>
                                        </motion.div>
                                    ) : status === 'error' ? (
                                        <motion.div
                                            key="error"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="py-12 text-center space-y-4"
                                        >
                                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                                                <AlertCircle size={32} className="text-red-500" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-gray-900">Erreur d'envoi</h3>
                                            <p className="text-gray-500 text-sm">Une erreur est survenue. Veuillez réessayer.</p>
                                            <button
                                                onClick={() => setStatus('idle')}
                                                className="mt-2 px-5 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700 transition"
                                            >
                                                Réessayer
                                            </button>
                                        </motion.div>
                                    ) : (
                                        <motion.form
                                            key="form"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            onSubmit={handleSubmit}
                                            className="space-y-5"
                                        >
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                                                        Nom complet <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                                        <input
                                                            type="text"
                                                            name="name"
                                                            value={formData.name}
                                                            onChange={handleChange}
                                                            onBlur={handleBlur}
                                                            className={getInputClassName('name')}
                                                            placeholder="Jean Rakoto"
                                                        />
                                                    </div>
                                                    {errors.name && touched.name && <p className="text-red-500 text-[9px] mt-1">{errors.name}</p>}
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                                                        Email <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                                        <input
                                                            type="email"
                                                            name="email"
                                                            value={formData.email}
                                                            onChange={handleChange}
                                                            onBlur={handleBlur}
                                                            className={getInputClassName('email')}
                                                            placeholder="jean@email.mg"
                                                        />
                                                    </div>
                                                    {errors.email && touched.email && <p className="text-red-500 text-[9px] mt-1">{errors.email}</p>}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Sujet</label>
                                                <div className="relative">
                                                    <HelpCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                                    <select
                                                        name="subject"
                                                        value={formData.subject}
                                                        onChange={handleChange}
                                                        className="w-full pl-9 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-blue-500 transition-all text-sm appearance-none"
                                                    >
                                                        <option value="">Sélectionner un sujet</option>
                                                        <option>Question sur une offre d'emploi</option>
                                                        <option>Recrutement / Entreprise</option>
                                                        <option>Assistance technique</option>
                                                        <option>Partenariat</option>
                                                        <option>Autre demande</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                                                    Message <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <textarea
                                                        name="message"
                                                        value={formData.message}
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        rows={4}
                                                        className={`${getInputClassName('message')} resize-none`}
                                                        placeholder="Comment pouvons-nous vous aider ?"
                                                    />
                                                </div>
                                                {errors.message && touched.message && <p className="text-red-500 text-[9px] mt-1">{errors.message}</p>}
                                            </div>

                                            <button
                                                disabled={status === 'sending'}
                                                type="submit"
                                                className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-lg font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50 shadow-sm"
                                            >
                                                {status === 'sending' ? (
                                                    <><Loader2 size={16} className="animate-spin" /> ENVOI EN COURS...</>
                                                ) : (
                                                    <><Send size={16} /> ENVOYER LE MESSAGE</>
                                                )}
                                            </button>
                                        </motion.form>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>

                    {/* --- INFOS DE CONTACT & FAQ --- */}
                    <div className="lg:col-span-5 space-y-6">
                        {/* Contact Methods Grid avec hover et liens */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="grid grid-cols-2 gap-3"
                        >
                            {contactMethods.map((method, i) => (
                                <a
                                    key={i}
                                    href={method.link}
                                    target={method.link !== '#' ? '_blank' : undefined}
                                    rel="noopener noreferrer"
                                    className={`${method.bg} rounded-xl p-4 text-center hover:scale-105 hover:shadow-md transition-all duration-300 group`}
                                >
                                    <div className={`w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center mx-auto mb-2 group-hover:shadow-md transition-all ${method.textColor}`}>
                                        <method.icon size={18} />
                                    </div>
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-gray-400">{method.label}</p>
                                    <p className="text-[11px] font-semibold text-gray-700 mt-1 break-words">{method.value}</p>
                                </a>
                            ))}
                        </motion.div>

                        {/* FAQ en accordéon */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm"
                        >
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <HelpCircle size={16} />
                                </div>
                                <h3 className="font-bold text-gray-900 text-sm">Questions fréquentes</h3>
                            </div>
                            <div className="space-y-3">
                                {faqs.map((faq, i) => (
                                    <details key={i} className="group">
                                        <summary className="flex items-center justify-between cursor-pointer list-none">
                                            <span className="font-semibold text-gray-700 text-xs group-hover:text-blue-600 transition">
                                                {faq.question}
                                            </span>
                                            <ArrowRight size={12} className="text-gray-400 group-open:rotate-90 transition-transform" />
                                        </summary>
                                        <p className="text-gray-500 text-[11px] mt-2 pl-0">{faq.answer}</p>
                                    </details>
                                ))}
                            </div>
                        </motion.div>

                        {/* CTA Recruteur */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-green-500 rounded-xl p-6 text-white hover:shadow-xl transition-all"
                        >
                            <Sparkles className="absolute top-3 right-3 text-white/20" size={40} />
                            <Building2 size={24} className="mb-3" />
                            <h4 className="text-lg font-bold mb-1">Vous êtes recruteur ?</h4>
                            <p className="text-white/80 text-xs mb-4">
                                Publiez vos offres gratuitement et accédez aux meilleurs talents.
                            </p>
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-1 px-4 py-2 bg-white text-blue-600 rounded-lg font-bold text-[11px] hover:shadow-md transition"
                            >
                                Créer un compte pro <ArrowRight size={12} />
                            </Link>
                        </motion.div>

                        {/* Social Links */}
                        <div className="flex justify-center gap-3 pt-2">
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition">
                                <LinkedinIcon />
                            </a>
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-sky-500 hover:text-white transition">
                                <TwitterIcon />
                            </a>
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-pink-600 hover:text-white transition">
                                <InstagramIcon />
                            </a>
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-emerald-600 hover:text-white transition">
                                <Globe size={14} />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}