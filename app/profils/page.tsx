"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
    Search,
    MapPin,
    Briefcase,
    GraduationCap,
    UserCircle2,
    CheckCircle2,
    ArrowUpRight,
    SlidersHorizontal,
    Users,
    Filter,
    X,
    Star,
    Award,
    Clock,
    Calendar,
    Mail,
    Phone,
    Globe,
    Bookmark,
    Heart,
    Eye,
    TrendingUp,
    Sparkles,
    Zap,
    Shield,
    Code2,
    Layers,
    LayoutGrid,
    List,
    ChevronDown,
    ChevronUp,
    Download,
    Share2,
    MessageCircle,
    Loader2,
    AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { candidatesAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';
import { getStorageUrl } from '@/lib/config';

// Types API synchronisés avec le backend
interface ApiCandidate {
    id: number;
    first_name: string;
    last_name: string;
    age: number;
    gender: string;
    location: string;
    address: string;
    job_target: string;
    skills: string;
    experiences: string;
    educations: string;
    certifications: string;
    languages: string;
    portfolio: string;
    linkedin: string;
    github: string;
    cv_path: string | null;
    photo_path: string | null;
    created_at: string;
    experience_level?: string;
}

export default function ProfilesPage() {
    const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("all");
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [sortBy, setSortBy] = useState<"recent" | "experience">("recent");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [savedProfiles, setSavedProfiles] = useState<number[]>([]);

    // Récupération des candidats depuis l'API
    useEffect(() => {
        const fetchCandidates = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await candidatesAPI.getAll();
                setCandidates(response.data || []);
            } catch (error) {
                console.error("Erreur lors du chargement des candidats:", error);
                setError("Impossible de charger les profils. Vérifiez votre connexion.");
            } finally {
                setLoading(false);
            }
        };
        fetchCandidates();
    }, []);

    // Charger les profils sauvegardés
    useEffect(() => {
        try {
            const saved = localStorage.getItem('savedCandidates');
            if (saved) {
                setSavedProfiles(JSON.parse(saved));
            }
        } catch (err) {
            console.error('Erreur chargement favoris:', err);
        }
    }, []);

    // Sauvegarder les favoris
    useEffect(() => {
        localStorage.setItem('savedCandidates', JSON.stringify(savedProfiles));
    }, [savedProfiles]);

    // Extraire les compétences uniques
    const allSkills = useMemo(() => {
        const skillsSet = new Set<string>();
        candidates.forEach(candidate => {
            if (candidate.skills) {
                candidate.skills.split(',').forEach(skill => {
                    skillsSet.add(skill.trim());
                });
            }
        });
        return Array.from(skillsSet).sort();
    }, [candidates]);

    // Extraire les localisations uniques
    const locations = useMemo(() => {
        const locs = new Map<string, number>();
        candidates.forEach(candidate => {
            if (candidate.location) {
                locs.set(candidate.location, (locs.get(candidate.location) || 0) + 1);
            }
        });
        return Array.from(locs.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }, [candidates]);

    // Compter les filtres actifs
    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (selectedLocation !== "all") count++;
        if (selectedSkills.length > 0) count++;
        if (searchQuery) count++;
        return count;
    }, [selectedLocation, selectedSkills, searchQuery]);

    const toggleSkill = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };

    const toggleSaveProfile = (profileId: number) => {
        setSavedProfiles(prev =>
            prev.includes(profileId)
                ? prev.filter(id => id !== profileId)
                : [...prev, profileId]
        );
    };

    const resetFilters = () => {
        setSelectedLocation("all");
        setSelectedSkills([]);
        setSearchQuery("");
    };

    // Calculer l'expérience approximative
    const getExperienceFromDate = (createdAt: string): string => {
        const date = new Date(createdAt);
        const now = new Date();
        const diffYears = now.getFullYear() - date.getFullYear();
        if (diffYears <= 1) return "Débutant (0-1 an)";
        if (diffYears <= 3) return "Confirmé (2-3 ans)";
        return "Senior (4+ ans)";
    };

    // Simuler la disponibilité (basée sur l'âge du compte)
    const getAvailability = (createdAt: string): { label: string; color: string } => {
        const date = new Date(createdAt);
        const now = new Date();
        const diffMonths = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
        if (diffMonths < 1) return { label: "Disponible immédiatement", color: "bg-green-100 text-green-700" };
        if (diffMonths < 3) return { label: "Disponible sous 15 jours", color: "bg-yellow-100 text-yellow-700" };
        return { label: "En poste (disponible sur préavis)", color: "bg-blue-100 text-blue-700" };
    };

    // Filtrer et trier les candidats
    const filteredAndSortedCandidates = useMemo(() => {
        let filtered = candidates.filter(candidate => {
            const fullName = `${candidate.first_name} ${candidate.last_name}`.toLowerCase();
            const matchesSearch = searchQuery === "" ||
                fullName.includes(searchQuery.toLowerCase()) ||
                candidate.job_target?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                candidate.skills?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesLocation = selectedLocation === "all" || candidate.location === selectedLocation;

            const candidateSkills = candidate.skills ? candidate.skills.split(',').map(s => s.trim()) : [];
            const matchesSkills = selectedSkills.length === 0 ||
                selectedSkills.every(skill => candidateSkills.includes(skill));

            return matchesSearch && matchesLocation && matchesSkills;
        });

        // Tri
        switch (sortBy) {
            case "experience":
                filtered.sort((a, b) => {
                    const expA = new Date(a.created_at).getFullYear();
                    const expB = new Date(b.created_at).getFullYear();
                    return expB - expA;
                });
                break;
            case "recent":
            default:
                filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                break;
        }

        return filtered;
    }, [candidates, searchQuery, selectedLocation, selectedSkills, sortBy]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des profils...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle size={40} className="text-red-500" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Erreur de chargement</h2>
                    <p className="text-gray-500">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50">
            {/* --- HEADER PREMIUM --- */}
            <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 pt-24 pb-20 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5"></div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-[100px]"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div className="max-w-2xl space-y-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full"
                            >
                                <Users size={14} className="text-white" />
                                <span className="text-white text-[10px] font-bold uppercase tracking-wider">
                                    Annuaire des talents
                                </span>
                                <Sparkles size={12} className="text-yellow-300" />
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tighter leading-[1.1]"
                            >
                                Trouvez les
                                <span className="block bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">
                                    Talents de demain
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-white/80 text-lg font-medium max-w-xl leading-relaxed"
                            >
                                Explorez les profils des professionnels de la région Bongolava.
                            </motion.p>

                            {/* Statistiques */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="flex flex-wrap gap-6 pt-4"
                            >
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                                        <Users size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-xl">{candidates.length}</p>
                                        <p className="text-white/60 text-[10px] font-bold uppercase">Talents actifs</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                                        <Briefcase size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-xl">{allSkills.length}</p>
                                        <p className="text-white/60 text-[10px] font-bold uppercase">Compétences</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                                        <MapPin size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-xl">{locations.length}</p>
                                        <p className="text-white/60 text-[10px] font-bold uppercase">Villes</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* CTA Card */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
                        >
                            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Vous recrutez ?</p>
                            <p className="text-white font-bold text-lg mb-4">Publiez une offre et trouvez le talent idéal</p>
                            <Link href="/recruteur">
                                <button className="w-full py-3 bg-white text-blue-600 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-gray-100 transition-all">
                                    Publier une offre
                                </button>
                            </Link>
                        </motion.div>
                    </div>

                    {/* BARRE DE RECHERCHE */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="mt-12"
                    >
                        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
                            <div className="flex flex-col md:flex-row">
                                <div className="flex-grow flex items-center px-6 py-5">
                                    <Search className="text-blue-600 mr-4 shrink-0" size={24} />
                                    <input
                                        type="text"
                                        placeholder="Rechercher par nom, métier, compétence..."
                                        className="w-full bg-transparent outline-none text-gray-800 font-medium placeholder:text-gray-400"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center px-6 py-5 border-t md:border-t-0 md:border-l border-gray-100">
                                    <MapPin className="text-green-500 mr-4 shrink-0" size={24} />
                                    <select
                                        value={selectedLocation}
                                        onChange={(e) => setSelectedLocation(e.target.value)}
                                        className="bg-transparent outline-none text-gray-800 font-medium"
                                    >
                                        <option value="all">Toutes les villes ({candidates.length})</option>
                                        {locations.map(loc => (
                                            <option key={loc.name} value={loc.name}>{loc.name} ({loc.count})</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    onClick={() => {}} // La recherche est en temps réel
                                    className="bg-gradient-to-r from-blue-600 to-green-500 hover:opacity-90 text-white px-10 py-5 font-bold uppercase tracking-wider transition-all"
                                >
                                    Rechercher
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
                    {/* SIDEBAR FILTERS (DESKTOP) */}
                    <aside className="hidden lg:block lg:col-span-3">
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-24">
                            <div className="p-6 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Filter size={18} className="text-gray-400" />
                                        <h2 className="font-bold text-sm uppercase tracking-wider">Filtres avancés</h2>
                                    </div>
                                    {activeFilterCount > 0 && (
                                        <button
                                            onClick={resetFilters}
                                            className="text-xs text-blue-600 font-bold hover:underline"
                                        >
                                            Réinitialiser ({activeFilterCount})
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Compétences */}
                                {allSkills.length > 0 && (
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Compétences</label>
                                        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                                            {allSkills.map(skill => (
                                                <button
                                                    key={skill}
                                                    onClick={() => toggleSkill(skill)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                                        selectedSkills.includes(skill)
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>

                    {/* MOBILE FILTER TRIGGER */}
                    <div className="lg:hidden sticky top-20 z-30 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg p-4 mb-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="font-bold text-gray-900 text-lg">{filteredAndSortedCandidates.length}</span>
                                <span className="text-gray-500 text-sm ml-1">profils trouvés</span>
                            </div>
                            <button
                                onClick={() => setIsFilterOpen(true)}
                                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider shadow-md"
                            >
                                <Filter size={16} />
                                Filtres
                                {activeFilterCount > 0 && (
                                    <span className="bg-white text-blue-600 rounded-full w-5 h-5 flex items-center justify-center text-[10px]">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* PROFILES GRID */}
                    <div className="lg:col-span-9">
                        {/* Barre de tri et vue */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded-lg transition-all ${
                                        viewMode === "grid" ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-100'
                                    }`}
                                >
                                    <LayoutGrid size={20} />
                                </button>
                                <button
                                    onClick={() => setViewMode("list")}
                                    className={`p-2 rounded-lg transition-all ${
                                        viewMode === "list" ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-100'
                                    }`}
                                >
                                    <List size={20} />
                                </button>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-gray-400 text-xs font-bold">Trier par :</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="recent">Plus récents</option>
                                    <option value="experience">Plus d'expérience</option>
                                </select>
                            </div>
                        </div>

                        {/* Résultats */}
                        <AnimatePresence mode="popLayout">
                            {filteredAndSortedCandidates.length > 0 ? (
                                <div className={viewMode === "grid"
                                    ? "grid grid-cols-1 md:grid-cols-2 gap-6"
                                    : "space-y-4"
                                }>
                                    {filteredAndSortedCandidates.map((candidate, index) => (
                                        <motion.div
                                            key={candidate.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ duration: 0.3, delay: index * 0.05 }}
                                        >
                                            {viewMode === "grid" ? (
                                                <ProfileCardGrid
                                                    candidate={candidate}
                                                    isSaved={savedProfiles.includes(candidate.id)}
                                                    onSave={() => toggleSaveProfile(candidate.id)}
                                                    getExperienceFromDate={getExperienceFromDate}
                                                    getAvailability={getAvailability}
                                                />
                                            ) : (
                                                <ProfileCardList
                                                    candidate={candidate}
                                                    isSaved={savedProfiles.includes(candidate.id)}
                                                    onSave={() => toggleSaveProfile(candidate.id)}
                                                    getExperienceFromDate={getExperienceFromDate}
                                                    getAvailability={getAvailability}
                                                />
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200"
                                >
                                    <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Users size={32} className="text-gray-300" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Aucun profil trouvé</h3>
                                    <p className="text-gray-500 font-medium max-w-sm mx-auto">
                                        Aucun profil ne correspond à vos critères.
                                    </p>
                                    <button
                                        onClick={resetFilters}
                                        className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors"
                                    >
                                        Réinitialiser les filtres
                                        <ArrowUpRight size={16} />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* SECTION CALL TO ACTION */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mt-24 relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-green-500 rounded-3xl blur-2xl opacity-20"></div>
                    <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-transparent to-green-50"></div>
                        <div className="relative p-12 md:p-20 text-center">
                            <div className="inline-flex p-4 bg-gradient-to-br from-blue-600 to-green-500 rounded-3xl mb-6 shadow-md">
                                <UserCircle2 size={40} className="text-white" />
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4">
                                Prêt à rejoindre l'aventure ?
                            </h2>
                            <p className="text-gray-500 text-lg font-medium max-w-2xl mx-auto leading-relaxed mb-8">
                                Créez votre profil professionnel, mettez en avant vos compétences et connectez-vous avec les meilleurs recruteurs.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Link href="/register">
                                    <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold uppercase tracking-wider text-sm shadow-md hover:opacity-90 transition-all">
                                        Créer mon profil gratuitement
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </main>

            {/* MOBILE FILTER DRAWER */}
            <AnimatePresence>
                {isFilterOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsFilterOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
                        />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30 }}
                            className="fixed right-0 top-0 h-full w-[85%] max-w-sm bg-white z-[70] shadow-2xl overflow-y-auto"
                        >
                            <div className="sticky top-0 bg-white border-b border-gray-100 p-6">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Filtres</h2>
                                        <p className="text-gray-400 text-sm mt-1">Affinez votre recherche</p>
                                    </div>
                                    <button
                                        onClick={() => setIsFilterOpen(false)}
                                        className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6 pb-32">
                                {allSkills.length > 0 && (
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Compétences</label>
                                        <div className="flex flex-wrap gap-2">
                                            {allSkills.map(skill => (
                                                <button
                                                    key={skill}
                                                    onClick={() => toggleSkill(skill)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                                        selectedSkills.includes(skill) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-6">
                                <button
                                    onClick={() => setIsFilterOpen(false)}
                                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold uppercase tracking-wider shadow-md"
                                >
                                    Appliquer les filtres
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

// --- COMPOSANT CARD GRID (avec badge disponibilité) ---
function ProfileCardGrid({ candidate, isSaved, onSave, getExperienceFromDate, getAvailability }: {
    candidate: ApiCandidate;
    isSaved: boolean;
    onSave: () => void;
    getExperienceFromDate: (date: string) => string;
    getAvailability: (date: string) => { label: string; color: string };
}) {
    const skillsList = candidate.skills ? candidate.skills.split(',').map(s => s.trim()).slice(0, 3) : [];
    const experience = getExperienceFromDate(candidate.created_at);
    const availability = getAvailability(candidate.created_at);
    const initial = `${candidate.first_name?.[0] || ''}${candidate.last_name?.[0] || ''}`;
    const photoUrl = getStorageUrl(candidate.photo_path);

    return (
        <div className="group relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300">
            {/* Bouton sauvegarder */}
            <button
                onClick={(e) => { e.preventDefault(); onSave(); }}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition-colors"
            >
                <Heart size={14} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-400"} />
            </button>

            <div className="p-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center text-white font-bold text-xl shadow-md mb-4 overflow-hidden">
                    {photoUrl ? (
                        <img 
                            src={photoUrl} 
                            alt={candidate.first_name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                    ) : (
                        initial || "?"
                    )}
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-1">{candidate.first_name} {candidate.last_name}</h3>
                <p className="text-blue-600 font-bold text-sm mb-3">{candidate.job_target || "Métier non spécifié"}</p>

                <div className="flex items-center gap-2 text-gray-500 text-xs mb-2">
                    <MapPin size={12} className="text-green-500" />
                    <span>{candidate.location || "Localisation non spécifiée"}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-500 text-xs mb-4">
                    <Clock size={12} />
                    <span>{experience}</span>
                </div>

                {/* Badge disponibilité */}
                <div className="mb-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold ${availability.color}`}>
                        <CheckCircle2 size={10} />
                        {availability.label}
                    </span>
                </div>

                {skillsList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-6">
                        {skillsList.map((skill, i) => (
                            <span key={i} className="px-2 py-1 bg-gray-50 text-gray-500 rounded-lg text-[9px] font-bold uppercase">
                                {skill}
                            </span>
                        ))}
                        {candidate.skills && candidate.skills.split(',').length > 3 && (
                            <span className="px-2 py-1 bg-gray-50 text-gray-500 rounded-lg text-[9px] font-bold">
                                +{candidate.skills.split(',').length - 3}
                            </span>
                        )}
                    </div>
                )}

                <Link href={`/profils/${candidate.id}`}>
                    <button className="w-full py-3 bg-gray-50 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-green-500 group-hover:text-white rounded-xl text-gray-900 font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 transition-all">
                        Voir le profil
                        <ArrowUpRight size={14} />
                    </button>
                </Link>
            </div>
        </div>
    );
}

// --- COMPOSANT CARD LIST (avec badge disponibilité) ---
function ProfileCardList({ candidate, isSaved, onSave, getExperienceFromDate, getAvailability }: {
    candidate: ApiCandidate;
    isSaved: boolean;
    onSave: () => void;
    getExperienceFromDate: (date: string) => string;
    getAvailability: (date: string) => { label: string; color: string };
}) {
    const skillsList = candidate.skills ? candidate.skills.split(',').map(s => s.trim()).slice(0, 5) : [];
    const experience = getExperienceFromDate(candidate.created_at);
    const availability = getAvailability(candidate.created_at);
    const initial = `${candidate.first_name?.[0] || ''}${candidate.last_name?.[0] || ''}`;
    const photoUrl = getStorageUrl(candidate.photo_path);

    return (
        <div className="group relative bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300">
            <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-green-500 flex items-center justify-center text-white font-bold text-xl shadow-md overflow-hidden">
                        {photoUrl ? (
                            <img 
                                src={photoUrl} 
                                alt={candidate.first_name} 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                }}
                            />
                        ) : (
                            initial || "?"
                        )}
                    </div>
                </div>

                <div className="flex-grow">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{candidate.first_name} {candidate.last_name}</h3>
                            <p className="text-blue-600 font-bold text-sm">{candidate.job_target || "Métier non spécifié"}</p>
                        </div>
                        <button onClick={onSave} className="p-1 hover:bg-red-50 rounded-lg transition-colors">
                            <Heart size={16} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-400"} />
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-4 mb-3">
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                            <MapPin size={12} className="text-green-500" />
                            <span>{candidate.location || "Localisation non spécifiée"}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 text-xs">
                            <Clock size={12} />
                            <span>{experience}</span>
                        </div>
                    </div>

                    {/* Badge disponibilité */}
                    <div className="mb-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold ${availability.color}`}>
                            <CheckCircle2 size={10} />
                            {availability.label}
                        </span>
                    </div>

                    {skillsList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {skillsList.map((skill, i) => (
                                <span key={i} className="px-2 py-1 bg-gray-50 text-gray-600 rounded-lg text-[10px] font-medium">
                                    {skill}
                                </span>
                            ))}
                            {candidate.skills && candidate.skills.split(',').length > 5 && (
                                <span className="px-2 py-1 bg-gray-50 text-gray-600 rounded-lg text-[10px] font-medium">
                                    +{candidate.skills.split(',').length - 5}
                                </span>
                            )}
                        </div>
                    )}

                    <Link href={`/profils/${candidate.id}`}>
                        <button className="px-6 py-2 bg-gray-50 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-green-500 group-hover:text-white rounded-xl text-gray-900 font-bold uppercase tracking-wider text-[10px] flex items-center gap-2 transition-all">
                            Voir le profil
                            <ArrowUpRight size={12} />
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}