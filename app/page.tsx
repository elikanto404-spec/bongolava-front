"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Search, MapPin, Sparkles, Building2,
  ArrowUpRight, Zap, Users2, TrendingUp,
  Calendar, Briefcase, ArrowRight, Star, CheckCircle2,
  Cpu, Leaf, DollarSign, Sun, BarChart3, BookOpen,
  X, Send, Heart, Globe, Award, Clock, Shield,
  ChevronRight, Menu, Filter, Sliders, Eye, ThumbsUp,
  FilterX, RefreshCw, Grid3x3, List, GraduationCap,
  BriefcaseBusiness, HandshakeIcon, Rocket, Target,
  Paintbrush,
  Truck
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { jobsAPI, candidatesAPI, eventsAPI } from "@/lib/api";
import { JobOffer, CandidateProfile, Event } from "@/types";
import { formatDate, formatSalary, truncateText } from "@/utils/format";
import { getStorageUrl } from '@/lib/config';

// Cache simple
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000;

const removeAccents = (str: string): string => {
  if (!str) return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

const categories = [
  { 
    name: "Agriculture & Élevage", 
    icon: Leaf, 
    key: "agriculture", 
    color: "from-green-500 to-emerald-600", 
    bgColor: "bg-green-50" 
  },
  { 
    name: "Tourisme & Hôtellerie", 
    icon: Globe, // Assurez-vous que Globe est importé depuis lucide-react
    key: "tourisme", 
    color: "from-cyan-500 to-blue-500", 
    bgColor: "bg-cyan-50" 
  },
  { 
    name: "Industrie & BTP", 
    icon: Building2, // ou Factory, Hammer
    key: "industrie", 
    color: "from-orange-500 to-amber-600", 
    bgColor: "bg-orange-50" 
  },
  { 
    name: "Éducation & Santé", 
    icon: GraduationCap, 
    key: "education", 
    color: "from-red-500 to-pink-500", 
    bgColor: "bg-red-50" 
  },
  { 
    name: "Informatique & Commerce", 
    icon: Cpu, // ou Briefcase
    key: "informatique", 
    color: "from-blue-500 to-indigo-600", 
    bgColor: "bg-blue-50" 
  },
  { 
    name: "Environnement & Énergie", 
    icon: Sun, 
    key: "environnement", 
    color: "from-yellow-500 to-amber-600", 
    bgColor: "bg-yellow-50" 
  },
  { 
    name: "Artisanat & Création", 
    icon: Paintbrush, // Assurez-vous d'importer Paintbrush
    key: "artisanat", 
    color: "from-purple-500 to-pink-500", 
    bgColor: "bg-purple-50" 
  },
  { 
    name: "Transports & Logistique", 
    icon: Truck, // Assurez-vous d'importer Truck
    key: "transport", 
    color: "from-slate-500 to-gray-600", 
    bgColor: "bg-slate-50" 
  },
  { 
    name: "Services & Administration", 
    icon: Briefcase, 
    key: "services", 
    color: "from-teal-500 to-cyan-500", 
    bgColor: "bg-teal-50" 
  },
];

const heroImages = [
  "/DSC_0577.png",
  "/DSC_0614.png",
  "/DSC_0633.png",
];

// Composant d'image pour la Hero avec fallback
function HeroImage({ src }: { src: string }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-blue-800 via-indigo-900 to-green-800" />
    );
  }

  return (
    <Image
      src={src}
      alt="Bongolava background"
      fill
      priority
      sizes="100vw"
      style={{ objectFit: 'cover' }}
      onError={() => setHasError(true)}
    />
  );
}

