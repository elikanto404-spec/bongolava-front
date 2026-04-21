"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Mail, MapPin, Phone, ArrowUpRight,
    ShieldCheck, Briefcase, Send,
    Sparkles, Heart, Clock, Award, CheckCircle2, Loader2,
    Users, ChevronRight, Building2, Globe
} from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !email.includes('@')) return;

        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        setIsSubmitted(true);
        setIsLoading(false);
        setEmail('');
        setTimeout(() => setIsSubmitted(false), 3000);
    };

    const fadeInUp = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 }
    };

    const staggerContainer = {
        animate: { transition: { staggerChildren: 0.1 } }
    };

    // Icônes SVG pour réseaux sociaux
    const FacebookIcon = () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" fill="currentColor"/>
        </svg>
    );
    const TwitterIcon = () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" fill="currentColor"/>
        </svg>
    );
    const LinkedinIcon = () => (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" fill="currentColor"/>
            <rect x="2" y="9" width="4" height="12" fill="currentColor"/>
            <circle cx="4" cy="4" r="2" fill="currentColor"/>
        </svg>
    );

    return (
        <footer className="relative bg-gradient-to-b from-white to-gray-50 pt-16 pb-8 overflow-hidden">
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-200/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Newsletter CTA - améliorée */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative rounded-2xl overflow-hidden mb-12 shadow-2xl"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 animate-gradient-x" />
                    <div className="relative bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-8 md:p-10">
                        <div className="grid md:grid-cols-2 gap-8 items-center">
                            <div>
                                <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-3 py-1 mb-3 backdrop-blur-sm">
                                    <Sparkles size={14} className="text-white animate-pulse" />
                                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">Newsletter 2026</span>
                                </div>
                                <h3 className="text-white text-2xl md:text-3xl font-black">
                                    Votre carrière commence ici
                                </h3>
                                <p className="text-white/80 text-sm mt-2">
                                    Recevez les meilleures offres d'emploi de la région.
                                </p>
                            </div>
                            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto md:mx-0 md:ml-auto">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="votre.email@professionnel.com"
                                    className="flex-1 px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent text-sm transition-all"
                                    disabled={isLoading}
                                />
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="px-5 py-3 bg-white text-blue-600 rounded-xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
                                >
                                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <><Send size={18} className="group-hover:translate-x-0.5 transition" /> S'abonner</>}
                                </button>
                            </form>
                            {isSubmitted && (
                                <div className="md:col-span-2 text-center text-green-400 text-sm flex items-center justify-center gap-2 animate-fade-in-up">
                                    <CheckCircle2 size={16} /> Inscription confirmée !
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Footer Links */}
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12"
                >
                    {/* Brand - avec vrais réseaux sociaux (SVG inline) */}
                    <motion.div variants={fadeInUp} className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl flex items-center justify-center shadow-md">
                                <Briefcase size={20} className="text-white" />
                            </div>
                            <span className="text-gray-900 font-black text-xl tracking-tight">BONGOLAVA JOBS</span>
                        </div>
                        <p className="text-gray-500 text-sm leading-relaxed">
                            La plateforme emploi n°1 de la région Bongolava.
                        </p>
                        <div className="flex items-center gap-2">
                            <Award size={16} className="text-green-600" />
                            <span className="text-gray-400 text-xs">Certifié RGPD</span>
                        </div>
                        {/* Réseaux sociaux avec SVG inline */}
                        <div className="flex gap-3 pt-2">
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-[#1877f2] hover:text-white transition-all duration-300">
                                <FacebookIcon />
                            </a>
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-[#1da1f2] hover:text-white transition-all duration-300">
                                <TwitterIcon />
                            </a>
                            <a href="#" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-[#0077b5] hover:text-white transition-all duration-300">
                                <LinkedinIcon />
                            </a>
                        </div>
                    </motion.div>

                    {/* Plateforme */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-gray-900 font-bold mb-4 text-lg">Plateforme</h4>
                        <ul className="space-y-3">
                            <li><Link href="/jobs" className="group text-gray-500 hover:text-green-600 text-sm transition flex items-center gap-1">Offres d'emploi <ChevronRight size={12} className="group-hover:translate-x-0.5 transition" /></Link></li>
                            <li><Link href="/profils" className="group text-gray-500 hover:text-green-600 text-sm transition flex items-center gap-1">Annuaire talents <ChevronRight size={12} className="group-hover:translate-x-0.5 transition" /></Link></li>
                            <li><Link href="/evenements" className="group text-gray-500 hover:text-green-600 text-sm transition flex items-center gap-1">Événements <ChevronRight size={12} className="group-hover:translate-x-0.5 transition" /></Link></li>
                        </ul>
                    </motion.div>

                    {/* Support */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-gray-900 font-bold mb-4 text-lg">Support</h4>
                        <ul className="space-y-3">
                            <li><Link href="/contact" className="text-gray-500 hover:text-green-600 text-sm transition">Contact</Link></li>
                            <li><Link href="/faq" className="text-gray-500 hover:text-green-600 text-sm transition">FAQ</Link></li>
                            <li><Link href="/mentions-legales" className="text-gray-500 hover:text-green-600 text-sm transition">Mentions légales</Link></li>
                        </ul>
                    </motion.div>

                    {/* Contact - liens actifs */}
                    <motion.div variants={fadeInUp}>
                        <h4 className="text-gray-900 font-bold mb-4 text-lg">Contact</h4>
                        <ul className="space-y-3 text-gray-500 text-sm">
                            <li className="flex items-center gap-2 group">
                                <MapPin size={14} className="text-green-600 group-hover:scale-110 transition" />
                                <a href="https://maps.google.com/?q=Tsiroanomandidy" target="_blank" rel="noopener noreferrer" className="hover:text-green-600 transition">Tsiroanomandidy</a>
                            </li>
                            <li className="flex items-center gap-2 group">
                                <Phone size={14} className="text-blue-600 group-hover:scale-110 transition" />
                                <a href="tel:+261344900000" className="hover:text-green-600 transition">+261 34 49 000 00</a>
                            </li>
                            <li className="flex items-center gap-2 group">
                                <Mail size={14} className="text-green-600 group-hover:scale-110 transition" />
                                <a href="mailto:hello@bongolavajobs.mg" className="hover:text-green-600 transition">hello@bongolavajobs.mg</a>
                            </li>
                        </ul>
                    </motion.div>
                </motion.div>

                {/* Bottom Bar - sans la section paiement */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-center"
                >
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={14} className="text-green-600" />
                        <span className="text-gray-400 text-xs">© {currentYear} BONGOLAVA JOBS</span>
                    </div>
                    
                    <div className="flex gap-6 text-xs">
                        <Link href="/mentions-legales" className="text-gray-400 hover:text-green-600 transition">Mentions légales</Link>
                        <Link href="/privacy" className="text-gray-400 hover:text-green-600 transition">Confidentialité</Link>
                        <Link href="/cookies" className="text-gray-400 hover:text-green-600 transition">Cookies</Link>
                    </div>
                </motion.div>
            </div>
        </footer>
    );
}