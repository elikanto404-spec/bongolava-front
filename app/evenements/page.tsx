"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    MapPin,
    Clock,
    ArrowRight,
    Search,
    Filter,
    Sparkles,
    Briefcase,
    X,
    Loader2,
    AlertCircle,
    RefreshCw,
    Star,
    Users,
    TrendingUp,
    Heart,
    Share2,
    Zap,
    ChevronDown,
    ChevronUp,
    Eye,
    Award,
    Globe
} from 'lucide-react';
import Link from 'next/link';
import { eventsAPI } from '@/lib/api';
import { formatDate as formatDateUtil } from '@/utils/format';

// --- TYPES API synchronisés avec le backend ---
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

interface FilterState {
    category: string;
    searchTerm: string;
    dateRange: 'all' | 'upcoming' | 'past';
}

// Catégories disponibles
const CATEGORIES = ["Tous", "salon", "formation", "atelier", "forum"];

// Mapping des types en français
const typeLabels: Record<string, string> = {
    salon: "Salon de l'emploi",
    formation: "Formation",
    atelier: "Atelier",
    forum: "Forum"
};

// Mapping des couleurs par type (style premium)
const typeColors: Record<string, string> = {
    salon: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    formation: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    atelier: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    forum: "bg-purple-500/20 text-purple-300 border-purple-500/30"
};

// Helper pour obtenir le type en français
const getTypeLabel = (type: string): string => {
    return typeLabels[type] || type;
};

// Helper pour obtenir la couleur du type
const getTypeColor = (type: string): string => {
    return typeColors[type] || "bg-gray-500/20 text-gray-300 border-gray-500/30";
};

// Helper pour formater la date en français
const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
};

// Helper pour obtenir le mois
const formatMonth = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase();
};

// Helper pour obtenir le jour
const formatDay = (dateString: string): string => {
    const date = new Date(dateString);
    return date.getDate().toString();
};

// Helper pour savoir si l'événement est à venir
const isUpcoming = (date: string): boolean => {
    const today = new Date().toISOString().split('T')[0];
    return date >= today;
};

