"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Calendar, MapPin, Clock, Users,
    CheckCircle2, Share2, Info, Send,
    ShieldCheck, Bell, Smartphone, Globe,
    ChevronRight, Heart, Loader2, Star, Sparkles,
    AlertCircle, X, Phone, Mail, Building2, Award,
    Copy, Check, ExternalLink
} from 'lucide-react';
import { eventsAPI } from '@/lib/api';
import { formatDate as formatDateUtil } from '@/utils/format';
import Link from 'next/link';

// Composants SVG pour les réseaux sociaux
const LinkedinIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);

const FacebookIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
);

const TwitterIcon = (props: any) => (
    <svg {...props} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
);

// Types API
interface ApiEvent {
    id: number;
    title: string;
    description: string;
    location: string;
    date: string;
    time: string;
    type: 'salon' | 'formation' | 'atelier' | 'forum';
    organizer: string;
    created_at: string;
    max_participants?: number;
    registrations?: Array<any>;
}

// Mapping des types
const typeLabels: Record<string, string> = {
    salon: "Salon de l'emploi",
    formation: "Formation",
    atelier: "Atelier",
    forum: "Forum"
};

const typeColors: Record<string, string> = {
    salon: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    formation: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    atelier: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    forum: "bg-purple-500/20 text-purple-300 border-purple-500/30"
};

const getTypeLabel = (type: string): string => typeLabels[type] || type;
const getTypeColor = (type: string): string => typeColors[type] || "bg-gray-500/20 text-gray-300 border-gray-500/30";

const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatTime = (timeString: string): string => timeString;

// Données mockées pour le programme et les intervenants (à enrichir depuis API si besoin)
const mockProgram = [
    { time: "09:00", title: "Accueil et enregistrement", description: "Café d'accueil et distribution des badges" },
    { time: "10:00", title: "Conférence d'ouverture", description: "Présentation des objectifs de la journée" },
    { time: "11:30", title: "Atelier pratique", description: "Session interactive avec les experts" },
    { time: "12:30", title: "Pause déjeuner", description: "Buffet offert" },
    { time: "14:00", title: "Table ronde", description: "Échanges avec les recruteurs" },
    { time: "16:00", title: "Clôture", description: "Remise des attestations et networking" }
];

const mockSpeakers = [
    { name: "Dr. Andry R.", role: "Directeur régional de l'emploi", photo: "", linkedin: "#" },
    { name: "Mme Lala N.", role: "Responsable RH Groupe", photo: "", linkedin: "#" },
    { name: "M. Haja R.", role: "Expert en innovation", photo: "", linkedin: "#" }
];

