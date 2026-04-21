"use client";

import React, { useEffect, useState } from 'react';

import {
    Users,
    Target,
    Zap,
    Globe2,
    CheckCircle2,
    Sparkles,
    ExternalLink,
    Heart,
    Shield,
    Award,
    ArrowRight,
    Calendar,
    MapPin,
    Briefcase,
    GraduationCap,
    Quote,
    Star,
    Phone,
    Mail,
    Building2  // <-- AJOUTER CETTE LIGNE
} from 'lucide-react';
import Link from 'next/link';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
// Icônes réseaux sociaux (car non disponibles dans lucide-react)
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

const GithubIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.604-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
);
export default function About() {
    const [scrolled, setScrolled] = useState(false);
    const { scrollYProgress } = useScroll();
    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const stats = [
        { icon: Users, value: "2,500+", label: "Candidats inscrits", color: "from-blue-500 to-blue-600" },
        { icon: Briefcase, value: "150+", label: "Offres d'emploi", color: "from-emerald-500 to-emerald-600" },
        { icon: Building2, value: "80+", label: "Entreprises partenaires", color: "from-purple-500 to-purple-600" },
        { icon: Award, value: "95%", label: "Taux de satisfaction", color: "from-amber-500 to-orange-500" }
    ];

    const team = [
        { name: "Jean de Dieu", role: "Fondateur & Visionnaire", bio: "Ancien consultant en développement rural, il a créé Bongolava Jobs pour connecter les talents locaux.", image: "/images/team/jean.jpg", social: { linkedin: "#", twitter: "#" } },
        { name: "Mialy Razafy", role: "Responsable Partenariats", bio: "Experte en relations entreprises, elle tisse des liens durables avec les recruteurs de la région.", image: "/images/team/mialy.jpg", social: { linkedin: "#", twitter: "#" } },
        { name: "Lucas Andriamihaja", role: "Lead Développeur", bio: "Passionné par les technologies au service de l'humain, il conçoit une plateforme accessible à tous.", image: "/images/team/lucas.jpg", social: { linkedin: "#", github: "#" } },
        { name: "Tahiana Ranaivo", role: "Community Manager", bio: "Elle anime la communauté et s'assure que chaque candidat trouve le soutien nécessaire.", image: "/images/team/tahiana.jpg", social: { linkedin: "#", twitter: "#" } }
    ];

    const testimonials = [
        { name: "Rindra Rakoto", role: "Ingénieur Agronome", text: "Grâce à Bongolava Jobs, j'ai trouvé un poste qui correspond parfaitement à mes compétences en riziculture intensive.", rating: 5, location: "Tsiroanomandidy" },
        { name: "Sitraka Andria", role: "Technicien BTP", text: "Plateforme simple et efficace. J'ai été contacté par 3 entreprises en moins d'une semaine !", rating: 5, location: "Fenoarivobe" },
        { name: "Mialy Soa", role: "Comptable", text: "Le suivi personnalisé et les conseils m'ont permis de décrocher un CDI dans un cabinet réputé.", rating: 5, location: "Tsiroanomandidy" }
    ];

    return (
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-white overflow-hidden">

            {/* --- HERO SECTION AVEC ANIMATION --- */}
            <motion.section
                style={{ opacity, scale }}
                className="relative pt-32 pb-28 px-6 overflow-hidden"
            >
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-400/20 via-indigo-400/20 to-purple-400/20 rounded-full blur-[120px]"></div>
                    <div className="absolute top-20 right-10 w-96 h-96 bg-emerald-400/20 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-400/10 rounded-full blur-[80px]"></div>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="flex flex-col items-center text-center mb-16"
                    >
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-full mb-8 shadow-xl">
                            <Sparkles size={16} className="animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">L'excellence régionale depuis 2024</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-6 leading-[1.1]">
                            <span className="text-slate-900">Propulser les talents</span>
                            <br />
                            <span className="text-blue-600">du Bongolava</span>
                        </h1>

                        <p className="text-xl md:text-2xl text-slate-600 max-w-3xl leading-relaxed font-medium">
                            Bongolava Jobs est le premier écosystème digital dédié à l'emploi et à la formation dans la région 118.
                            Nous connectons les talents locaux aux opportunités qui transforment leur avenir.
                        </p>

                        <div className="flex flex-wrap gap-4 mt-12">
                            <Link
                                href="/register"
                                className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-sm flex items-center gap-2 hover:shadow-2xl hover:shadow-blue-500/30 transition-all"
                            >
                                Rejoindre la communauté <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                href="/evenements"
                                className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-2xl font-bold text-sm hover:border-blue-600 hover:text-blue-600 transition-all"
                            >
                                Découvrir les événements
                            </Link>
                        </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-16">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white rounded-2xl p-6 text-center border border-slate-100 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                            >
                                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg`}>
                                    <stat.icon size={22} />
                                </div>
                                <div className="text-2xl md:text-3xl font-black text-slate-900 mb-1">{stat.value}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* --- MISSION SECTION AVEC DESIGN MODERNE --- */}
            <section className="py-24 bg-white relative">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-8"
                        >
                            <div className="space-y-4">
                                <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">Notre raison d'être</span>
                                <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[1.1]">
                                    Digitaliser l'emploi
                                    <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600">
                                        dans le Bongolava
                                    </span>
                                </h2>
                            </div>

                            <p className="text-slate-600 text-lg leading-relaxed">
                                Dans une région où l'information circule difficilement, nous centralisons les opportunités pour que chaque talent,
                                de Tsiroanomandidy à Fenoarivobe, puisse trouver sa voie et contribuer au développement économique local.
                            </p>

                            <div className="space-y-4">
                                {[
                                    { text: "Connexion directe Recruteur-Candidat", icon: Users },
                                    { text: "Digitalisation du marché local de l'emploi", icon: Globe2 },
                                    { text: "Accompagnement personnalisé des talents", icon: Heart },
                                    { text: "Formations certifiantes gratuites", icon: GraduationCap }
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl hover:bg-blue-50 transition-colors group">
                                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                                            <item.icon size={18} />
                                        </div>
                                        <span className="font-bold text-slate-700 group-hover:text-blue-700 transition-colors">{item.text}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000"
                                    alt="Équipe Bongolava Jobs"
                                    className="w-full h-[500px] object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                                    <Quote size={40} className="opacity-50 mb-2" />
                                    <p className="text-lg font-bold italic">"Ensemble, construisons l'avenir du Bongolava"</p>
                                </div>
                            </div>

                            {/* Floating badge */}
                            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-4 shadow-2xl border border-slate-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center">
                                        <Award size={24} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-emerald-600 uppercase">Certifié</p>
                                        <p className="font-bold text-slate-900 text-sm">Région Bongolava</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* --- TEAM SECTION AVEC CARTES MODERNES --- */}
            <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
                <div className="max-w-6xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">L'équipe</span>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
                            Des passionnés <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600">à votre service</span>
                        </h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            Une équipe pluridisciplinaire engagée pour transformer l'emploi dans la région
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {team.map((member, index) => (
                            <motion.div
                                key={member.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="group"
                            >
                                <div className="relative mb-6 overflow-hidden rounded-3xl aspect-square bg-gradient-to-br from-slate-100 to-slate-200">
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 z-10"></div>
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="object-cover w-full h-full group-hover:scale-110 transition-all duration-700"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop';
                                        }}
                                    />
                                    <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-all duration-500 z-20">
                                        <div className="flex gap-3 justify-center">
                                            {member.social.linkedin && (
                                                <a href={member.social.linkedin} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-blue-600 transition-all">
                                                    <LinkedinIcon />
                                                </a>
                                            )}
                                            {member.social.twitter && (
                                                <a href={member.social.twitter} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-sky-500 transition-all">
                                                    <TwitterIcon />
                                                </a>
                                            )}
                                            {member.social.github && (
                                                <a href={member.social.github} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-slate-700 transition-all">
                                                    <GithubIcon />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <h3 className="text-xl font-black text-slate-900 mb-1">{member.name}</h3>
                                <p className="text-blue-600 font-bold text-xs uppercase tracking-wider mb-2">{member.role}</p>
                                <p className="text-slate-500 text-sm">{member.bio}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- TESTIMONIALS SECTION --- */}
            <section className="py-24 bg-white">
                <div className="max-w-6xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <span className="text-amber-600 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Témoignages</span>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
                            Ils nous <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">font confiance</span>
                        </h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={testimonial.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg hover:shadow-xl transition-all"
                            >
                                <div className="flex items-center gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                                    ))}
                                </div>
                                <p className="text-slate-600 leading-relaxed mb-6 italic">"{testimonial.text}"</p>
                                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                                        {testimonial.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{testimonial.name}</p>
                                        <p className="text-xs text-slate-500">{testimonial.role}</p>
                                        <div className="flex items-center gap-1 text-[9px] text-slate-400 mt-1">
                                            <MapPin size={10} /> {testimonial.location}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- VALUES & ENGAGEMENTS --- */}
            <section className="py-24 bg-gradient-to-r from-slate-900 to-slate-800">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8">
                            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
                                Nos valeurs
                                <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">fondamentales</span>
                            </h2>
                            <div className="space-y-6">
                                {[
                                    { title: "Transparence totale", desc: "Toutes les offres sont vérifiées manuellement par notre équipe pour garantir votre sécurité.", icon: Shield },
                                    { title: "Accessibilité universelle", desc: "Une interface optimisée pour le mobile et les connexions bas débit, car l'emploi ne doit pas attendre.", icon: Globe2 },
                                    { title: "Impact local", desc: "Nous concentrons nos efforts sur la région du Bongolava pour un développement économique durable.", icon: Heart },
                                    { title: "Innovation continue", desc: "Nous innovons pour proposer les meilleurs outils aux candidats et recruteurs.", icon: Zap }
                                ].map((value, i) => (
                                    <div key={i} className="flex gap-4 p-5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
                                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                                            <value.icon size={22} />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-white mb-1">{value.title}</h4>
                                            <p className="text-slate-300 text-sm">{value.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                                <div className="flex items-center gap-3 mb-6">
                                    <Calendar size={28} className="text-blue-400" />
                                    <h3 className="text-2xl font-black text-white">Rejoignez-nous</h3>
                                </div>
                                <p className="text-slate-300 mb-8">
                                    Vous souhaitez contribuer à notre mission ? Nous recherchons des talents passionnés pour renforcer notre équipe.
                                </p>
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 text-blue-400 font-bold hover:text-blue-300 transition-colors"
                                >
                                    Nous contacter <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- CTA FINAL --- */}
            <section className="py-20 bg-white">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-white"
                    >
                        <Sparkles size={48} className="mx-auto mb-6 opacity-80" />
                        <h2 className="text-3xl md:text-4xl font-black mb-4">Prêt à transformer votre carrière ?</h2>
                        <p className="text-blue-100 mb-8 max-w-md mx-auto">
                            Rejoignez la communauté Bongolava Jobs et découvrez des opportunités près de chez vous.
                        </p>
                        <div className="flex flex-wrap gap-4 justify-center">
                            <Link
                                href="/register"
                                className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-bold hover:shadow-xl transition-all"
                            >
                                Créer mon compte gratuit
                            </Link>
                            <Link
                                href="/evenements"
                                className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white rounded-2xl font-bold hover:bg-white/30 transition-all"
                            >
                                Voir les événements
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </main>
    );
}