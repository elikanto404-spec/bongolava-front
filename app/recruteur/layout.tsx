"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard, Briefcase, Users, BarChart3,
    Settings, HelpCircle, LogOut, Menu, X,
    Building2, FileText, MessageCircle, Sparkles,
    ChevronRight, Bell, Search, Mail
} from 'lucide-react';
import { isAuthenticated, getUser, logout } from '@/lib/auth';
import { recruitersAPI } from '@/lib/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
    badge?: number;
}

export default function RecruiterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null); // Stocke le profil recruteur
    const [notifications, setNotifications] = useState(2);
    const [candidaturesCount, setCandidaturesCount] = useState(0);
    const [loadingProfile, setLoadingProfile] = useState(true);

    useEffect(() => {
        // Vérifier l'authentification
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const userData = getUser();
        if (userData?.role !== 'recruiter') {
            router.push('/');
            return;
        }
        setUser(userData);

        // Charger le profil recruteur depuis l'API
        const fetchProfile = async () => {
            try {
                const response = await recruitersAPI.getMyProfile();
                setProfile(response.data);
            } catch (error) {
                console.error("Erreur chargement profil recruteur:", error);
            } finally {
                setLoadingProfile(false);
            }
        };
        fetchProfile();
    }, [router]);

    const navItems: NavItem[] = [
        { name: 'Tableau de bord', href: '/recruteur', icon: LayoutDashboard },
        { name: 'Mes offres', href: '/recruteur/offres', icon: Briefcase },
        { name: 'Candidatures', href: '/recruteur/candidatures', icon: Users, badge: candidaturesCount },
        { name: 'Statistiques', href: '/recruteur/statistiques', icon: BarChart3 },
        { name: 'Profil entreprise', href: '/recruteur/profil', icon: Building2 },
        { name: 'Messages', href: '/recruteur/messages', icon: MessageCircle },
        { name: 'Paramètres', href: '/recruteur/parametres', icon: Settings },
        { name: 'Aide & Support', href: '/recruteur/aide', icon: HelpCircle },
    ];

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const isActive = (href: string) => {
        if (href === '/recruteur' && pathname === '/recruteur') return true;
        if (href !== '/recruteur' && pathname?.startsWith(href)) return true;
        return false;
    };

    const handleNavClick = () => {
        setSidebarOpen(false);
    };

    // Construction de l'URL du logo
    const getLogoUrl = (logoPath: string | null) => {
        if (!logoPath) return null;
        if (logoPath.startsWith('http')) return logoPath;
        return `${API_BASE_URL}/storage/${logoPath}`;
    };

    // Affichage du nom à utiliser dans la sidebar (organisation ou fallback)
    const displayName = profile?.organization || user?.name || 'Recruteur';
    const displayEmail = user?.email || '';

    // Initiale pour avatar (première lettre de l'organisation)
    const avatarInitial = profile?.organization?.charAt(0) || displayName.charAt(0) || 'R';

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
            {/* Sidebar pour desktop */}
            <aside className={`
                fixed top-0 left-0 z-40 w-72 h-screen transition-transform
                bg-white border-r border-gray-200 shadow-lg
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
            `}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="p-6 border-b border-gray-100">
                        <Link href="/recruteur" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl flex items-center justify-center">
                                <Building2 size={20} className="text-white" />
                            </div>
                            <div>
                                <div className="font-black text-gray-900 text-sm uppercase tracking-tight">
                                    BONGOLAVA<span className="text-blue-600">JOBS</span>
                                </div>
                                <div className="text-[8px] font-semibold text-gray-400">Espace Recruteur</div>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={handleNavClick}
                                    className={`
                                        flex items-center justify-between px-4 py-3 rounded-xl
                                        transition-all duration-200 group
                                        ${active
                                            ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                                            : 'text-gray-600 hover:bg-gray-100'
                                        }
                                    `}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon size={18} className={active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'} />
                                        <span className="text-sm font-medium">{item.name}</span>
                                    </div>
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <span className={`
                                            px-2 py-0.5 rounded-full text-[9px] font-bold
                                            ${active ? 'bg-white/20 text-white' : 'bg-orange-500 text-white'}
                                        `}>
                                            {item.badge}
                                        </span>
                                    )}
                                    {active && <ChevronRight size={14} className="opacity-70" />}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer sidebar */}
                    <div className="p-4 border-t border-gray-100">
                        <div className="p-3 bg-gray-50 rounded-xl mb-3">
                            <div className="flex items-center gap-3">
                                {/* Avatar avec logo si disponible */}
                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center text-white font-bold overflow-hidden">
                                    {!loadingProfile && profile?.logo_path ? (
                                        <img 
                                            src={getLogoUrl(profile.logo_path)!} 
                                            alt="Logo" 
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        avatarInitial
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-gray-900 truncate">{displayName}</p>
                                    <p className="text-[10px] text-gray-500 truncate">{displayEmail}</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition text-sm font-medium"
                        >
                            <LogOut size={16} /> Déconnexion
                        </button>
                    </div>
                </div>
            </aside>

            {/* Overlay mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Contenu principal */}
            <div className="lg:ml-72">
                {/* Header top */}
                <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
                    <div className="flex items-center justify-between px-4 py-3 lg:px-6">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-xl hover:bg-gray-100 transition lg:hidden"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>

                        <div className="flex items-center gap-2">
                            {/* Notification */}
                            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition">
                                <Bell size={18} className="text-gray-600" />
                                {notifications > 0 && (
                                    <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                                )}
                            </button>

                            {/* Badge espace recruteur */}
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-full">
                                <Sparkles size={12} className="text-white" />
                                <span className="text-[9px] font-bold text-white uppercase tracking-wider">
                                    Espace Recruteur
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Contenu */}
                <main className="p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}