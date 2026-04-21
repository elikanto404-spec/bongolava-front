import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, X, UserCircle2, PlusCircle,
    Briefcase, Users, Calendar, LayoutDashboard,
    ChevronRight, Search, Bell,
    LogOut, Settings, ChevronDown, Sparkles,
    Globe, Heart, Moon, Sun, Shield
} from 'lucide-react';
import { jobsAPI, eventsAPI, candidatesAPI, recruitersAPI } from '@/lib/api';
import api from '@/lib/api';
import Image from 'next/image';
import { getStorageUrl } from '@/lib/config';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'candidate' | 'recruiter' | 'admin';
}

interface JobOffer {
    id: number;
    status: string;
}

const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [userPhoto, setUserPhoto] = useState<string | null>(null);
    const [notifications, setNotifications] = useState(3);
    const [searchQuery, setSearchQuery] = useState('');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [jobsCount, setJobsCount] = useState(0);
    const [eventsCount, setEventsCount] = useState(0);
    const pathname = usePathname();
    const router = useRouter();
    const userMenuRef = useRef<HTMLDivElement>(null);

    // Scroll effect pour sticky header
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Vérification utilisateur
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            setIsLoggedIn(true);
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            const fetchUserPhoto = async () => {
                try {
                    let photoPath = null;
                    if (parsedUser.role === 'candidate') {
                        const response = await candidatesAPI.getMyProfile();
                        photoPath = response.data.photo_path;
                    } else if (parsedUser.role === 'recruiter') {
                        const response = await recruitersAPI.getMyProfile();
                        photoPath = response.data.logo_path;
                    }
                    if (photoPath) {
                        setUserPhoto(getStorageUrl(photoPath));
                    }
                } catch (error) {
                    console.error("Erreur chargement photo:", error);
                }
            };
            fetchUserPhoto();
        } else {
            setIsLoggedIn(false);
            setUser(null);
            setUserPhoto(null);
            delete api.defaults.headers.common['Authorization'];
        }
    }, []);

    // Compteurs
    useEffect(() => {
        const fetchCounts = async () => {
            try {
                const [jobsRes, eventsRes] = await Promise.all([
                    jobsAPI.getAll(),
                    eventsAPI.getAll(),
                ]);
                const jobsData = jobsRes.data || [];
                const activeJobsCount = jobsData.filter((job: JobOffer) => job.status === 'active').length;
                setJobsCount(activeJobsCount);
                setEventsCount(eventsRes.data?.length || 0);
            } catch (error) {
                console.error("Erreur chargement compteurs:", error);
                setJobsCount(0);
                setEventsCount(0);
            }
        };
        fetchCounts();
    }, []);

    // Fermeture menu utilisateur
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        if (userMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [userMenuOpen]);

    // Empêcher scroll menu mobile
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    const navLinks = [
        { name: 'Accueil', href: '/', icon: LayoutDashboard },
        { name: 'Jobs', href: '/jobs', icon: Briefcase, badge: jobsCount > 0 ? jobsCount.toString() : null },
        { name: 'Profils', href: '/profils', icon: Users },
        { name: 'Événements', href: '/evenements', icon: Calendar, badge: eventsCount > 0 ? eventsCount.toString() : null },
    ];

    const isActiveLink = (href: string) => pathname === href;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete api.defaults.headers.common['Authorization'];
        setIsLoggedIn(false);
        setUser(null);
        setUserPhoto(null);
        router.push('/');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/jobs?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        document.documentElement.classList.toggle('dark');
    };

    const getUserInitials = () => {
        if (!user?.name) return '?';
        const parts = user.name.split(' ');
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    const getDisplayName = () => {
        if (!user?.name) return 'Utilisateur';
        return user.name;
    };

    // Afficher la barre de recherche seulement si scrollé ou hors page d'accueil
    const showSearchBar = scrolled || pathname !== '/';

    return (
        <>
            <header
                className={`
                    fixed top-0 left-0 right-0 z-[100] transition-all duration-300
                    ${scrolled
                        ? 'bg-white/80 backdrop-blur-lg shadow-lg border-b border-gray-100/50 py-2'
                        : 'bg-white/90 backdrop-blur-sm shadow-sm border-b border-gray-100 py-3'
                    }
                `}
            >
                <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
                    <nav className="flex justify-between items-center gap-4">
                        {/* Logo + Titre - version compacte */}
                        <Link href="/" className="flex items-center gap-3 md:gap-4 shrink-0 group">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                transition={{ type: "spring", stiffness: 300 }}
                                className={`
                                    relative overflow-hidden rounded-2xl flex items-center justify-center
                                    transition-all duration-500 shadow-md
                                    ${scrolled ? 'w-9 h-9 md:w-11 md:h-11' : 'w-10 h-10 md:w-12 md:h-12'}
                                `}
                            >
                                <Image
                                    src="/logo.jpg"
                                    alt="Ministère Jeunesse Sports"
                                    fill
                                    className="object-cover rounded-2xl"
                                    sizes="(max-width: 768px) 36px, 48px"
                                    priority
                                />
                            </motion.div>

                            {/* Titre Desktop - compact */}
                            <div className="hidden lg:block">
                                <div className="font-black text-gray-900 uppercase leading-tight">
                                    <span className="text-lg md:text-xl tracking-tight bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                                    DIRECTION RÉGIONALE
                                    </span>
                                    <span className="text-gray-800 font-bold text-sm ml-2">
                                        DE LA JEUNESSE ET DES SPORTS
                                    </span>
                                </div>
                                <div className="text-[9px] font-semibold text-gray-500 flex items-center gap-2 mt-0.5">
                                    <Globe size={10} className="text-green-500" />
                                    <span>🇲🇬 Plateforme d'emploi officielle - Région Bongolava</span>
                                    <span className="text-green-600 font-bold">| #1 2026</span>
                                </div>
                            </div>

                            {/* Titre Tablette */}
                            <div className="hidden md:block lg:hidden">
                                <div className="font-black text-gray-900 uppercase leading-tight">
                                    <span className="text-sm tracking-tight bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                                    DIRECTION RÉGIONALE
                                    </span>
                                    <span className="text-gray-800 font-bold text-xs ml-1">
                                        DE LA JEUNESSE & SPORTS
                                    </span>
                                </div>
                                <div className="text-[7px] font-semibold text-gray-500 flex items-center gap-1 mt-0.5">
                                    <Globe size={7} className="text-green-500" />
                                    Plateforme officielle - Bongolava #1
                                </div>
                            </div>

                            {/* Titre Mobile */}
                            <div className="block md:hidden">
                                <div className="font-black text-gray-900 uppercase leading-tight">
                                    <span className="text-[10px] tracking-tight bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                                    DIRECTION RÉGIONALE
                                    </span>
                                </div>
                                <div className="text-[7px] font-bold text-gray-600">
                                    de la Jeunesse & Sports
                                </div>
                                <div className="text-[5px] text-gray-400 mt-0.5 font-semibold">
                                    #1 Bongolava
                                </div>
                            </div>
                        </Link>

                        {/* Barre de recherche conditionnelle */}
                        {showSearchBar && (
                            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-md">
                                <div className="relative w-full group">
                                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-green-500 transition" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Métier, secteur, mot-clé..."
                                        className="w-full pl-9 pr-3 py-1.5 bg-gray-100/80 backdrop-blur-sm border border-gray-200 rounded-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                    />
                                </div>
                            </form>
                        )}

                        {/* Navigation desktop - effet hover moderne (surlignement vert) */}
                        <div className="hidden lg:flex items-center gap-1">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`
                                        relative px-3 py-1.5 text-sm font-semibold tracking-wide transition-all duration-200
                                        ${isActiveLink(link.href)
                                            ? 'text-green-600'
                                            : 'text-gray-700 hover:text-green-500'
                                        }
                                    `}
                                >
                                    {link.name}
                                    {link.badge && (
                                        <span className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-md leading-none">
                                            {link.badge}
                                        </span>
                                    )}
                                    {/* Indicateur actif */}
                                    {isActiveLink(link.href) && (
                                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-green-500 rounded-full" />
                                    )}
                                </Link>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            {/* Dark mode */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={toggleDarkMode}
                                className="hidden md:flex p-2 text-gray-600 hover:text-green-600 hover:bg-gray-100 rounded-full transition"
                                aria-label="Mode sombre"
                            >
                                {isDarkMode ? <Sun size={18} className="text-orange-500" /> : <Moon size={18} />}
                            </motion.button>

                            {/* Notifications */}
                            {isLoggedIn && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="relative p-2 text-gray-600 hover:text-green-600 hover:bg-gray-100 rounded-full transition"
                                    aria-label="Notifications"
                                >
                                    <Bell size={18} />
                                    {notifications > 0 && (
                                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full animate-pulse shadow-md" />
                                    )}
                                </motion.button>
                            )}

                            {/* Menu utilisateur */}
                            {isLoggedIn && user ? (
                                <div className="relative" ref={userMenuRef}>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                                        className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-gray-100 transition"
                                        aria-label="Menu utilisateur"
                                    >
                                        {userPhoto ? (
                                            <img
                                                src={userPhoto}
                                                className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                                                alt="Photo de profil"
                                                onError={() => setUserPhoto(null)}
                                            />
                                        ) : (
                                            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                                                {getUserInitials()}
                                            </div>
                                        )}
                                        <ChevronDown size={14} className={`text-gray-500 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                                    </motion.button>

                                    <AnimatePresence>
                                        {userMenuOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                                transition={{ duration: 0.2 }}
                                                className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 z-50 overflow-hidden"
                                            >
                                                <div className="p-3 border-b bg-gray-50/50">
                                                    <p className="text-sm font-bold text-gray-900">{getDisplayName()}</p>
                                                    <p className="text-xs text-gray-500">{user.email}</p>
                                                    <div className="flex items-center gap-1 mt-2">
                                                        <div className="px-2 py-0.5 bg-green-100 rounded-full text-[9px] font-bold text-green-600">
                                                            {user.role === 'candidate' ? 'Candidat' : user.role === 'recruiter' ? 'Recruteur' : 'Admin'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="py-1">
                                                    {user.role === 'admin' ? (
                                                        <Link href="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                            <Shield size={16} /> Administration
                                                        </Link>
                                                    ) : user.role === 'recruiter' ? (
                                                        <Link href="/recruteur" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                            <LayoutDashboard size={16} /> Tableau de bord
                                                        </Link>
                                                    ) : (
                                                        <Link href="/candidat/profil" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                            <UserCircle2 size={16} /> Mon profil
                                                        </Link>
                                                    )}
                                                    <Link href="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                        <Settings size={16} /> Paramètres
                                                    </Link>
                                                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t mt-1 transition">
                                                        <LogOut size={16} /> Déconnexion
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link href="/login" className="hidden sm:block text-sm font-semibold text-gray-600 hover:text-green-600 px-2 py-1 transition">
                                        Connexion
                                    </Link>
                                    <Link href="/register">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="bg-gradient-to-r from-green-500 to-green-700 text-white px-4 py-1.5 rounded-full font-semibold text-xs shadow-md hover:shadow-lg transition"
                                        >
                                            Inscription
                                        </motion.button>
                                    </Link>
                                </div>
                            )}

                            {/* Bouton menu mobile */}
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsOpen(!isOpen)}
                                className="lg:hidden relative w-9 h-9 rounded-full bg-gradient-to-r from-green-600 to-blue-500 text-white shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center"
                                aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
                            >
                                {isOpen ? <X size={18} /> : <Menu size={18} />}
                                {!isOpen && (
                                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-orange-500 rounded-full animate-pulse shadow-md" />
                                )}
                            </motion.button>
                        </div>
                    </nav>
                </div>
            </header>

            {/* Overlay mobile */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[105] lg:hidden"
                        onClick={() => setIsOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Menu mobile latéral amélioré (glassmorphism + boutons distincts) */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 h-full w-[85%] max-w-[360px] bg-white/90 backdrop-blur-xl shadow-2xl z-[110] lg:hidden overflow-y-auto"
                    >
                        <div className="flex flex-col h-full pt-20 pb-6 px-5">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 relative rounded-xl overflow-hidden shadow-md bg-white">
                                        <Image
                                            src="/logo.jpg"
                                            alt="Ministère"
                                            fill
                                            className="object-cover"
                                            sizes="48px"
                                        />
                                    </div>
                                    <div>
                                        <span className="font-black text-gray-900 text-xs block leading-tight">
                                            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">MINISTÈRE</span>
                                        </span>
                                        <span className="text-[8px] font-bold text-gray-700 block">Jeunesse & Sports</span>
                                        <span className="text-[6px] text-gray-500 flex items-center gap-1 mt-0.5">
                                            <Globe size={6} /> Plateforme officielle - #1
                                        </span>
                                    </div>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="space-y-1">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsOpen(false)}
                                        className={`
                                            flex items-center justify-between p-3 rounded-xl font-semibold transition-all duration-200
                                            ${pathname === link.href
                                                ? 'bg-gradient-to-r from-green-600 to-blue-500 text-white shadow-md'
                                                : 'text-gray-800 hover:bg-gray-100'
                                            }
                                        `}
                                    >
                                        <div className="flex items-center gap-3">
                                            <link.icon size={18} />
                                            <span className="text-sm">{link.name}</span>
                                            {link.badge && (
                                                <span className="ml-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                                                    {link.badge}
                                                </span>
                                            )}
                                        </div>
                                        <ChevronRight size={16} />
                                    </Link>
                                ))}
                            </div>

                            {isLoggedIn && user && (
                                <div className="mt-6 p-3 bg-gray-100/70 backdrop-blur-sm rounded-xl">
                                    <div className="flex items-center gap-3">
                                        {userPhoto ? (
                                            <img src={userPhoto} className="w-10 h-10 rounded-full object-cover" alt="Photo" />
                                        ) : (
                                            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                                {getUserInitials()}
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-xs font-bold text-gray-900">{getDisplayName()}</p>
                                            <p className="text-[9px] text-gray-500 truncate max-w-[180px]">{user.email}</p>
                                        </div>
                                    </div>
                                    <button onClick={handleLogout} className="mt-3 w-full py-2 bg-red-50 text-red-600 rounded-lg text-[10px] font-bold hover:bg-red-100 transition">
                                        Déconnexion
                                    </button>
                                </div>
                            )}

                            <div className="mt-auto pt-6 space-y-2">
                                {!isLoggedIn && (
                                    <>
                                        <Link href="/login" onClick={() => setIsOpen(false)}>
                                            <button className="w-full py-2.5 border border-green-600 text-green-600 rounded-xl font-semibold text-sm hover:bg-green-50 transition">
                                                Connexion
                                            </button>
                                        </Link>
                                        <Link href="/register" onClick={() => setIsOpen(false)}>
                                            <button className="w-full py-2.5 bg-gradient-to-r from-green-600 to-blue-500 text-white rounded-xl font-semibold text-sm shadow-md">
                                                S'inscrire gratuitement
                                            </button>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Espace réservé pour compenser le header fixe (hauteur réduite) */}
            <div className="h-[60px] md:h-[68px] lg:h-[72px]" />
        </>
    );
};

export default Header;