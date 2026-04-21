"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Mail, Search, Filter, Eye, CheckCircle, XCircle,
    Loader2, AlertCircle, Sparkles, Trash2, Clock,
    User, ArrowUpRight, Inbox, Send, Archive, RefreshCw, X
} from 'lucide-react';
import { contactAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';
import api from '@/lib/api';

interface ContactMessage {
    id: number;
    name: string;
    email: string;
    message: string;
    is_read: boolean;
    created_at: string;
    subject?: string;
}

export default function AdminMessagesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [deleting, setDeleting] = useState<number | null>(null);
    const [updatingRead, setUpdatingRead] = useState<number | null>(null);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await contactAPI.getAll();
            const messagesData = response.data || [];

            // Formater les messages
            const formattedMessages = messagesData.map((msg: any) => ({
                ...msg,
                subject: msg.subject || `Message de ${msg.name}`,
                is_read: msg.is_read || false
            }));

            setMessages(formattedMessages);
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Impossible de charger les messages");
            setMessages([]);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (messageId: number) => {
        setUpdatingRead(messageId);
        setError(null);
        try {
            // Appel API pour marquer comme lu
            await api.put(`/admin/messages/${messageId}/read`);

            setMessages(prev => prev.map(m =>
                m.id === messageId ? { ...m, is_read: true } : m
            ));
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Erreur lors du marquage");
        } finally {
            setUpdatingRead(null);
        }
    };

    const handleDelete = async (messageId: number) => {
        setDeleting(messageId);
        setError(null);
        try {
            // Appel API pour supprimer
            await api.delete(`/admin/messages/${messageId}`);

            setMessages(prev => prev.filter(m => m.id !== messageId));
        } catch (err: any) {
            console.error("Erreur:", err);
            setError(err.response?.data?.message || "Erreur lors de la suppression");
        } finally {
            setDeleting(null);
        }
    };

    const filteredMessages = messages.filter(msg => {
        if (searchTerm && !msg.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !msg.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !msg.subject?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (statusFilter === 'read' && !msg.is_read) return false;
        if (statusFilter === 'unread' && msg.is_read) return false;
        return true;
    });

    const stats = {
        total: messages.length,
        unread: messages.filter(m => !m.is_read).length,
        read: messages.filter(m => m.is_read).length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des messages...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Gestion des messages
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black italic uppercase text-slate-900 tracking-tighter">
                        Messages
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Consultez et gérez les messages de contact</p>
                </div>
                <button
                    onClick={fetchMessages}
                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg"
                >
                    <RefreshCw size={14} /> Rafraîchir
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

            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                            <p className="text-[9px] text-slate-400 uppercase tracking-wider">Total messages</p>
                        </div>
                        <Inbox size={28} className="text-blue-500" />
                    </div>
                </div>
                <div className="bg-yellow-50 rounded-2xl p-5 shadow-sm border border-yellow-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-yellow-700">{stats.unread}</p>
                            <p className="text-[9px] text-yellow-600 uppercase tracking-wider">Non lus</p>
                        </div>
                        <Mail size={28} className="text-yellow-600" />
                    </div>
                </div>
                <div className="bg-green-50 rounded-2xl p-5 shadow-sm border border-green-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-green-700">{stats.read}</p>
                            <p className="text-[9px] text-green-600 uppercase tracking-wider">Lus</p>
                        </div>
                        <CheckCircle size={28} className="text-green-600" />
                    </div>
                </div>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom, email ou sujet..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les messages</option>
                        <option value="unread">Non lus</option>
                        <option value="read">Lus</option>
                    </select>
                </div>
            </div>

            {/* Liste des messages */}
            {filteredMessages.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 text-center py-16">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail size={32} className="text-gray-300" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun message</h3>
                    <p className="text-gray-500 text-sm">Aucun message ne correspond à vos critères</p>
                </div>
            ) : (
                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50/80 border-b border-slate-100">
                                <tr className="text-left">
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Expéditeur</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider">Sujet</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Statut</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-center">Date</th>
                                    <th className="px-6 py-4 text-[9px] font-black uppercase text-slate-400 tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredMessages.map((message) => (
                                    <tr
                                        key={message.id}
                                        className={`group hover:bg-slate-50/50 transition-all cursor-pointer ${!message.is_read ? 'bg-blue-50/20' : ''}`}
                                        onClick={() => router.push(`/admin/messages/${message.id}`)}
                                    >
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${!message.is_read ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                                    {message.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 text-sm">{message.name}</p>
                                                    <p className="text-[9px] text-slate-400">{message.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div>
                                                <p className={`font-medium text-slate-800 ${!message.is_read ? 'font-bold' : ''}`}>
                                                    {message.subject || `Message de ${message.name}`}
                                                </p>
                                                <p className="text-[10px] text-slate-400 line-clamp-1 mt-1">
                                                    {message.message.substring(0, 80)}...
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {!message.is_read ? (
                                                <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[9px] font-bold w-fit mx-auto">
                                                    <Clock size={10} /> Non lu
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-[9px] font-bold w-fit mx-auto">
                                                    <CheckCircle size={10} /> Lu
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5 text-center text-[10px] text-slate-500">
                                            {formatDate(message.created_at)}
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                                {!message.is_read && (
                                                    <button
                                                        onClick={() => handleMarkAsRead(message.id)}
                                                        disabled={updatingRead === message.id}
                                                        className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition shadow-sm disabled:opacity-50"
                                                        title="Marquer comme lu"
                                                    >
                                                        {updatingRead === message.id ? (
                                                            <Loader2 size={14} className="animate-spin" />
                                                        ) : (
                                                            <CheckCircle size={14} />
                                                        )}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => router.push(`/admin/messages/${message.id}`)}
                                                    className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition shadow-sm"
                                                    title="Voir le détail"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(message.id)}
                                                    disabled={deleting === message.id}
                                                    className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition shadow-sm disabled:opacity-50"
                                                    title="Supprimer"
                                                >
                                                    {deleting === message.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                            {filteredMessages.length} message(s) sur {messages.length}
                        </p>
                        <button
                            onClick={fetchMessages}
                            className="flex items-center gap-2 text-[9px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-wider"
                        >
                            Rafraîchir <RefreshCw size={10} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}