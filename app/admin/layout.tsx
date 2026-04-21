"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard, Users, Calendar,
    Settings, LogOut, Menu, X,
    ShieldCheck, Bell, FileText,
    TrendingUp, Sparkles
} from 'lucide-react';
import { isAuthenticated, getUser, logout } from '@/lib/auth';
import { jobsAPI } from '@/lib/api';

interface NavItem {
    name: string;
    href: string;
    icon: React.ElementType;
    badge?: number;
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [pendingJobsCount, setPendingJobsCount] = useState(0);
    const [loadingCounts, setLoadingCounts] = useState(true);

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const userData = getUser();
        if (userData?.role !== 'admin') {
            router.push('/');
            return;
        }
        setUser(userData);

        // Charger le nombre d'offres en attente
        const fetchPendingCounts = async () => {
            try {
                const response = await jobsAPI.getPendingJobs();
                setPendingJobsCount(response.data?.length || 0);
            } catch (error) {
                console.error("Erreur chargement offres en attente:", error);
                setPendingJobsCount(0);
            } finally {
                setLoadingCounts(false);
            }
        };
        fetchPendingCounts();
    }, [router]);

    const navItems: NavItem[] = [
        { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { name: 'Modération', href: '/admin/moderation', icon: FileText, badge: pendingJobsCount },
        { name: 'Utilisateurs', href: '/admin/utilisateurs', icon: Users },
        { name: 'Événements', href: '/admin/evenements', icon: Calendar },
        { name: 'Messages', href: '/admin/messages', icon: Bell },
        { name: 'Statistiques', href: '/admin/statistiques', icon: TrendingUp },
        { name: 'Paramètres', href: '/admin/parametres', icon: Settings },
    ];

    const isActive = (href: string) => {
        if (href === '/admin' && pathname === '/admin') return true;
        if (href !== '/admin' && pathname?.startsWith(href)) return true;
        return false;
    };

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const getUserInitials = () => {
        if (!user?.name) return 'A';
        return user.name.charAt(0).toUpperCase();
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Sidebar desktop */}
            <aside className={`
                fixed top-0 left-0 z-40 w-72 h-screen transition-transform
                bg-gradient-to-b from-blue-900 to-blue-800 shadow-xl
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0
            `}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="p-6 border-b border-blue-700">
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <ShieldCheck size={20} className="text-white" />
                            </div>
                            <div>
                                <div className="font-black text-white text-sm uppercase tracking-tight">
                                    ADMIN<span className="text-blue-300">PANEL</span>
                                </div>
                                <div className="text-[8px] font-semibold text-blue-300">Bongolava Jobs</div>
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
                                    onClick={() => setSidebarOpen(false)}
                                    className={`
                                        flex items-center justify-between px-4 py-3 rounded-xl
                                        transition-all duration-200 group
                                        ${active
                                            ? 'bg-white/20 text-white shadow-md'
                                            : 'text-blue-200 hover:bg-white/10 hover:text-white'
                                        }
                                    `}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon size={18} />
                                        <span className="text-sm font-medium">{item.name}</span>
                                    </div>
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-orange-500 text-white">
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer sidebar */}
                    <div className="p-4 border-t border-blue-700">
                        <div className="p-3 bg-white/10 rounded-xl mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                                    {getUserInitials()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-white truncate">{user.name || 'Admin'}</p>
                                    <p className="text-[10px] text-blue-300 truncate">{user.email}</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-300 hover:bg-red-500/20 rounded-xl transition text-sm font-medium"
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
                <header className="sticky top-0 z-30 bg-white shadow-sm">
                    <div className="flex items-center justify-between px-4 py-3 lg:px-6">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-xl hover:bg-gray-100 transition lg:hidden"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>

                        <div className="flex items-center gap-3">
                            {/* Badge admin */}
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-100 rounded-full">
                                <ShieldCheck size={12} className="text-red-600" />
                                <span className="text-[9px] font-bold text-red-600 uppercase tracking-wider">
                                    Administrateur
                                </span>
                            </div>

                            {/* Notifications */}
                            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition">
                                <Bell size={18} className="text-gray-600" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            </button>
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