export default function EventDetailPage() {
    const router = useRouter();
    const params = useParams();
    const eventId = params.id as string;
    const [event, setEvent] = useState<ApiEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
    const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
    const [copiedLink, setCopiedLink] = useState(false);

    // Récupération de l'événement
    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const numericId = parseInt(eventId);
                if (isNaN(numericId)) throw new Error("ID invalide");
                const response = await eventsAPI.getById(numericId.toString());
                setEvent(response.data);
            } catch (err) {
                setError("Événement non trouvé");
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [eventId]);

    // Favoris
    useEffect(() => {
        if (event) {
            try {
                const saved = localStorage.getItem('savedEvents');
                if (saved) {
                    const savedIds = JSON.parse(saved);
                    setIsSaved(savedIds.includes(event.id));
                }
            } catch (err) {}
        }
    }, [event]);

    const validateForm = (): boolean => {
        const errors: any = {};
        if (!formData.name.trim()) errors.name = "Nom requis";
        else if (formData.name.trim().length < 2) errors.name = "Nom trop court";
        if (!formData.email.trim()) errors.email = "Email requis";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Email invalide";
        if (!formData.phone.trim()) errors.phone = "Téléphone requis";
        else if (!/^(\+261|0)[0-9]{9}$/.test(formData.phone.replace(/\s/g, ''))) errors.phone = "Numéro invalide (ex: 0341234567)";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        setIsSubmitting(true);
        try {
            if (event) {
                await eventsAPI.register(event.id.toString(), formData);
                setIsSubmitted(true);
                setTimeout(() => {
                    setShowRegisterModal(false);
                    setIsSubmitted(false);
                    setFormData({ name: '', email: '', phone: '' });
                }, 2000);
            }
        } catch (err) {
            alert("Erreur lors de l'inscription. Veuillez réessayer.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveEvent = () => {
        if (!event) return;
        const newSaved = !isSaved;
        setIsSaved(newSaved);
        try {
            const saved = localStorage.getItem('savedEvents');
            let savedIds = saved ? JSON.parse(saved) : [];
            if (newSaved) savedIds.push(event.id);
            else savedIds = savedIds.filter((id: number) => id !== event.id);
            localStorage.setItem('savedEvents', JSON.stringify(savedIds));
        } catch (err) {}
    };

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: event?.title,
                    text: `Découvrez l'événement ${event?.title} à ${event?.location}`,
                    url
                });
            } catch (err) {}
        } else {
            await navigator.clipboard.writeText(url);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
        }
    };

    const isEventUpcoming = (date: string): boolean => {
        const today = new Date().toISOString().split('T')[0];
        return date >= today;
    };

    // Compte à rebours
    const getTimeRemaining = (targetDate: string) => {
        const now = new Date().getTime();
        const target = new Date(targetDate).getTime();
        const diff = target - now;
        if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
        return {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (86400000)) / (3600000)),
            minutes: Math.floor((diff % 3600000) / 60000),
            seconds: Math.floor((diff % 60000) / 1000)
        };
    };
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    useEffect(() => {
        if (!event) return;
        const interval = setInterval(() => {
            setTimeLeft(getTimeRemaining(event.date));
        }, 1000);
        return () => clearInterval(interval);
    }, [event]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <Loader2 size={40} className="animate-spin text-blue-600" />
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="text-center max-w-md bg-white rounded-2xl p-8 shadow-xl">
                    <Calendar size={48} className="text-red-400 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Événement introuvable</h2>
                    <p className="text-gray-500 mb-6">L'événement que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link href="/evenements">
                        <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold">Retour aux événements</button>
                    </Link>
                </div>
            </div>
        );
    }

    const isUpcoming = isEventUpcoming(event.date);
    const participantsCount = event.registrations?.length || 0;
    const maxParticipants = event.max_participants || null;

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 pb-24">
            {/* Barre de navigation sticky */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="group flex items-center gap-3 text-gray-600 hover:text-blue-600 transition-colors font-bold text-[10px] uppercase tracking-wider">
                        <div className="p-3 bg-gray-50 rounded-2xl group-hover:bg-blue-50 transition-all"><ArrowLeft size={18} /></div>
                        Retour aux événements
                    </button>
                    <div className="flex gap-3">
                        <button onClick={handleSaveEvent} className={`p-3 border rounded-2xl transition-all ${isSaved ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-white border-gray-100 text-gray-400 hover:text-rose-500 hover:shadow-md'}`}>
                            <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
                        </button>
                        <button onClick={handleShare} className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-blue-600 hover:shadow-md transition-all">
                            {copiedLink ? <Check size={20} className="text-green-500" /> : <Share2 size={20} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero avec image de couverture et parallaxe */}
            <div className="relative h-[60vh] md:h-[70vh] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 to-green-900/70 z-10"></div>
                <img
                    src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070&auto=format"
                    alt="Event cover"
                    className="absolute inset-0 w-full h-full object-cover transform scale-105 transition-transform duration-700 will-change-transform"
                    style={{ transform: 'scale(1.05)' }}
                />
                <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-center px-6">
                    <div className="flex flex-wrap justify-center gap-3 mb-6">
                        <span className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider border backdrop-blur-sm ${getTypeColor(event.type)}`}>
                            {getTypeLabel(event.type)}
                        </span>
                        {isUpcoming && (
                            <span className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-full text-[10px] font-bold uppercase border border-white/30">
                                🔥 Bientôt
                            </span>
                        )}
                    </div>
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white max-w-4xl leading-tight tracking-tighter drop-shadow-2xl">
                        {event.title}
                    </h1>
                    <p className="text-white/80 text-lg md:text-xl mt-4 max-w-2xl">{event.location}</p>
                </div>
            </div>

            {/* Compte à rebours (glass card) */}
            {isUpcoming && (
                <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-30">
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/30 p-4 shadow-2xl">
                        <div className="flex flex-wrap justify-center gap-6 text-center">
                            <div className="flex flex-col">
                                <span className="text-3xl md:text-4xl font-black text-white">{timeLeft.days}</span>
                                <span className="text-xs text-white/70 uppercase">Jours</span>
                            </div>
                            <div className="text-3xl text-white/30">:</div>
                            <div className="flex flex-col">
                                <span className="text-3xl md:text-4xl font-black text-white">{timeLeft.hours}</span>
                                <span className="text-xs text-white/70 uppercase">Heures</span>
                            </div>
                            <div className="text-3xl text-white/30">:</div>
                            <div className="flex flex-col">
                                <span className="text-3xl md:text-4xl font-black text-white">{timeLeft.minutes}</span>
                                <span className="text-xs text-white/70 uppercase">Minutes</span>
                            </div>
                            <div className="text-3xl text-white/30">:</div>
                            <div className="flex flex-col">
                                <span className="text-3xl md:text-4xl font-black text-white">{timeLeft.seconds}</span>
                                <span className="text-xs text-white/70 uppercase">Secondes</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Contenu principal : deux colonnes */}
            <main className="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Colonne gauche (contenu) */}
                <div className="lg:col-span-7 space-y-10">
                    {/* Description */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Info size={24} className="text-blue-600" /> À propos</h2>
                        <p className="text-gray-600 leading-relaxed whitespace-pre-line">{event.description}</p>
                        <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                            <p className="text-gray-600 text-sm"><span className="font-bold text-blue-600">Organisé par :</span> {event.organizer}</p>
                        </div>
                    </section>

                    {/* Programme (timeline) */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><Clock size={24} className="text-blue-600" /> Programme</h2>
                        <div className="space-y-4">
                            {mockProgram.map((item, idx) => (
                                <div key={idx} className="flex gap-4 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100">
                                    <div className="w-24 text-sm font-bold text-blue-600">{item.time}</div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-900">{item.title}</h3>
                                        <p className="text-sm text-gray-500">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Intervenants */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><Users size={24} className="text-blue-600" /> Intervenants</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {mockSpeakers.map((speaker, idx) => (
                                <div key={idx} className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100">
                                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white text-2xl font-bold shadow-md mb-3">
                                        {speaker.name.charAt(0)}
                                    </div>
                                    <h3 className="font-bold text-gray-900">{speaker.name}</h3>
                                    <p className="text-xs text-gray-500">{speaker.role}</p>
                                    <a href={speaker.linkedin} target="_blank" rel="noopener" className="inline-block mt-2 text-blue-600 hover:underline">
                                        <LinkedinIcon size={16} />
                                    </a>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Carte interactive */}
                    <section>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2"><MapPin size={24} className="text-green-600" /> Lieu</h2>
                        <div className="rounded-2xl overflow-hidden shadow-md border border-gray-200">
                            <iframe
                                src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&output=embed`}
                                width="100%"
                                height="300"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="pointer-events-none"
                            ></iframe>
                            <div className="p-3 bg-white text-center">
                                <a href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`} target="_blank" rel="noopener" className="text-blue-600 text-sm font-medium inline-flex items-center gap-1">
                                    Ouvrir dans Google Maps <ExternalLink size={14} />
                                </a>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Colonne droite : Carte sticky récapitulative */}
                <div className="lg:col-span-5">
                    <div className="sticky top-28 space-y-6">
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/30">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Récapitulatif</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Calendar size={20} className="text-blue-600" />
                                    <div><p className="text-xs text-gray-500">Date</p><p className="font-medium">{formatDate(event.date)}</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Clock size={20} className="text-blue-600" />
                                    <div><p className="text-xs text-gray-500">Horaire</p><p className="font-medium">{formatTime(event.time)}</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <MapPin size={20} className="text-green-600" />
                                    <div><p className="text-xs text-gray-500">Lieu</p><p className="font-medium">{event.location}</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <ShieldCheck size={20} className="text-emerald-600" />
                                    <div><p className="text-xs text-gray-500">Prix</p><p className="font-bold text-emerald-600">Gratuit</p></div>
                                </div>
                                {maxParticipants && (
                                    <div className="flex items-center gap-3">
                                        <Users size={20} className="text-purple-600" />
                                        <div><p className="text-xs text-gray-500">Places restantes</p><p className="font-medium">{Math.max(0, maxParticipants - participantsCount)} / {maxParticipants}</p></div>
                                    </div>
                                )}
                            </div>
                            {isUpcoming ? (
                                <button
                                    onClick={() => setShowRegisterModal(true)}
                                    className="w-full mt-6 py-4 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold uppercase tracking-wider text-sm shadow-md hover:shadow-lg transition-all"
                                >
                                    Réserver ma place
                                </button>
                            ) : (
                                <div className="mt-6 p-4 bg-gray-100 rounded-xl text-center text-gray-500">Événement terminé</div>
                            )}
                        </div>

                        {/* Partage social */}
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-white/30">
                            <p className="text-xs font-bold text-gray-500 mb-2">Partager l'événement</p>
                            <div className="flex gap-3">
                                <button onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`)} className="p-2 bg-gray-100 rounded-full hover:bg-blue-100 transition">
                                    <FacebookIcon size={18} className="text-gray-600" />
                                </button>
                                <button onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(event.title)}`)} className="p-2 bg-gray-100 rounded-full hover:bg-sky-100 transition">
                                    <TwitterIcon size={18} className="text-gray-600" />
                                </button>
                                <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(event.title + ' ' + window.location.href)}`)} className="p-2 bg-gray-100 rounded-full hover:bg-green-100 transition">
                                    <Smartphone size={18} className="text-gray-600" />
                                </button>
                                <button onClick={handleShare} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                                    <Copy size={18} className="text-gray-600" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal d'inscription */}
            <AnimatePresence>
                {showRegisterModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
                        >
                            <div className="flex justify-between items-center p-5 border-b border-gray-100">
                                <h3 className="text-xl font-bold text-gray-900">Inscription à l'événement</h3>
                                <button onClick={() => setShowRegisterModal(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                            </div>
                            {!isSubmitted ? (
                                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                    <div>
                                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Nom complet *</label>
                                        <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={`w-full p-3 bg-gray-50 border rounded-xl ${formErrors.name ? 'border-red-500' : 'border-gray-200'}`} placeholder="Jean Rakoto" />
                                        {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Email *</label>
                                        <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={`w-full p-3 bg-gray-50 border rounded-xl ${formErrors.email ? 'border-red-500' : 'border-gray-200'}`} placeholder="jean@email.com" />
                                        {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Téléphone *</label>
                                        <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={`w-full p-3 bg-gray-50 border rounded-xl ${formErrors.phone ? 'border-red-500' : 'border-gray-200'}`} placeholder="034 00 000 00" />
                                        {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
                                    </div>
                                    <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                                        {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                        {isSubmitting ? 'Envoi...' : 'Confirmer l\'inscription'}
                                    </button>
                                </form>
                            ) : (
                                <div className="p-6 text-center">
                                    <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
                                    <h4 className="text-xl font-bold text-gray-900 mb-2">Inscription confirmée !</h4>
                                    <p className="text-gray-500">Vous recevrez un email de confirmation.</p>
                                    <button onClick={() => setShowRegisterModal(false)} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">Fermer</button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}