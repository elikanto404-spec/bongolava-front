"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Calendar,
    MapPin,
    Plus,
    Search,
    MoreVertical,
    Users,
    Clock,
    CheckCircle,
    ArrowUpRight,
    Filter,
    Edit3,
    Trash2,
    Loader2,
    AlertCircle,
    Sparkles,
    Eye,
    X
} from 'lucide-react';
import { eventsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

// --- TYPES ---
type EventStatus = 'a_venir' | 'en_cours' | 'termine';
type EventType = 'salon' | 'formation' | 'atelier' | 'forum';

interface Event {
    id: number;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    participants: number;
    status: EventStatus;
    type: EventType;
    organizer: string;
    created_at: string;
}

export default function AdminEventsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [showDeleteModal, setShowDeleteModal] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await eventsAPI.getAll();
            const eventsData = response.data || [];

            // Transformer les données API pour correspondre au type Event
            const formattedEvents: Event[] = eventsData.map((event: any) => ({
                id: event.id,
                title: event.title,
                description: event.description,
                date: event.date,
                time: event.time,
                location: event.location,
                participants: event.registrations?.length || 0,
                status: getEventStatus(event.date),
                type: event.type,
                organizer: event.organizer,
                created_at: event.created_at
            }));

            setEvents(formattedEvents);
        } catch (err: any) {
            console.error("Erreur chargement événements:", err);
            setError(err.response?.data?.message || "Impossible de charger les événements");
            setEvents([]);
        } finally {
            setLoading(false);
        }
    };

    const getEventStatus = (eventDate: string): EventStatus => {
        const today = new Date();
        const eventDateObj = new Date(eventDate);

        if (eventDateObj < today) return 'termine';
        if (eventDateObj.toDateString() === today.toDateString()) return 'en_cours';
        return 'a_venir';
    };

    const handleDelete = async (id: number) => {
        setDeleting(true);
        setError(null);
        try {
            await eventsAPI.delete(id.toString());
            setEvents(prev => prev.filter(event => event.id !== id));
            setShowDeleteModal(null);
        } catch (err: any) {
            console.error("Erreur lors de la suppression:", err);
            setError(err.response?.data?.message || "Erreur lors de la suppression");
        } finally {
            setDeleting(false);
        }
    };

    const filteredEvents = events.filter(event => {
        if (searchTerm && !event.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (filterType !== 'all' && event.type !== filterType) return false;
        if (filterStatus !== 'all' && event.status !== filterStatus) return false;
        return true;
    });

    const stats = {
        total: events.length,
        aVenir: events.filter(e => e.status === 'a_venir').length,
        enCours: events.filter(e => e.status === 'en_cours').length,
        termine: events.filter(e => e.status === 'termine').length,
        totalParticipants: events.reduce((sum, e) => sum + e.participants, 0)
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des événements...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 md:p-12 max-w-7xl mx-auto w-full space-y-12">

            {/* HEADER DE PAGE */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                        <Sparkles size={12} /> Gestion des événements
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter italic text-slate-900 uppercase leading-none">
                        Gestion <span className="text-blue-600 underline decoration-blue-200 decoration-8 underline-offset-4">Événements</span>
                    </h1>
                    <p className="text-slate-500 font-bold text-sm tracking-wide mt-2">
                        Organisez et suivez les grands rendez-vous de la région Bongolava.
                    </p>
                </div>

                <button
                    onClick={() => router.push('/admin/evenements/nouveau')}
                    className="group bg-slate-900 hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-slate-900/30 transition-all hover:-translate-y-0.5"
                >
                    <div className="p-2 bg-white/20 rounded-xl group-hover:rotate-90 transition-transform duration-500">
                        <Plus size={18} />
                    </div>
                    Créer un événement
                </button>
            </div>

            {/* Message d'erreur */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600 text-sm">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* STATS ÉVÉNEMENTS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Événements</p>
                    <p className="text-3xl font-black text-slate-900">{stats.total}</p>
                </div>
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase tracking-widest text-blue-500 mb-1">À venir</p>
                    <p className="text-3xl font-black text-blue-700">{stats.aVenir}</p>
                </div>
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase tracking-widest text-green-500 mb-1">En cours</p>
                    <p className="text-3xl font-black text-green-700">{stats.enCours}</p>
                </div>
                <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 shadow-sm">
                    <p className="text-[9px] font-black uppercase tracking-widest text-orange-500 mb-1">Inscriptions</p>
                    <p className="text-3xl font-black text-orange-700">{stats.totalParticipants}</p>
                </div>
            </div>

            {/* LISTE DES ÉVÉNEMENTS */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">

                {/* FILTRES */}
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-b from-white to-slate-50/30">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                        <input
                            type="text"
                            placeholder="Rechercher un événement..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white border-2 border-slate-100 rounded-xl pl-11 pr-4 py-3 font-bold text-sm focus:border-blue-600 outline-none transition-all"
                        />
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-4 py-3 bg-white border-2 border-slate-100 rounded-xl font-bold text-[10px] uppercase tracking-wider focus:border-blue-600 outline-none"
                        >
                            <option value="all">Tous les types</option>
                            <option value="salon">Salon</option>
                            <option value="formation">Formation</option>
                            <option value="atelier">Atelier</option>
                            <option value="forum">Forum</option>
                        </select>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-3 bg-white border-2 border-slate-100 rounded-xl font-bold text-[10px] uppercase tracking-wider focus:border-blue-600 outline-none"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="a_venir">À venir</option>
                            <option value="en_cours">En cours</option>
                            <option value="termine">Terminé</option>
                        </select>
                    </div>
                </div>

                {/* TABLEAU */}
                {filteredEvents.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun événement</h3>
                        <p className="text-gray-500 text-sm">Aucun événement ne correspond à vos critères</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">Événement & Lieu</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-widest text-center">Type</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-widest text-center">Inscrits</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-widest text-center">Statut</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredEvents.map((event) => (
                                    <tr key={event.id} className="group hover:bg-blue-50/30 transition-all duration-300">
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-900 text-base group-hover:text-blue-700 transition-colors">
                                                    {event.title}
                                                </span>
                                                <span className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-wider flex items-center gap-2">
                                                    <MapPin size={12} className="text-blue-600" /> {event.location}
                                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                    <Calendar size={12} className="text-blue-600" /> {formatDate(event.date)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider">
                                                {event.type === 'salon' ? 'Salon' : event.type === 'formation' ? 'Formation' : event.type === 'atelier' ? 'Atelier' : 'Forum'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2 font-black text-slate-900">
                                                <Users size={14} className="text-blue-600" /> {event.participants}
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <EventStatusBadge status={event.status} />
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => router.push(`/admin/evenements/${event.id}`)}
                                                    className="p-2.5 bg-white border border-slate-100 text-slate-400 rounded-xl hover:text-blue-600 hover:shadow-lg transition-all shadow-sm"
                                                    title="Voir les détails"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <button
                                                    onClick={() => router.push(`/admin/evenements/${event.id}/modifier`)}
                                                    className="p-2.5 bg-white border border-slate-100 text-slate-400 rounded-xl hover:text-blue-600 hover:shadow-lg transition-all shadow-sm"
                                                    title="Modifier"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setShowDeleteModal(event.id)}
                                                    className="p-2.5 bg-white border border-slate-100 text-red-400 rounded-xl hover:bg-red-50 transition-all shadow-sm"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* FOOTER */}
                <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        {filteredEvents.length} événement(s) affiché(s)
                    </p>
                    <button
                        onClick={fetchEvents}
                        className="flex items-center gap-2 text-[9px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest"
                    >
                        Rafraîchir <ArrowUpRight size={12} />
                    </button>
                </div>
            </div>

            {/* Modal confirmation suppression */}
            {showDeleteModal !== null && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Trash2 size={28} className="text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Supprimer l'événement</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(null)}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => handleDelete(showDeleteModal)}
                                disabled={deleting}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- SOUS-COMPOSANTS ---

function EventStatusBadge({ status }: { status: EventStatus }) {
    const configs = {
        a_venir: { label: 'À Venir', class: 'bg-blue-100 text-blue-700 border-blue-200' },
        en_cours: { label: 'En Cours', class: 'bg-green-100 text-green-700 border-green-200 animate-pulse' },
        termine: { label: 'Terminé', class: 'bg-slate-100 text-slate-500 border-slate-200' },
    };
    const config = configs[status];
    return (
        <span className={`px-3 py-1 border rounded-full text-[9px] font-black uppercase tracking-wider ${config.class}`}>
            {config.label}
        </span>
    );
}