export default function Home() {
  const [jobs, setJobs] = useState<JobOffer[]>([]);
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTalents, setLoadingTalents] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationTerm, setLocationTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [animateCards, setAnimateCards] = useState(false);
  const [currentHeroImage, setCurrentHeroImage] = useState(0);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(false);
  
  const talentsSectionRef = useRef<HTMLElement>(null);
  const [talentsLoaded, setTalentsLoaded] = useState(false);

  // Rotation images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroImage((prev) => (prev + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Favoris
  useEffect(() => {
    const saved = localStorage.getItem('saved_jobs');
    if (saved) {
      try {
        setSavedJobs(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('saved_jobs', JSON.stringify(savedJobs));
  }, [savedJobs]);

  useEffect(() => {
    setTimeout(() => setAnimateCards(true), 100);
  }, []);

  const toggleSaveJob = (jobId: number) => {
    setSavedJobs(prev =>
      prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
    );
    const btn = document.getElementById(`save-btn-${jobId}`);
    if (btn) {
      btn.classList.add('scale-125');
      setTimeout(() => btn.classList.remove('scale-125'), 200);
    }
  };

  // Chargement des données essentielles (jobs et événements)
  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    setIsLoadingFeatured(true);
    const cacheKey = "homepage_data";
    const cached = cache.get(cacheKey);

    if (!isRefreshing && cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setJobs(cached.jobs);
      setEvents(cached.events);
      setLoading(false);
      setIsRefreshing(false);
      setIsLoadingFeatured(false);
      return;
    }

    try {
      const [jobsRes, eventsRes] = await Promise.allSettled([
        jobsAPI.getAll(),
        eventsAPI.getAll(),
      ]);

      const jobsData = jobsRes.status === 'fulfilled' && jobsRes.value.data ? jobsRes.value.data : [];
      const eventsData = eventsRes.status === 'fulfilled' && eventsRes.value.data ? eventsRes.value.data : [];

      cache.set(cacheKey, {
        jobs: jobsData,
        events: eventsData,
        timestamp: Date.now()
      });

      setJobs(jobsData);
      setEvents(eventsData);
      setError(null);
    } catch (error) {
      console.error("Erreur API:", error);
      setError("Impossible de charger les données.");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
      setIsLoadingFeatured(false);
    }
  }, []);

  // Chargement des talents uniquement quand la section devient visible
  const loadTalents = useCallback(async () => {
    if (talentsLoaded || loadingTalents) return;
    setLoadingTalents(true);
    try {
      const cacheKey = "talents_data";
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setCandidates(cached.data);
        setTalentsLoaded(true);
        setLoadingTalents(false);
        return;
      }
      const response = await candidatesAPI.getAll();
      const data = response.data || [];
      cache.set(cacheKey, { data, timestamp: Date.now() });
      setCandidates(data);
      setTalentsLoaded(true);
    } catch (err) {
      console.error("Erreur chargement talents:", err);
    } finally {
      setLoadingTalents(false);
    }
  }, [talentsLoaded, loadingTalents]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Intersection Observer pour la section talents
  useEffect(() => {
    if (!talentsSectionRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadTalents();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(talentsSectionRef.current);
    return () => observer.disconnect();
  }, [loadTalents]);

  const handleSearch = () => {
    fetchData();
    const jobsSection = document.getElementById('jobs-section');
    if (jobsSection) {
      jobsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setLocationTerm("");
    setActiveFilter("all");
    fetchData();
  };

  const filteredJobs = jobs.filter(job => {
    if (job.status !== 'active') return false;
    if (activeFilter !== "all" && job.contract_type !== activeFilter) return false;

    if (searchTerm) {
      const searchNormalized = removeAccents(searchTerm.toLowerCase());
      const titleNormalized = removeAccents(job.title.toLowerCase());
      const tagsNormalized = job.tags ? removeAccents(job.tags.toLowerCase()) : '';
      const companyNormalized = job.recruiter?.recruiterProfile?.organization ?
        removeAccents(job.recruiter.recruiterProfile.organization.toLowerCase()) : '';
      const matchesSearch = titleNormalized.includes(searchNormalized) ||
        tagsNormalized.includes(searchNormalized) ||
        companyNormalized.includes(searchNormalized);
      if (!matchesSearch) return false;
    }

    if (locationTerm && !removeAccents(job.location.toLowerCase()).includes(removeAccents(locationTerm.toLowerCase()))) return false;

    return true;
  });

  const featuredJobs = filteredJobs.slice(0, 6);
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).slice(0, 3);

  const getCategoryCount = (categoryKey: string): number => {
    return jobs.filter(job =>
      job.status === 'active' && (
        job.sector?.toLowerCase().includes(categoryKey.toLowerCase()) ||
        job.tags?.toLowerCase().includes(categoryKey.toLowerCase())
      )
    ).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
          </div>
          <p className="text-gray-500 font-medium">Chargement de l'expérience Bongolava...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur de connexion</h2>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={() => { setLoading(true); fetchData(); }}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition shadow-lg"
          >
            <RefreshCw size={16} className="inline mr-2" /> Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 overflow-x-hidden">

      {/* Modal IA */}
      <AnimatePresence>
        {showAIAssistant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-4"
            onClick={() => setShowAIAssistant(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="relative max-w-md w-full rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-green-600 animate-gradient-x" />
              <div className="relative bg-white/10 backdrop-blur-xl rounded-2xl border border-white/30 p-6">
                <div className="flex justify-between items-center mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg animate-float">
                      <Rocket size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">Assistant IA</h3>
                      <p className="text-xs text-white/70">Posez votre question</p>
                    </div>
                  </div>
                  <button onClick={() => setShowAIAssistant(false)} className="p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-200">
                    <X size={18} className="text-white" />
                  </button>
                </div>
                <p className="text-white/90 text-sm mb-5 leading-relaxed">Je suis là pour vous aider à trouver l'opportunité parfaite dans la région Bongolava.</p>
                <div className="flex gap-2 mb-4">
                  <input type="text" placeholder="Ex: Quels sont les meilleurs jobs en agriculture ?" className="flex-1 px-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 text-sm" />
                  <button className="px-5 py-3 bg-white text-blue-600 rounded-xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-1 group">
                    <Send size={18} className="group-hover:translate-x-0.5 transition" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-[11px] text-white/80 border border-white/20 hover:bg-white/20 transition cursor-pointer">💼 Offres d'emploi</span>
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-[11px] text-white/80 border border-white/20 hover:bg-white/20 transition cursor-pointer">🎓 Formations</span>
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-[11px] text-white/80 border border-white/20 hover:bg-white/20 transition cursor-pointer">📍 Bongolava</span>
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-[11px] text-white/80 border border-white/20 hover:bg-white/20 transition cursor-pointer">💰 Salaire</span>
                </div>
                <p className="text-white/50 text-[10px] text-center mt-5">✨ Essayez : "Je cherche un emploi dans l'agriculture"</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section - CORRIGÉE */}
      <section className="relative min-h-[600px] md:min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Conteneur de l'image et du carrousel */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0"
            >
              <HeroImage src={heroImages[currentHeroImage]} />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-900/60 via-blue-800/50 to-green-900/60 z-10" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Ronds décoratifs (derrière le contenu) */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-float z-0" />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-green-400/20 rounded-full blur-3xl animate-float animation-delay-2000 z-0" />

        {/* Contenu textuel (au-dessus de tout) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 text-center py-12">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-tight drop-shadow-2xl">
            Trouver un emploi local <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">devient simple</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-base md:text-lg text-white/90 max-w-2xl mx-auto mt-4 drop-shadow">
            BongolavaJobs connecte les talents locaux aux ambitions de demain.{" "}
            {jobs.filter(j => j.status === 'active').length} offres disponibles maintenant.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="max-w-3xl mx-auto mt-8">
            <div className="bg-white/20 backdrop-blur-md rounded-xl shadow-xl p-1.5 border border-white/30">
              <div className="flex flex-col sm:flex-row gap-1.5">
                <div className="flex-1 flex items-center px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg">
                  <Search size={16} className="text-blue-600 mr-2" />
                  <input type="text" placeholder="Ex: maçon, électricien..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-transparent outline-none w-full text-gray-800 placeholder:text-gray-500 text-sm" />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg">
                  <MapPin size={16} className="text-green-500 mr-2" />
                  <input type="text" placeholder="Localisation" value={locationTerm} onChange={(e) => setLocationTerm(e.target.value)} className="bg-transparent outline-none w-full text-gray-800 placeholder:text-gray-500 text-sm" />
                </div>
                <button onClick={handleSearch} className="bg-gradient-to-r from-blue-600 to-green-500 text-white px-5 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-all hover:shadow-md flex items-center justify-center gap-1">
                  <Search size={14} /> Rechercher
                </button>
              </div>
            </div>
            {(searchTerm || locationTerm || activeFilter !== "all") && (
              <div className="flex flex-wrap gap-1.5 mt-3 justify-center">
                {searchTerm && <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-medium">🔍 {searchTerm}<button onClick={() => setSearchTerm("")} className="ml-0.5 hover:text-blue-900">✕</button></span>}
                {locationTerm && <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-medium">📍 {locationTerm}<button onClick={() => setLocationTerm("")} className="ml-0.5 hover:text-green-900">✕</button></span>}
                {activeFilter !== "all" && <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-[10px] font-medium">💼 {activeFilter}<button onClick={() => setActiveFilter("all")} className="ml-0.5 hover:text-purple-900">✕</button></span>}
                <button onClick={resetFilters} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-medium hover:bg-gray-200"><RefreshCw size={10} /> Réinitialiser</button>
              </div>
            )}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex flex-wrap justify-center gap-2 mt-6">
            {["Maçon", "Informaticien", "Électricien", "Commercial", "Comptable"].map((jobTitle, idx) => (
              <button key={idx} onClick={() => setSearchTerm(jobTitle.toLowerCase())} className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-white/40 rounded-full text-xs text-gray-700 hover:bg-gradient-to-r hover:from-blue-600 hover:to-green-500 hover:text-white hover:border-transparent transition-all shadow-sm">
                {jobTitle}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
<section className="py-16 px-4 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden -mt-6">
  <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
  <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-200/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
  <div className="max-w-7xl mx-auto relative z-10">
    <motion.div 
      initial={{ opacity: 0, y: 30 }} 
      whileInView={{ opacity: 1, y: 0 }} 
      viewport={{ once: true, margin: "-100px" }} 
      className="text-center mb-14"
    >
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-green-500/10 rounded-full mb-5 backdrop-blur-sm border border-blue-200/30">
        <Target size={14} className="text-blue-600" />
        <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Explorer par secteur</span>
      </div>
      <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
        Secteurs qui <span className="bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">recrutent</span>
      </h2>
      <p className="text-gray-500 max-w-2xl mx-auto text-lg">
        Trouvez votre futur métier dans les domaines les plus dynamiques de Madagascar
      </p>
    </motion.div>

    {/* Grille adaptée pour 9 éléments : 1 colonne mobile, 2 sur tablette, 3 sur desktop */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {categories.map((cat, i) => {
        const jobCount = getCategoryCount(cat.key);
        return (
          <motion.div 
            key={cat.name} 
            initial={{ opacity: 0, y: 40 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            transition={{ delay: i * 0.05, type: "spring", stiffness: 100 }} 
            whileHover={{ y: -8, scale: 1.02 }} 
            onClick={() => setSearchTerm(cat.name.toLowerCase())} 
            className="group relative cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center border border-gray-100 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              
              {/* Icône */}
              <div className="relative inline-block mb-5">
                <div className={`absolute inset-0 bg-gradient-to-r ${cat.color} rounded-full blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-300`} style={{ transform: 'scale(1.2)' }} />
                <div className={`w-16 h-16 mx-auto bg-gradient-to-r ${cat.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-300 relative z-10`}>
                  <cat.icon size={28} className="text-white" />
                </div>
              </div>
              
              {/* Nom du secteur */}
              <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                {cat.name}
              </h3>
              
              {/* Compteur d'offres */}
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-full text-sm">
                <Briefcase size={12} className="text-gray-500" />
                {jobCount > 0 ? (
                  <>
                    <span className="font-semibold text-gray-700">{jobCount}</span>
                    <span className="text-gray-500 text-xs">offre{jobCount !== 1 ? 's' : ''}</span>
                  </>
                ) : (
                  <span className="text-gray-500 text-xs">Bientôt disponible</span>
                )}
              </div>
              
              {/* Flèche au hover */}
              <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <ArrowRight size={16} className="mx-auto text-blue-500" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>

    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      whileInView={{ opacity: 1, y: 0 }} 
      viewport={{ once: true }} 
      transition={{ delay: 0.3 }} 
      className="text-center mt-10"
    >
      <p className="text-sm text-gray-400 inline-flex items-center gap-1 flex-wrap justify-center whitespace-nowrap md:whitespace-normal">
        <span className="font-bold text-blue-600">+{jobs.filter(j => j.status === 'active').length}</span>
        <span>offres disponibles</span>
        <span className="hidden sm:inline">•</span>
        <span className="sm:hidden block w-full"></span>
        <span>Mise à jour quotidienne</span>
      </p>
    </motion.div>
  </div>
</section>

      {/* Featured Jobs Section */}
      <section id="jobs-section" className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-500/5 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-green-500/10 rounded-full mb-2 backdrop-blur-sm border border-blue-200/30">
                <BriefcaseBusiness size={12} className="text-blue-600" />
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Dernières opportunités</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Offres à la <span className="bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">une</span></h2>
              <p className="text-gray-500 text-sm mt-1">Les meilleures offres, sélectionnées pour vous</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex flex-wrap items-center gap-3">
              <div className="flex bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 p-0.5 shadow-sm">
                <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg transition-all duration-200 ${viewMode === "grid" ? "bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md" : "text-gray-400 hover:text-gray-600"}`}><Grid3x3 size={16} /></button>
                <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg transition-all duration-200 ${viewMode === "list" ? "bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md" : "text-gray-400 hover:text-gray-600"}`}><List size={16} /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {["all", "CDI", "CDD", "stage", "freelance"].map(filter => (
                  <button key={filter} onClick={() => setActiveFilter(filter)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${activeFilter === filter ? "bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md" : "bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-gray-100 border border-gray-200"}`}>
                    {filter === "all" ? "Tous" : filter}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
          {isLoadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white/50 rounded-xl p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className="text-center py-12 bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-200">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><Search size={28} className="text-gray-300" /></div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Aucune offre trouvée</h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto">{jobs.length > 0 ? `${jobs.length} offre(s) disponible(s) mais aucune ne correspond à vos critères.` : "Aucune offre disponible pour le moment. Revenez plus tard !"}</p>
              {(searchTerm || locationTerm || activeFilter !== "all") && <button onClick={resetFilters} className="mt-4 px-5 py-2 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-lg font-bold text-xs inline-flex items-center gap-1 shadow-md"><RefreshCw size={12} /> Réinitialiser</button>}
            </div>
          ) : (
            <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "space-y-3"}>
              {featuredJobs.map((job, idx) => (
                <motion.div key={job.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} whileHover={{ y: -4 }} className={`group relative bg-white/70 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 ${viewMode === "list" ? "flex" : ""}`}>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                  {viewMode === "grid" ? (
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 bg-gradient-to-r from-blue-100 to-blue-200 rounded-md text-[10px] font-bold text-blue-700">{job.contract_type}</span>
                          {job.is_urgent && <span className="px-2 py-0.5 bg-gradient-to-r from-orange-100 to-orange-200 rounded-md text-[10px] font-bold text-orange-700 flex items-center gap-0.5"><Zap size={10} className="fill-current" /> Urgent</span>}
                          {job.is_remote && <span className="px-2 py-0.5 bg-gradient-to-r from-green-100 to-green-200 rounded-md text-[10px] font-bold text-green-700">🌍 Remote</span>}
                        </div>
                        <button id={`save-btn-${job.id}`} onClick={() => toggleSaveJob(job.id)} className="p-1.5 rounded-full hover:bg-red-50 transition-all duration-200"><Heart size={16} className={savedJobs.includes(job.id) ? "fill-red-500 text-red-500" : "text-gray-300 hover:text-red-400"} /></button>
                      </div>
                      <Link href={`/jobs/${job.id}`}><h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition line-clamp-2">{job.title}</h3></Link>
                      <p className="text-gray-500 text-xs mb-2 flex items-center gap-1"><Building2 size={12} className="text-gray-400" />{job.recruiter?.recruiterProfile?.organization || job.recruiter?.name || "Entreprise"}</p>
                      <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-3"><MapPin size={12} className="text-green-500" /> {job.location}</div>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div><p className="text-[10px] text-gray-400 mb-0.5">Salaire</p><p className="text-green-600 font-bold text-sm">{formatSalary(job)}</p></div>
                        <Link href={`/jobs/${job.id}`}><div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-green-500 transition-all duration-300 cursor-pointer"><ArrowUpRight size={14} className="text-gray-500 group-hover:text-white" /></div></Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-1.5 mb-1.5">
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md text-[9px] font-bold">{job.contract_type}</span>
                          {job.is_urgent && <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-md text-[9px] font-bold">⚠️ Urgent</span>}
                          {job.is_remote && <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md text-[9px] font-bold">🌍 Remote</span>}
                        </div>
                        <Link href={`/jobs/${job.id}`}><h3 className="text-base font-bold text-gray-900 hover:text-blue-600 transition">{job.title}</h3></Link>
                        <p className="text-gray-500 text-xs">{job.recruiter?.recruiterProfile?.organization || job.recruiter?.name || "Entreprise"}</p>
                        <div className="flex flex-wrap gap-2 mt-1.5 text-gray-400 text-xs">
                          <span className="flex items-center gap-0.5"><MapPin size={10} /> {job.location}</span>
                          <span className="flex items-center gap-0.5"><Calendar size={10} /> {formatDate(job.created_at)}</span>
                          <span className="font-bold text-green-600">{formatSalary(job)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleSaveJob(job.id)} className="p-1.5 rounded-lg hover:bg-gray-100 transition"><Heart size={16} className={savedJobs.includes(job.id) ? "fill-red-500 text-red-500" : "text-gray-400"} /></button>
                        <Link href={`/jobs/${job.id}`}><button className="px-4 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-lg text-xs font-bold hover:opacity-90 transition">Voir</button></Link>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mt-10">
            <Link href="/jobs"><button className="group relative px-6 py-2.5 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-full font-bold text-sm hover:shadow-xl transition-all inline-flex items-center gap-2 overflow-hidden"><span className="relative z-10">Explorer toutes les offres</span><ArrowRight size={14} className="relative z-10 group-hover:translate-x-1 transition" /><div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></button></Link>
          </motion.div>
        </div>
      </section>

      {/* Events Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-orange-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-amber-200/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-full mb-3 backdrop-blur-sm border border-orange-200/30">
              <Calendar size={12} className="text-orange-600" />
              <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider">À ne pas manquer</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">Événements à <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">venir</span></h2>
            <p className="text-gray-500 text-sm max-w-2xl mx-auto">Formations, salons, ateliers – Tout près de chez vous</p>
          </motion.div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-12 bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-200"><Calendar size={32} className="mx-auto text-gray-300 mb-2" /><p className="text-gray-500 text-sm">Aucun événement à venir.</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event, idx) => (
                <motion.div key={event.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08, type: "spring", stiffness: 100 }} whileHover={{ y: -6 }} className="group relative bg-white/70 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                  <div className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex flex-col items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-300">
                        <span className="text-xl font-bold">{new Date(event.date).getDate()}</span>
                        <span className="text-[9px] font-bold uppercase">{new Date(event.date).toLocaleString('fr', { month: 'short' })}</span>
                      </div>
                      <div><span className="inline-block text-[10px] font-bold text-orange-700 uppercase bg-orange-50 px-2 py-0.5 rounded-full">{event.type}</span><h3 className="font-bold text-gray-900 line-clamp-1 mt-1 group-hover:text-orange-600 transition text-base">{event.title}</h3></div>
                    </div>
                    <p className="text-gray-500 text-xs mb-2 flex items-center gap-1"><MapPin size={12} className="text-orange-500" /> {event.location}</p>
                    <p className="text-gray-600 text-xs line-clamp-2 mb-3 leading-relaxed">{event.description}</p>
                    <Link href={`/evenements/${event.id}`}>
                      <button className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg text-xs font-bold hover:shadow-md transition-all duration-300 flex items-center justify-center gap-1 group/btn">
                        S'inscrire
                        <ArrowRight size={12} className="group-hover/btn:translate-x-0.5 transition" />
                      </button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center mt-10">
            <Link href="/evenements"><button className="group relative px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-full font-bold text-sm hover:shadow-xl transition-all inline-flex items-center gap-2 overflow-hidden"><span className="relative z-10">Découvrir tous les événements</span><ArrowRight size={14} className="relative z-10 group-hover:translate-x-1 transition" /><div className="absolute inset-0 bg-gradient-to-r from-orange-700 to-amber-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></button></Link>
          </motion.div>
        </div>
      </section>

      {/* Top Talents Section */}
      <section ref={talentsSectionRef} className="py-16 px-4 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3" />
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full mb-3 backdrop-blur-sm border border-purple-200/30">
              <Users2 size={12} className="text-purple-600" />
              <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Talents vérifiés</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">Top <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Talents</span> de la région</h2>
            <p className="text-gray-500 text-sm max-w-2xl mx-auto">Des profils qualifiés, prêts à rejoindre votre équipe</p>
          </motion.div>

          {!talentsLoaded && loadingTalents ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white/50 rounded-xl p-5 animate-pulse">
                  <div className="w-20 h-20 rounded-full bg-gray-200 mx-auto mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-12 bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-200">
              <Users2 size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500 text-sm">Aucun candidat pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {candidates.slice(0, 4).map((candidate, idx) => {
                const skillsList = candidate.skills?.split(',').map(s => s.trim()) || [];
                const displayedSkills = skillsList.slice(0, 3);
                const photoUrl = getStorageUrl(candidate.photo_path);
                return (
                  <motion.div key={candidate.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08, type: "spring", stiffness: 100 }} whileHover={{ y: -6 }} className="group relative bg-white/70 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                    <div className="p-5 text-center">
                      <div className="relative inline-block mb-3">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-md overflow-hidden mx-auto">
                          {photoUrl ? (
                            <Image
                              src={photoUrl}
                              alt={`${candidate.first_name} ${candidate.last_name}`}
                              width={80}
                              height={80}
                              className="rounded-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : null}
                          {!photoUrl && (
                            <span>{candidate.first_name?.[0] || ''}{candidate.last_name?.[0] || ''}</span>
                          )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                          <CheckCircle2 size={10} className="text-white" />
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-gray-900 group-hover:text-purple-600 transition">{candidate.first_name} {candidate.last_name}</h3>
                      <p className="text-purple-600 text-xs font-medium mt-0.5 line-clamp-1">{candidate.job_target || "En recherche"}</p>
                      <div className="flex items-center justify-center gap-1 text-gray-500 text-xs mt-2">
                        <MapPin size={10} className="text-purple-500" /> {candidate.location || "Non spécifié"}
                      </div>
                      <div className="flex flex-wrap justify-center gap-1 mt-3 mb-4">
                        {displayedSkills.map((skill, i) => <span key={i} className="px-2 py-0.5 bg-gray-100 rounded-full text-[9px] text-gray-600">{skill}</span>)}
                        {skillsList.length > 3 && <span className="px-2 py-0.5 bg-gray-100 rounded-full text-[9px] text-gray-600">+{skillsList.length - 3}</span>}
                      </div>
                      <Link href={`/profils/${candidate.id}`}>
                        <button className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg text-xs font-bold hover:shadow-md transition-all duration-300 flex items-center justify-center gap-1 group/btn">
                          Voir le profil <ArrowRight size={12} className="group-hover/btn:translate-x-0.5 transition" />
                        </button>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center mt-10">
            <Link href="/profils">
              <button className="group relative px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-bold text-sm hover:shadow-xl transition-all inline-flex items-center gap-2 overflow-hidden">
                <span className="relative z-10">Explorer tous les talents</span>
                <ArrowRight size={14} className="relative z-10 group-hover:translate-x-1 transition" />
                <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-pink-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 animate-gradient-x" />
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 100 }} className="bg-white/10 backdrop-blur-md rounded-2xl p-8 md:p-10 border border-white/30 shadow-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 mb-5 backdrop-blur-sm"><Sparkles size={14} className="text-white animate-pulse" /><span className="text-[10px] font-bold text-white uppercase tracking-wider">Rejoignez la communauté</span></div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-3">Prêt à transformer votre avenir ?</h2>
            <p className="text-white/90 text-base md:text-lg mb-8 max-w-lg mx-auto">Rejoignez <span className="font-bold text-white text-xl">{candidates.length}</span> talents et <span className="font-bold text-white text-xl">{jobs.filter(j => j.status === 'active').length}</span> entreprises dans la région Bongolava.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register"><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} className="group relative px-8 py-3.5 bg-white rounded-full font-bold text-blue-600 shadow-lg hover:shadow-2xl transition-all inline-flex items-center gap-2 overflow-hidden"><span className="relative z-10">Créer un compte gratuit</span><ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition" /><div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></motion.button></Link>
              <Link href="/recruteur"><motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} className="group relative px-8 py-3.5 bg-white/20 backdrop-blur-sm rounded-full font-bold text-white border border-white/30 hover:bg-white/30 transition-all inline-flex items-center gap-2 overflow-hidden"><span className="relative z-10">Espace recruteur</span><Building2 size={16} className="relative z-10 group-hover:translate-x-0.5 transition" /><div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></motion.button></Link>
            </div>
            <p className="text-white/60 text-xs mt-6">🔒 Inscription gratuite et sans engagement</p>
          </motion.div>
        </div>
      </section>

      {/* Floating AI Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 15 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAIAssistant(true)}
          className="group relative"
        >
          <div className="absolute rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 animate-spin-slow blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300" style={{ width: 'calc(100% + 8px)', height: 'calc(100% + 8px)', top: '-4px', left: '-4px' }} />
          <div className="relative w-14 h-14 bg-gradient-to-r from-blue-600 to-green-500 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 group-hover:shadow-blue-500/40 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <Cpu size={24} className="text-white relative z-10 group-hover:scale-110 transition-transform duration-300" />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-400 rounded-full animate-ping" />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full" />
            <div className="absolute inset-0 rounded-full bg-white/20 scale-0 group-hover:scale-100 transition-transform duration-500" />
          </div>
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
            ✨ Assistant IA
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
          </div>
        </motion.button>
      </div>
    </main>
  );
}

function AlertTriangle(props: any) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 9v4M12 17h.01" />
      <path d="M12 2L1 21h22L12 2z" />
    </svg>
  );
}