export default function EventsPage() {
    const [events, setEvents] = useState<ApiEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<FilterState>({
        category: "Tous",
        searchTerm: "",
        dateRange: "upcoming"
    });
    const [showFilters, setShowFilters] = useState(false);
    const [savedEvents, setSavedEvents] = useState<number[]>([]);
    const [hoveredCard, setHoveredCard] = useState<number | null>(null);

    // Chargement des événements depuis l'API
    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await eventsAPI.getAll();
                setEvents(response.data || []);
            } catch (err) {
                console.error("Erreur lors du chargement:", err);
                setError("Impossible de charger les événements. Vérifiez votre connexion.");
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // Chargement des événements sauvegardés (localStorage)
    useEffect(() => {
        try {
            const saved = localStorage.getItem('savedEvents');
            if (saved) {
                setSavedEvents(JSON.parse(saved));
            }
        } catch (err) {
            console.error('Erreur chargement favoris:', err);
        }
    }, []);

    // Sauvegarde des favoris
    const toggleSaveEvent = (eventId: number) => {
        const newSaved = savedEvents.includes(eventId)
            ? savedEvents.filter(id => id !== eventId)
            : [...savedEvents, eventId];
        setSavedEvents(newSaved);
        localStorage.setItem('savedEvents', JSON.stringify(newSaved));
    };

    // Logique de filtrage
    const filteredEvents = useMemo(() => {
        let filtered = [...events];
        const today = new Date().toISOString().split('T')[0];

        // Filtre recherche
        if (filters.searchTerm.trim()) {
            const term = filters.searchTerm.toLowerCase();
            filtered = filtered.filter(event =>
                event.title.toLowerCase().includes(term) ||
                event.location.toLowerCase().includes(term) ||
                event.organizer.toLowerCase().includes(term) ||
                event.description.toLowerCase().includes(term)
            );
        }

        // Filtre catégorie
        if (filters.category !== "Tous") {
            filtered = filtered.filter(event => event.type === filters.category);
        }

        // Filtre date
        if (filters.dateRange === 'upcoming') {
            filtered = filtered.filter(event => event.date >= today);
        } else if (filters.dateRange === 'past') {
            filtered = filtered.filter(event => event.date < today);
        }

        // Tri par date (plus proche d'abord)
        filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return filtered;
    }, [events, filters]);

    // Réinitialisation des filtres
    const resetFilters = () => {
        setFilters({
            category: "Tous",
            searchTerm: "",
            dateRange: "upcoming"
        });
        setShowFilters(false);
    };

    // Statistiques
    const stats = {
        total: events.length,
        upcoming: events.filter(e => isUpcoming(e.date)).length,
        categories: new Set(events.map(e => e.type)).size
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="relative">
                    <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-pulse"></div>
                    <div className="absolute inset-0 w-20 h-20 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                </div>
                <p className="ml-4 text-gray-500 font-medium">Chargement des événements...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
                <div className="text-center max-w-md bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur de chargement</h2>
                    <p className="text-gray-500">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 pb-24">
            {/* --- HERO SECTION FUTURISTE AVEC GLASSMORPHISM --- */}
            <section className="relative overflow-hidden pt-32 pb-44 px-6">
                {/* Mesh gradient animé */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-green-600 animate-gradient-x" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[120px] animate-float" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-[120px] animate-float animation-delay-2000" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-md text-white rounded-full text-[11px] font-bold uppercase tracking-wider mb-8 border border-white/20">
                            <Sparkles size={14} className="animate-pulse text-yellow-300" />
                            Agenda officiel Bongolava
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] mb-6 tracking-tighter">
                            L'avenir de l'emploi
                            <span className="block bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                                en mouvement
                            </span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-white/80 text-lg font-medium leading-relaxed mb-12">
                            Explorez, apprenez, connectez : votre prochain chapitre commence ici, dans la région Bongolava.
                        </p>

                        {/* STATS CARDS - Glassmorphism */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
                            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <Calendar size={24} className="text-yellow-300" />
                                    <p className="text-3xl font-bold text-white">{stats.total}</p>
                                </div>
                                <p className="text-sm text-white/70">Événements</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <TrendingUp size={24} className="text-emerald-300" />
                                    <p className="text-3xl font-bold text-white">{stats.upcoming}</p>
                                </div>
                                <p className="text-sm text-white/70">À venir</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <Award size={24} className="text-purple-300" />
                                    <p className="text-3xl font-bold text-white">{stats.categories}</p>
                                </div>
                                <p className="text-sm text-white/70">Catégories</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* --- BARRE DE RECHERCHE ET FILTRES (STICKY) --- */}
            <div className="sticky top-24 z-30 max-w-7xl mx-auto px-6 -mt-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/30 p-4 md:p-6"
                >
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={filters.searchTerm}
                                onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                                placeholder="Rechercher un événement, un lieu, un organisateur..."
                                className="w-full pl-14 pr-12 py-4 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-medium text-gray-700 placeholder:text-gray-400"
                            />
                            {filters.searchTerm && (
                                <button
                                    onClick={() => setFilters(prev => ({ ...prev, searchTerm: "" }))}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <X size={16} className="text-gray-400" />
                                </button>
                            )}
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all ${showFilters
                                ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                : 'bg-white/50 backdrop-blur-sm text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <Filter size={18} /> {showFilters ? 'Masquer filtres' : 'Filtres avancés'}
                            {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                    </div>

                    {/* FILTRES AVANCÉS */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden mt-6 pt-6 border-t border-gray-200/50"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 block">Catégorie</label>
                                        <div className="flex flex-wrap gap-2">
                                            {CATEGORIES.map((cat) => (
                                                <button
                                                    key={cat}
                                                    onClick={() => setFilters(prev => ({ ...prev, category: cat }))}
                                                    className={`px-4 py-2 rounded-xl text-[11px] font-bold transition-all ${filters.category === cat
                                                        ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {cat === "Tous" ? "Tous" : getTypeLabel(cat)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-3 block">Période</label>
                                        <div className="flex gap-2">
                                            {[
                                                { value: 'upcoming', label: 'À venir' },
                                                { value: 'all', label: 'Tous' },
                                                { value: 'past', label: 'Passés' }
                                            ].map(option => (
                                                <button
                                                    key={option.value}
                                                    onClick={() => setFilters(prev => ({ ...prev, dateRange: option.value as FilterState['dateRange'] }))}
                                                    className={`flex-1 px-4 py-2 rounded-xl text-[11px] font-bold transition-all ${filters.dateRange === option.value
                                                        ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 pt-4 flex justify-end">
                                    <button
                                        onClick={resetFilters}
                                        className="px-6 py-2.5 text-gray-500 hover:text-gray-700 font-medium text-sm flex items-center gap-2 transition-colors"
                                    >
                                        <RefreshCw size={14} /> Réinitialiser
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>

            {/* --- GRILLE D'ÉVÉNEMENTS (CARTES MODERNES) --- */}
            <section className="max-w-7xl mx-auto px-6 mt-16">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                            {filters.searchTerm ? `Résultats pour "${filters.searchTerm}"` : 'Événements'}
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                            {filteredEvents.length} événement{filteredEvents.length !== 1 ? 's' : ''} trouvé{filteredEvents.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    {savedEvents.length > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-amber-50/80 backdrop-blur-sm rounded-xl text-amber-600 text-xs font-bold border border-amber-200">
                            <Star size={14} fill="currentColor" /> {savedEvents.length} favori{savedEvents.length !== 1 ? 's' : ''}
                        </div>
                    )}
                </div>

                {filteredEvents.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-32 bg-white/50 backdrop-blur-sm rounded-2xl border-2 border-dashed border-gray-200"
                    >
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun événement trouvé</h3>
                        <p className="text-gray-500 max-w-md mx-auto">
                            Aucun événement ne correspond à vos critères.
                        </p>
                        <button
                            onClick={resetFilters}
                            className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm inline-flex items-center gap-2 shadow-md hover:shadow-lg transition"
                        >
                            <RefreshCw size={16} /> Réinitialiser les filtres
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredEvents.map((event, index) => {
                                const isUpcomingEvent = isUpcoming(event.date);
                                const isSaved = savedEvents.includes(event.id);
                                return (
                                    <motion.div
                                        layout
                                        key={event.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                        onMouseEnter={() => setHoveredCard(event.id)}
                                        onMouseLeave={() => setHoveredCard(null)}
                                        className="group relative bg-white/70 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                                    >
                                        {/* Effet de brillance au survol */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
                                        
                                        {/* Bandeau supérieur coloré */}
                                        <div className={`h-1.5 bg-gradient-to-r ${event.type === 'salon' ? 'from-blue-500 to-cyan-500' :
                                                event.type === 'formation' ? 'from-emerald-500 to-green-500' :
                                                    event.type === 'atelier' ? 'from-orange-500 to-amber-500' :
                                                        'from-purple-500 to-pink-500'
                                            }`} />
                                        
                                        <div className="p-6">
                                            {/* En-tête : catégorie + date */}
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex flex-wrap gap-2">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getTypeColor(event.type)}`}>
                                                        {getTypeLabel(event.type)}
                                                    </span>
                                                    {!isUpcomingEvent && (
                                                        <span className="px-3 py-1 bg-gray-100/80 text-gray-500 rounded-full text-[10px] font-bold uppercase">
                                                            Passé
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-center">
                                                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500/20 to-green-500/20 backdrop-blur-sm border border-white/30 flex flex-col items-center justify-center text-gray-800 shadow-md">
                                                        <span className="text-xl font-bold leading-none">{formatDay(event.date)}</span>
                                                        <span className="text-[9px] font-bold uppercase">{formatMonth(event.date)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Titre */}
                                            <Link href={`/evenements/${event.id}`}>
                                                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                                                    {event.title}
                                                </h3>
                                            </Link>

                                            {/* Description courte */}
                                            <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                                                {event.description}
                                            </p>

                                            {/* Infos pratiques */}
                                            <div className="space-y-2 mb-6">
                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                    <Clock size={16} className="text-gray-400" />
                                                    <span>{event.time}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                    <MapPin size={16} className="text-green-500" />
                                                    <span className="truncate">{event.location}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                    <Briefcase size={16} className="text-gray-400" />
                                                    <span>Organisé par {event.organizer}</span>
                                                </div>
                                            </div>

                                            {/* Boutons d'action */}
                                            <div className="flex items-center gap-3">
                                                <Link
                                                    href={`/evenements/${event.id}`}
                                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm hover:shadow-md transition-all group-hover:scale-105 duration-300"
                                                >
                                                    Voir détails <ArrowRight size={16} className="group-hover:translate-x-0.5 transition" />
                                                </Link>
                                                <button
                                                    onClick={() => toggleSaveEvent(event.id)}
                                                    className={`p-3 rounded-xl border-2 transition-all ${isSaved
                                                            ? 'border-amber-400 bg-amber-50 text-amber-500'
                                                            : 'border-gray-200 bg-white/50 text-gray-400 hover:border-amber-300 hover:text-amber-500'
                                                        }`}
                                                >
                                                    <Star size={18} fill={isSaved ? "currentColor" : "none"} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Effet de bordure animée au survol */}
                                        <div className="absolute inset-0 rounded-2xl pointer-events-none border border-transparent group-hover:border-blue-500/30 transition-all duration-500" />
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </section>

            {/* --- NEWSLETTER SECTION (GLASS) --- */}
            <section className="max-w-7xl mx-auto px-6 mt-24">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-green-600 p-8 md:p-12 text-center shadow-2xl">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px]" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-[80px]" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-[10px] font-bold uppercase tracking-wider mb-4 border border-white/30">
                            <Sparkles size={12} /> Restez informé
                        </div>
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                            Ne ratez aucun événement
                        </h3>
                        <p className="text-white/80 mb-6 max-w-md mx-auto">
                            Recevez les prochains événements directement dans votre boîte mail.
                        </p>
                        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                            <input
                                type="email"
                                placeholder="Votre email"
                                className="flex-1 px-6 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                            />
                            <button
                                type="submit"
                                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-md"
                            >
                                S'abonner
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}