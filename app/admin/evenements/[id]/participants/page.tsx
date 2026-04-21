"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Check, X, Mail, Phone, Download, Search,
    UserCheck, UserX, Loader2, AlertCircle,
    ArrowLeft, Users, Calendar, MapPin, Sparkles,
    FileText, Filter, Eye
} from 'lucide-react';
import { eventsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';

interface Participant {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: 'pending' | 'approved' | 'rejected';
    registered_at: string;
}

interface EventDetails {
    id: number;
    title: string;
    location: string;
    date: string;
    max_participants: number | null;
}

export default function EventParticipantsPage() {
    const router = useRouter();
    const params = useParams();
    const eventId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [event, setEvent] = useState<EventDetails | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        fetchEventAndParticipants();
    }, [eventId]);

    const fetchEventAndParticipants = async () => {
        setLoading(true);
        setError(null);
        try {
            // Récupérer les détails de l'événement
            const eventResponse = await eventsAPI.getById(eventId);
            const eventData = eventResponse.data;

            setEvent({
                id: eventData.id,
                title: eventData.title,
                location: eventData.location,
                date: eventData.date,
                max_participants: eventData.max_participants || null
            });

            // Récupérer les inscriptions
            const registrations = eventData.registrations || [];
            const formattedParticipants: Participant[] = registrations.map((reg: any) => ({
                id: reg.id,
                name: reg.name,
                email: reg.email,
                phone: reg.phone,
                status: reg.status || 'pending',
                registered_at: reg.created_at
            }));

            setParticipants(formattedParticipants);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger les données");

            // Données mockées pour le développement
            setEvent({
                id: parseInt(eventId),
                title: "Foire de l'Emploi - Tsiroanomandidy",
                location: "Hôtel de Ville, Tsiroanomandidy",
                date: "2026-05-15",
                max_participants: 200
            });

            setParticipants([
                { id: 1, name: "Andrianina Solo", email: "solo@mail.mg", phone: "034 12 345 67", status: "pending", registered_at: new Date().toISOString() },
                { id: 2, name: "Mialy Rakoto", email: "mialy@mail.mg", phone: "034 23 456 78", status: "approved", registered_at: new Date().toISOString() },
                { id: 3, name: "Faly Toure", email: "faly@mail.mg", phone: "034 34 567 89", status: "rejected", registered_at: new Date().toISOString() },
                { id: 4, name: "Haja Randria", email: "haja@mail.mg", phone: "034 45 678 90", status: "pending", registered_at: new Date().toISOString() },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (participantId: number, newStatus: 'approved' | 'rejected') => {
        setProcessing(participantId);
        setError(null);
        setSuccess(null);

        try {
            // TODO: Appel API pour changer le statut
            // await eventsAPI.updateParticipantStatus(eventId, participantId, { status: newStatus });

            // Mise à jour locale
            setParticipants(prev =>
                prev.map(p =>
                    p.id === participantId ? { ...p, status: newStatus } : p
                )
            );

            setSuccess(`✅ Participant ${newStatus === 'approved' ? 'approuvé' : 'refusé'} avec succès`);
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de la mise à jour du statut");
        } finally {
            setProcessing(null);
        }
    };

    const exportToCSV = () => {
        const headers = ['Nom', 'Email', 'Téléphone', 'Statut', "Date d'inscription"];
        const rows = filteredParticipants.map(p => [
            p.name,
            p.email,
            p.phone,
            p.status === 'approved' ? 'Approuvé' : p.status === 'rejected' ? 'Refusé' : 'En attente',
            formatDate(p.registered_at)
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `participants_${event?.title || 'event'}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredParticipants = participants.filter(p => {
        if (searchTerm && !p.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        return true;
    });

    const stats = {
        total: participants.length,
        pending: participants.filter(p => p.status === 'pending').length,
        approved: participants.filter(p => p.status === 'approved').length,
        rejected: participants.filter(p => p.status === 'rejected').length
    };

    const getStatusBadge = (status: Participant['status']) => {
        const configs = {
            pending: { label: 'En attente', class: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: '⏳' },
            approved: { label: 'Approuvé', class: 'bg-green-100 text-green-700 border-green-200', icon: '✅' },
            rejected: { label: 'Refusé', class: 'bg-red-100 text-red-700 border-red-200', icon: '❌' }
        };
        const config = configs[status];
        return <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${config.class}`}>{config.icon} {config.label}</span>;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des participants...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <button
                        onClick={() => router.push('/admin/evenements')}
                        className="flex items-center gap-2 text-slate-400 hover:text-slate-600 text-[10px] font-black uppercase tracking-widest mb-4 transition"
                    >
                        <ArrowLeft size={14} /> Retour aux événements
                    </button>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Gestion des inscriptions
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black italic uppercase text-slate-900 tracking-tighter">
                        {event?.title || "Événement"}
                    </h1>
                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1"><Calendar size={14} /> {event?.date ? formatDate(event.date) : 'Date inconnue'}</span>
                        <span className="flex items-center gap-1"><MapPin size={14} /> {event?.location || 'Lieu inconnu'}</span>
                        <span className="flex items-center gap-1"><Users size={14} /> {stats.approved}/{event?.max_participants || '∞'} inscrits</span>
                    </div>
                </div>
                <button
                    onClick={exportToCSV}
                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg"
                >
                    <Download size={14} /> Exporter CSV
                </button>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                    <p className="text-[9px] text-slate-400 uppercase tracking-wider">Total inscriptions</p>
                </div>
                <div className="bg-yellow-50 rounded-2xl p-5 shadow-sm border border-yellow-100">
                    <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
                    <p className="text-[9px] text-yellow-600 uppercase tracking-wider">En attente</p>
                </div>
                <div className="bg-green-50 rounded-2xl p-5 shadow-sm border border-green-100">
                    <p className="text-2xl font-bold text-green-700">{stats.approved}</p>
                    <p className="text-[9px] text-green-600 uppercase tracking-wider">Approuvés</p>
                </div>
                <div className="bg-red-50 rounded-2xl p-5 shadow-sm border border-red-100">
                    <p className="text-2xl font-bold text-red-700">{stats.rejected}</p>
                    <p className="text-[9px] text-red-600 uppercase tracking-wider">Refusés</p>
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-600 text-sm">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto">
                        <X size={16} />
                    </button>
                </div>
            )}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 text-green-600 text-sm">
                    <Check size={18} />
                    <span>{success}</span>
                </div>
            )}

            {/* Tableau des participants */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                {/* Filtres */}
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-b from-white to-slate-50/30">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                        <input
                            type="text"
                            placeholder="Rechercher un participant..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-bold uppercase tracking-wider focus:ring-2 focus:ring-blue-500/20 outline-none"
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="pending">En attente</option>
                        <option value="approved">Approuvés</option>
                        <option value="rejected">Refusés</option>
                    </select>
                </div>

                {/* Tableau */}
                {filteredParticipants.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun participant</h3>
                        <p className="text-gray-500 text-sm">Aucune inscription ne correspond à vos critères</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80 border-b border-slate-100">
                                <tr className="text-left">
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Participant</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Contact</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Statut</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Date</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredParticipants.map((participant) => (
                                    <tr key={participant.id} className="group hover:bg-slate-50/50 transition-all">
                                        <td className="px-6 py-5">
                                            <p className="font-black italic uppercase text-slate-900 text-sm">{participant.name}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                                                    <Mail size={10} className="text-blue-500" /> {participant.email}
                                                </span>
                                                <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                                                    <Phone size={10} className="text-green-500" /> {participant.phone}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {getStatusBadge(participant.status)}
                                        </td>
                                        <td className="px-6 py-5 text-center text-[10px] text-slate-500">
                                            {formatDate(participant.registered_at)}
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex justify-end gap-2">
                                                {participant.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleStatusChange(participant.id, 'rejected')}
                                                            disabled={processing === participant.id}
                                                            className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                                            title="Refuser"
                                                        >
                                                            {processing === participant.id ? <Loader2 size={16} className="animate-spin" /> : <UserX size={16} />}
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(participant.id, 'approved')}
                                                            disabled={processing === participant.id}
                                                            className="p-2.5 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                                                            title="Approuver"
                                                        >
                                                            {processing === participant.id ? <Loader2 size={16} className="animate-spin" /> : <UserCheck size={16} />}
                                                        </button>
                                                    </>
                                                )}
                                                {participant.status !== 'pending' && (
                                                    <button
                                                        className="p-2.5 bg-gray-50 text-gray-400 rounded-xl cursor-not-allowed"
                                                        disabled
                                                        title="Décision déjà prise"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Footer */}
                <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        {filteredParticipants.length} participant(s) sur {participants.length}
                    </p>
                    <button
                        onClick={fetchEventAndParticipants}
                        className="flex items-center gap-2 text-[9px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-wider"
                    >
                        Rafraîchir <FileText size={10} />
                    </button>
                </div>
            </div>
        </div>
    );
}