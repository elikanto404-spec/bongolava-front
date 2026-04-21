"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Search, MapPin, Filter, X,
    Briefcase, LayoutGrid,
    SlidersHorizontal, Sparkles,
    TrendingUp, Clock, Star, Building2,
    Globe2, Zap, Shield, Award, Eye,
    ArrowRight, Heart, Bookmark,
    Calendar, Users, CreditCard, ChevronDown,
    Loader2, AlertCircle, List
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { jobsAPI } from '@/lib/api';
import { formatSalary, formatDate, truncateText } from '@/utils/format';
import { getStorageUrl } from '@/lib/config';

// Types API synchronisés avec le backend
interface JobOffer {
    id: number;
    title: string;
    description: string;
    location: string;
    contract_type: 'CDI' | 'CDD' | 'stage' | 'freelance';
    salary: string | null;
    salary_min: string | null;
    salary_max: string | null;
    experience_level: string | null;
    education_level: string | null;
    sector: string | null;
    profession: string | null;
    is_remote: boolean;
    is_urgent: boolean;
    tags: string | null;
    benefits: string | null;
    status: string;
    created_at: string;
    deadline: string | null;
    recruiter?: {
        id: number;
        name: string;
        email: string;
        recruiterProfile?: {
            organization: string;
            logo_path: string | null;
        };
    };
}

// Constantes
const CONTRACT_TYPES = [
    { id: "all", name: "Tous" },
    { id: "CDI", name: "CDI" },
    { id: "CDD", name: "CDD" },
    { id: "stage", name: "Stage" },
    { id: "freelance", name: "Freelance" }
];

const EXPERIENCE_LEVELS = [
    { id: "all", name: "Tous niveaux" },
    { id: "débutant", name: "Débutant (0-1 an)" },
    { id: "junior", name: "Junior (1-3 ans)" },
    { id: "confirmé", name: "Confirmé (3-5 ans)" },
    { id: "senior", name: "Senior (5-8 ans)" },
    { id: "expert", name: "Expert (8+ ans)" }
];

const SECTORS = [
    "Agriculture / Agroalimentaire",
    "BTP / Construction",
    "Services / Conseil",
    "Technologie / Informatique",
    "ONG / Humanitaire",
    "Commerce / Distribution",
    "Industrie / Manufacturing",
    "Transport / Logistique",
    "Finance / Banque",
    "Éducation / Formation"
];

const SALARY_RANGES = [
    { id: "all", name: "Tous salaires" },
    { id: "0-300k", name: "0 - 300k Ar" },
    { id: "300k-600k", name: "300k - 600k Ar" },
    { id: "600k-1M", name: "600k - 1M Ar" },
    { id: "1M-2M", name: "1M - 2M Ar" },
    { id: "2M+", name: "2M+ Ar" }
];

