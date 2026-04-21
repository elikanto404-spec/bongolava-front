"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, UserCircle, FileText, Bookmark,
    Settings, HelpCircle, LogOut, Menu, X,
    Briefcase, Bell, Search, Star, Clock, Heart,
    Sparkles, Award, ShieldCheck, ChevronRight,
    ChevronLeft, Camera
} from 'lucide-react';
import { isAuthenticated, getUser, logout } from '@/lib/auth';
import api from '@/lib/api';
import { getStorageUrl } from '@/lib/config';
import { candidatesAPI } from '@/lib/api';

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
    badge?: number;
}

export default function CandidatLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
    const [notifications, setNotifications] = useState(0);
    const [applicationsCount, setApplicationsCount] = useState(0);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const userData = getUser();
        if (userData?.role !== 'candidate') {
            router.push('/');
            return;
        }
        setUser(userData);
        fetchApplicationsCount();
        fetchProfilePhoto();
    }, [router]);

    const fetchApplicationsCount = async () => {
        try {
            const response = await api.get('/candidate/applications');
            setApplicationsCount(response.data.length);
        } catch (error) {
            console.error("Erreur chargement compteur candidatures:", error);
            setApplicationsCount(0);
        }
    };

    const fetchProfilePhoto = async () => {
        try {
            const response = await candidatesAPI.getMyProfile();
            const photoPath = response.data?.photo_path;
            if (photoPath) {
                setProfilePhoto(getStorageUrl(photoPath));
            }
        } catch (error) {
            console.error("Erreur chargement photo de profil:", error);
        }
    };

    const navItems: NavItem[] = [
        { name: 'Dashboard', href: '/candidat/dashboard', icon: LayoutDashboard },
        { name: 'Mon profil', href: '/candidat/profil', icon: UserCircle },
        { name: 'Mes candidatures', href: '/candidat/candidatures', icon: FileText, badge: applicationsCount > 0 ? applicationsCount : undefined },
        { name: 'Offres sauvegardées', href: '/candidat/offres/sauvegardees', icon: Bookmark },
        { name: 'Paramètres', href: '/candidat/parametres', icon: Settings },
        { name: 'Aide & Support', href: '/candidat/aide', icon: HelpCircle },
    ];

    const isActive = (href: string) => {
        if (href === '/candidat/dashboard' && pathname === '/candidat/dashboard') return true;
        if (href !== '/candidat/dashboard' && pathname?.startsWith(href)) return true;
        return false;
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const getUserInitials = () => {
        if (!user?.name) return '?';
        const parts = user.name.split(' ');
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    const getDisplayName = () => {
        if (!user?.name) return 'Candidat';
        return user.name.split(' ')[0];
    };

    // Largeur de la sidebar selon l'état
    const sidebarWidth = sidebarCollapsed ? 'w-20' : 'w-80';
    const contentMargin = sidebarCollapsed ? 'ml-20' : 'ml-80';

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
                    <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
            {/* Sidebar desktop avec glassmorphisme et mode collapsed */}
            <aside className={`
                fixed top-0 left-0 z-40 h-screen transition-all duration-300
                bg-white/80 backdrop-blur-xl border-r border-white/30 shadow-2xl
                ${sidebarWidth}
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
            `}>
                <div className="flex flex-col h-full">
                    {/* Logo + bouton collapse */}
                    <div className="p-4 border-b border-white/20 flex items-center justify-between">
                        <Link href="/candidat/dashboard" className="flex items-center gap-3 group">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition"></div>
                                <div className="relative w-10 h-10 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
                                    <Briefcase size={20} className="text-white" />
                                </div>
                            </div>
                            {!sidebarCollapsed && (
                                <div>
                                    <div className="font-black text-gray-900 text-sm uppercase tracking-tight">
                                        BONGOLAVA<span className="text-blue-600">JOBS</span>
                                    </div>
                                    <div className="text-[8px] font-semibold text-gray-500 flex items-center gap-1">
                                        <Sparkles size={8} className="text-blue-500" />
                                        Espace Candidat
                                    </div>
                                </div>
                            )}
                        </Link>
                        <button
                            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                            className="hidden lg:flex p-1.5 rounded-lg hover:bg-white/30 transition"
                        >
                            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                        </button>
                    </div>

                    {/* Navigation avec animations */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {navItems.map((item, idx) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);
                            return (
                                <motion.div
                                    key={item.name}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <Link
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`
                                            flex items-center justify-between px-4 py-3 rounded-xl
                                            transition-all duration-300 group
                                            ${active
                                                ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                                : 'text-gray-600 hover:bg-white/50 hover:backdrop-blur-sm'
                                            }
                                            ${sidebarCollapsed ? 'justify-center px-2' : ''}
                                        `}
                                    >
                                        <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                                            <Icon size={18} className={active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600 transition'} />
                                            {!sidebarCollapsed && <span className="text-sm font-medium">{item.name}</span>}
                                        </div>
                                        {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                                            <span className={`
                                                px-2 py-0.5 rounded-full text-[9px] font-bold
                                                ${active ? 'bg-white/20 text-white' : 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-sm'}
                                            `}>
                                                {item.badge}
                                            </span>
                                        )}
                                        {sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </nav>

                    {/* Footer sidebar avec photo de profil et bouton déconnexion */}
                    <div className="p-4 border-t border-white/20">
                        <div className={`relative p-3 bg-white/40 backdrop-blur-sm rounded-xl mb-3 transition-all ${sidebarCollapsed ? 'flex justify-center' : ''}`}>
                            <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'flex-col' : ''}`}>
                                {profilePhoto ? (
                                    <img
                                        src={profilePhoto}
                                        alt="Photo de profil"
                                        className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold shadow-md">
                                        {getUserInitials()}
                                    </div>
                                )}
                                {!sidebarCollapsed && (
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-gray-900 truncate">{getDisplayName()}</p>
                                        <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                                    </div>
                                )}
                            </div>
                            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-r from-blue-400/20 to-green-400/20 rounded-full blur-xl -z-10"></div>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleLogout}
                            className={`w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 bg-red-50/50 backdrop-blur-sm hover:bg-red-100 rounded-xl transition text-sm font-medium ${sidebarCollapsed ? 'px-2' : ''}`}
                        >
                            <LogOut size={16} />
                            {!sidebarCollapsed && <span>Déconnexion</span>}
                        </motion.button>
                    </div>
                </div>
            </aside>

            {/* Overlay mobile */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Contenu principal avec marge dynamique */}
            <div className={`${contentMargin} transition-all duration-300`}>
                {/* Header top avec glassmorphisme */}
                <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-white/30 shadow-sm">
                    <div className="flex items-center justify-between px-4 py-3 lg:px-6">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-xl hover:bg-white/50 transition lg:hidden"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </motion.button>

                        <div className="flex items-center gap-2">
                            {/* Recherche rapide */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="p-2 rounded-xl hover:bg-white/50 transition"
                            >
                                <Search size={18} className="text-gray-600" />
                            </motion.button>

                            {/* Notifications */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="relative p-2 rounded-xl hover:bg-white/50 transition"
                            >
                                <Bell size={18} className="text-gray-600" />
                                {notifications > 0 && (
                                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full animate-pulse shadow-md"></span>
                                )}
                            </motion.button>

                            {/* Badge espace candidat premium */}
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-full shadow-md">
                                <Heart size={12} className="text-white animate-pulse" />
                                <span className="text-[9px] font-bold text-white uppercase tracking-wider">
                                    Espace Candidat
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Contenu avec animations */}
                <main className="p-4 lg:p-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}