// 🔧 Fonction pour enlever les accents
const removeAccents = (str: string): string => {
    if (!str) return '';
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

export default function JobsPage() {
    const [jobs, setJobs] = useState<JobOffer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterContract, setFilterContract] = useState("all");
    const [filterLocation, setFilterLocation] = useState("all");
    const [filterSector, setFilterSector] = useState("all");
    const [filterExperience, setFilterExperience] = useState("all");
    const [filterSalary, setFilterSalary] = useState("all");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [viewMode, setViewMode] = useState<"grid" | "list">("list"); // Par défaut liste
    const [sortBy, setSortBy] = useState<"recent" | "salary" | "urgent">("recent");
    const [savedJobs, setSavedJobs] = useState<number[]>([]);

    // Récupération des offres
    const fetchJobs = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await jobsAPI.getAll();
            const activeJobs = (response.data || []).filter((job: JobOffer) => job.status === 'active');
            setJobs(activeJobs);
        } catch (error) {
            console.error("Erreur lors du chargement des offres:", error);
            setError("Impossible de charger les offres d'emploi. Vérifiez votre connexion.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    // Sauvegarde locale
    useEffect(() => {
        const saved = localStorage.getItem('saved_jobs');
        if (saved) {
            try {
                setSavedJobs(JSON.parse(saved));
            } catch (e) { }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('saved_jobs', JSON.stringify(savedJobs));
    }, [savedJobs]);

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (filterContract !== "all") count++;
        if (filterLocation !== "all") count++;
        if (filterSector !== "all") count++;
        if (filterExperience !== "all") count++;
        if (filterSalary !== "all") count++;
        if (searchTerm) count++;
        return count;
    }, [filterContract, filterLocation, filterSector, filterExperience, filterSalary, searchTerm]);

    // Localisations uniques
    const locations = useMemo(() => {
        const locs = new Map<string, number>();
        jobs.forEach(job => {
            if (job.location) locs.set(job.location, (locs.get(job.location) || 0) + 1);
        });
        return Array.from(locs.entries())
            .map(([name, count]) => ({ name, jobs: count }))
            .sort((a, b) => b.jobs - a.jobs);
    }, [jobs]);

    // Secteurs uniques
    const availableSectors = useMemo(() => {
        const sectors = new Map<string, number>();
        jobs.forEach(job => {
            if (job.sector) sectors.set(job.sector, (sectors.get(job.sector) || 0) + 1);
        });
        return Array.from(sectors.entries())
            .map(([name, count]) => ({ name, jobs: count }))
            .sort((a, b) => b.jobs - a.jobs);
    }, [jobs]);

    const getSalaryValue = (job: JobOffer): number => {
        if (job.salary_min) return parseInt(job.salary_min) || 0;
        if (job.salary_max) return parseInt(job.salary_max) || 0;
        if (job.salary) {
            const match = job.salary.match(/(\d+(?:[\s]?\d*)?)/);
            if (match) return parseInt(match[1].replace(/\s/g, '')) || 0;
        }
        return 0;
    };

    // Filtrage
    const filteredAndSortedJobs = useMemo(() => {
        let filtered = jobs.filter(job => {
            let matchesSearch = true;
            if (searchTerm) {
                const searchNormalized = removeAccents(searchTerm.toLowerCase());
                const titleNormalized = removeAccents(job.title?.toLowerCase() || '');
                const descNormalized = removeAccents(job.description?.toLowerCase() || '');
                const companyNormalized = removeAccents(job.recruiter?.recruiterProfile?.organization?.toLowerCase() || '');
                const tagsNormalized = removeAccents(job.tags?.toLowerCase() || '');
                matchesSearch = titleNormalized.includes(searchNormalized) ||
                    descNormalized.includes(searchNormalized) ||
                    companyNormalized.includes(searchNormalized) ||
                    tagsNormalized.includes(searchNormalized);
            }
            const matchesContract = filterContract === "all" || job.contract_type === filterContract;
            const matchesLocation = filterLocation === "all" || job.location === filterLocation;
            const matchesSector = filterSector === "all" || job.sector === filterSector;
            const matchesExperience = filterExperience === "all" || job.experience_level === filterExperience;
            let matchesSalary = true;
            const salaryValue = getSalaryValue(job);
            if (filterSalary !== "all") {
                switch (filterSalary) {
                    case "0-300k": matchesSalary = salaryValue < 300000; break;
                    case "300k-600k": matchesSalary = salaryValue >= 300000 && salaryValue < 600000; break;
                    case "600k-1M": matchesSalary = salaryValue >= 600000 && salaryValue < 1000000; break;
                    case "1M-2M": matchesSalary = salaryValue >= 1000000 && salaryValue < 2000000; break;
                    case "2M+": matchesSalary = salaryValue >= 2000000; break;
                }
            }
            return matchesSearch && matchesContract && matchesLocation && matchesSector && matchesExperience && matchesSalary;
        });

        switch (sortBy) {
            case "salary": filtered.sort((a, b) => getSalaryValue(b) - getSalaryValue(a)); break;
            case "urgent": filtered.sort((a, b) => (b.is_urgent ? 1 : 0) - (a.is_urgent ? 1 : 0)); break;
            default: filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()); break;
        }
        return filtered;
    }, [jobs, searchTerm, filterContract, filterLocation, filterSector, filterExperience, filterSalary, sortBy]);

    const resetFilters = () => {
        setSearchTerm("");
        setFilterContract("all");
        setFilterLocation("all");
        setFilterSector("all");
        setFilterExperience("all");
        setFilterSalary("all");
        setSortBy("recent");
    };

    const toggleSaveJob = (jobId: number) => {
        setSavedJobs(prev => prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]);
    };

    const getCompanyName = (job: JobOffer): string => {
        return job.recruiter?.recruiterProfile?.organization || job.recruiter?.name || "Entreprise";
    };

    const handleSearch = () => {
        // Le filtrage est déjà en temps réel, pas besoin de fetch
        console.log(`Recherche: ${searchTerm}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des offres...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50">
            {/* HEADER SECTION simplifié */}
            <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 pt-20 pb-16 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto space-y-4">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5">
                            <Sparkles size={14} className="text-yellow-300" />
                            <span className="text-white text-xs font-bold uppercase tracking-wider">
                                {filteredAndSortedJobs.length} offres disponibles
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                            Trouvez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">prochain défi</span>
                        </h1>
                    </div>

                    {/* Barre de recherche compacte */}
                    <div className="mt-8 max-w-3xl mx-auto">
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            <div className="flex flex-col sm:flex-row">
                                <div className="flex-grow flex items-center px-4 py-3">
                                    <Search className="text-blue-600 mr-3 shrink-0" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Titre, mots-clés ou entreprise..."
                                        className="w-full bg-transparent outline-none text-gray-800 text-sm"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <button
                                    onClick={handleSearch}
                                    className="bg-gradient-to-r from-blue-600 to-green-500 text-white px-6 py-3 font-bold text-sm uppercase tracking-wider hover:opacity-90 transition"
                                >
                                    Rechercher
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* MAIN CONTENT */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8">
                    {/* SIDEBAR FILTERS (desktop) */}
                    <aside className="hidden lg:block lg:col-span-3">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 sticky top-24">
                            <div className="p-5 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <SlidersHorizontal size={16} className="text-gray-400" />
                                        <h2 className="font-bold text-sm">Filtres</h2>
                                    </div>
                                    {activeFilterCount > 0 && (
                                        <button onClick={resetFilters} className="text-xs text-blue-600 font-medium hover:underline">
                                            Réinitialiser ({activeFilterCount})
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="p-5 space-y-5">
                                {/* Type de contrat */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Type de contrat</label>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {CONTRACT_TYPES.map(type => (
                                            <button
                                                key={type.id}
                                                onClick={() => setFilterContract(type.id)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filterContract === type.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                            >
                                                {type.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Secteur */}
                                {availableSectors.length > 0 && (
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Secteur</label>
                                        <div className="space-y-1 mt-2 max-h-40 overflow-y-auto">
                                            <button onClick={() => setFilterSector("all")} className={`block w-full text-left px-2 py-1.5 rounded-lg text-sm ${filterSector === "all" ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}>Tous</button>
                                            {availableSectors.map(sector => (
                                                <button key={sector.name} onClick={() => setFilterSector(sector.name)} className={`flex justify-between w-full px-2 py-1.5 rounded-lg text-sm ${filterSector === sector.name ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}>
                                                    <span className="truncate">{sector.name}</span>
                                                    <span className="text-xs text-gray-400">{sector.jobs}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {/* Expérience */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Expérience</label>
                                    <div className="space-y-1 mt-2">
                                        {EXPERIENCE_LEVELS.map(level => (
                                            <button key={level.id} onClick={() => setFilterExperience(level.id)} className={`block w-full text-left px-2 py-1.5 rounded-lg text-sm ${filterExperience === level.id ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}>{level.name}</button>
                                        ))}
                                    </div>
                                </div>
                                {/* Salaire */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Salaire</label>
                                    <div className="space-y-1 mt-2">
                                        {SALARY_RANGES.map(range => (
                                            <button key={range.id} onClick={() => setFilterSalary(range.id)} className={`block w-full text-left px-2 py-1.5 rounded-lg text-sm ${filterSalary === range.id ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}>{range.name}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* MOBILE FILTER TRIGGER */}
                    <div className="lg:hidden sticky top-20 z-30 bg-white/80 backdrop-blur-lg rounded-xl shadow-sm p-3 mb-4">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-900">{filteredAndSortedJobs.length} offres</span>
                            <button onClick={() => setIsSidebarOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold">
                                <Filter size={14} /> Filtres {activeFilterCount > 0 && `(${activeFilterCount})`}
                            </button>
                        </div>
                    </div>

                    {/* RESULTS */}
                    <div className="lg:col-span-9">
                        {/* Barre de tri et vue */}
                        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                            <div className="flex gap-2">
                                <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg transition ${viewMode === "grid" ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-100'}`}>
                                    <LayoutGrid size={18} />
                                </button>
                                <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg transition ${viewMode === "list" ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-100'}`}>
                                    <List size={18} />
                                </button>
                            </div>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="recent">Plus récents</option>
                                <option value="salary">Meilleurs salaires</option>
                                <option value="urgent">Urgence</option>
                            </select>
                        </div>

                        {error ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                                <AlertCircle size={32} className="text-red-500 mx-auto mb-3" />
                                <p className="text-gray-500">{error}</p>
                                <button onClick={fetchJobs} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Réessayer</button>
                            </div>
                        ) : filteredAndSortedJobs.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-200">
                                <Search size={32} className="text-gray-300 mx-auto mb-3" />
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Aucune offre</h3>
                                <p className="text-gray-500 text-sm">Modifiez vos critères de recherche.</p>
                                <button onClick={resetFilters} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Réinitialiser</button>
                            </div>
                        ) : (
                            <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "space-y-3"}>
                                <AnimatePresence mode="popLayout">
                                    {filteredAndSortedJobs.map((job, idx) => (
                                        <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}>
                                            {viewMode === "list" ? (
                                                <JobCardList job={job} isSaved={savedJobs.includes(job.id)} onSave={() => toggleSaveJob(job.id)} getCompanyName={getCompanyName} formatSalary={formatSalary} />
                                            ) : (
                                                <JobCardGrid job={job} isSaved={savedJobs.includes(job.id)} onSave={() => toggleSaveJob(job.id)} getCompanyName={getCompanyName} formatSalary={formatSalary} />
                                            )}
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MOBILE DRAWER */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] lg:hidden" />
                        <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30 }} className="fixed right-0 top-0 h-full w-[85%] max-w-sm bg-white z-[70] shadow-xl overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex justify-between items-center">
                                <h2 className="font-bold text-lg">Filtres</h2>
                                <button onClick={() => setIsSidebarOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={18} /></button>
                            </div>
                            <div className="p-5 space-y-5 pb-24">
                                {/* Reprendre les mêmes filtres que desktop */}
                                <div>
                                    <label className="text-xs font-bold text-gray-400">Type de contrat</label>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {CONTRACT_TYPES.map(type => (
                                            <button key={type.id} onClick={() => setFilterContract(type.id)} className={`px-3 py-1.5 rounded-lg text-xs ${filterContract === type.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{type.name}</button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400">Secteur</label>
                                    <div className="space-y-1 mt-2">
                                        {availableSectors.slice(0, 8).map(sector => (
                                            <button key={sector.name} onClick={() => setFilterSector(sector.name)} className={`block w-full text-left px-2 py-2 rounded-lg text-sm ${filterSector === sector.name ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}>{sector.name} ({sector.jobs})</button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400">Salaire</label>
                                    <div className="space-y-1 mt-2">
                                        {SALARY_RANGES.map(range => (
                                            <button key={range.id} onClick={() => setFilterSalary(range.id)} className={`block w-full text-left px-2 py-2 rounded-lg text-sm ${filterSalary === range.id ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}>{range.name}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
                                <button onClick={() => setIsSidebarOpen(false)} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold text-sm">Appliquer</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

// Composant Carte format Liste (recommandé)
function JobCardList({ job, isSaved, onSave, getCompanyName, formatSalary }: any) {
    const getContractColor = (type: string) => {
        switch (type) {
            case 'CDI': return 'bg-green-100 text-green-700';
            case 'CDD': return 'bg-blue-100 text-blue-700';
            case 'stage': return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };
    // Utilisation de getStorageUrl pour corriger l'URL
    const logoUrl = getStorageUrl(job.recruiter?.recruiterProfile?.logo_path);

    return (
        <div className="bg-white rounded-xl border border-gray-100 hover:shadow-md transition-shadow p-4">
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Logo */}
                <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                        {logoUrl ? (
                            <img src={logoUrl} alt={getCompanyName(job)} className="w-full h-full object-cover" />
                        ) : (
                            <Building2 size={24} className="text-gray-400" />
                        )}
                    </div>
                </div>
                {/* Infos principales */}
                <div className="flex-grow">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <Link href={`/jobs/${job.id}`}>
                                <h3 className="text-lg font-bold text-gray-900 hover:text-blue-600 transition line-clamp-1">{job.title}</h3>
                            </Link>
                            <p className="text-gray-500 text-sm">{getCompanyName(job)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getContractColor(job.contract_type)}`}>{job.contract_type}</span>
                            {job.is_urgent && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700">Urgent</span>}
                            {job.is_remote && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-700">Remote</span>}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-gray-500 text-xs">
                        <span className="flex items-center gap-1"><MapPin size={12} className="text-green-500" /> {job.location}</span>
                        <span className="flex items-center gap-1"><Briefcase size={12} /> {job.experience_level || "Non spécifié"}</span>
                        <span className="font-bold text-green-600">{formatSalary(job)}</span>
                    </div>
                </div>
                {/* Boutons action */}
                <div className="flex items-center gap-2">
                    <button onClick={onSave} className="p-2 rounded-full hover:bg-gray-100 transition">
                        <Heart size={18} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-400"} />
                    </button>
                    <Link href={`/jobs/${job.id}`}>
                        <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-lg text-xs font-bold hover:opacity-90 transition">
                            Voir l'offre
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

// Composant Carte format Grille (optionnel)
function JobCardGrid({ job, isSaved, onSave, getCompanyName, formatSalary }: any) {
    const getContractColor = (type: string) => {
        switch (type) {
            case 'CDI': return 'bg-green-100 text-green-700';
            case 'CDD': return 'bg-blue-100 text-blue-700';
            case 'stage': return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all hover:-translate-y-0.5">
            <div className="flex justify-between items-start mb-3">
                <div className="flex gap-1.5 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getContractColor(job.contract_type)}`}>{job.contract_type}</span>
                    {job.is_urgent && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700">Urgent</span>}
                </div>
                <button onClick={onSave} className="p-1.5 rounded-full hover:bg-gray-100">
                    <Heart size={16} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-400"} />
                </button>
            </div>
            <Link href={`/jobs/${job.id}`}>
                <h3 className="text-base font-bold text-gray-900 hover:text-blue-600 line-clamp-1">{job.title}</h3>
            </Link>
            <p className="text-gray-500 text-xs mt-1">{getCompanyName(job)}</p>
            <div className="flex items-center gap-1.5 text-gray-400 text-xs mt-2">
                <MapPin size={12} className="text-green-500" /> {job.location}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="font-bold text-green-600 text-sm">{formatSalary(job)}</span>
                <Link href={`/jobs/${job.id}`}>
                    <button className="text-xs font-bold text-blue-600 hover:underline">Détails →</button>
                </Link>
            </div>
        </div>
    );
}