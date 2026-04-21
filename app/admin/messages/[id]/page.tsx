"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ArrowLeft, Mail, User, Calendar, CheckCircle,
    Reply, Trash2, Loader2, AlertCircle, Sparkles,
    MailCheck, Send, X, Phone, MapPin, Briefcase
} from 'lucide-react';
import { contactAPI } from '@/lib/api';
import { formatDate, formatDateTime } from '@/utils/format';

interface MessageDetails {
    id: number;
    name: string;
    email: string;
    phone?: string;
    message: string;
    subject?: string;
    is_read: boolean;
    created_at: string;
}

export default function AdminMessageDetailPage() {
    const router = useRouter();
    const params = useParams();
    const messageId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<MessageDetails | null>(null);
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [replyMessage, setReplyMessage] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [replySuccess, setReplySuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchMessageDetails();
    }, [messageId]);

    const fetchMessageDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            // TODO: Remplacer par l'appel API réel
            // const response = await contactAPI.getMessageById(messageId);
            // setMessage(response.data);

            // Données mockées pour le développement
            const mockMessage: MessageDetails = {
                id: parseInt(messageId),
                name: "Jean Rakoto",
                email: "jean.rakoto@email.mg",
                phone: "034 12 345 67",
                subject: "Problème technique CV",
                message: `Bonjour,

Je rencontre un problème technique sur la plateforme. Je n'arrive pas à télécharger mon CV au format PDF. J'ai essayé plusieurs fois mais le chargement reste bloqué.

Pouvez-vous m'aider à résoudre ce problème ? J'aimerais postuler à plusieurs offres mais mon CV est essentiel.

Merci d'avance pour votre aide.

Cordialement,
Jean Rakoto`,
                is_read: false,
                created_at: new Date().toISOString()
            };
            setMessage(mockMessage);

            // Marquer comme lu
            if (!mockMessage.is_read) {
                await markAsRead(mockMessage.id);
            }
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger le message");
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: number) => {
        try {
            // TODO: Appel API pour marquer comme lu
            // await contactAPI.markAsRead(id);
            setMessage(prev => prev ? { ...prev, is_read: true } : null);
        } catch (err) {
            console.error("Erreur:", err);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) return;

        setUpdating(true);
        try {
            // TODO: Appel API pour supprimer
            // await contactAPI.deleteMessage(messageId);
            router.push('/admin/messages');
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de la suppression");
        } finally {
            setUpdating(false);
        }
    };

    const handleSendReply = async () => {
        if (!replyMessage.trim()) {
            setError("Veuillez saisir un message de réponse");
            return;
        }

        setSendingReply(true);
        setError(null);
        try {
            // TODO: Appel API pour envoyer la réponse
            // await contactAPI.replyToMessage(messageId, { message: replyMessage });

            setReplySuccess("✅ Réponse envoyée avec succès !");
            setReplyMessage('');
            setTimeout(() => {
                setShowReplyForm(false);
                setReplySuccess(null);
            }, 2000);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de l'envoi de la réponse");
        } finally {
            setSendingReply(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du message...</p>
                </div>
            </div>
        );
    }

    if (error || !message) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center max-w-md">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Erreur</h2>
                    <p className="text-gray-500">{error || "Message non trouvé"}</p>
                    <button onClick={() => router.push('/admin/messages')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">
                        Retour aux messages
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <button
                        onClick={() => router.push('/admin/messages')}
                        className="flex items-center gap-2 text-slate-400 hover:text-slate-600 text-[10px] font-black uppercase tracking-widest mb-4 transition"
                    >
                        <ArrowLeft size={14} /> Retour aux messages
                    </button>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-green-500 rounded-xl text-white text-[8px] font-bold uppercase tracking-wider shadow-md mb-3">
                        <Sparkles size={10} /> Détail du message
                    </div>
                    <h1 className="text-2xl md:text-3xl font-black italic uppercase text-slate-900 tracking-tighter">
                        {message.subject || `Message de ${message.name}`}
                    </h1>
                    <div className="flex flex-wrap gap-3 mt-3">
                        <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-bold ${!message.is_read ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                            {!message.is_read ? <Mail size={12} /> : <CheckCircle size={12} />}
                            {!message.is_read ? 'Non lu' : 'Lu'}
                        </span>
                        <span className="flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[9px] font-bold">
                            <Calendar size={12} /> {formatDateTime(message.created_at)}
                        </span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowReplyForm(true)}
                        className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg"
                    >
                        <Reply size={14} /> Répondre
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={updating}
                        className="flex items-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg disabled:opacity-50"
                    >
                        {updating ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        Supprimer
                    </button>
                </div>
            </div>

            {/* Message */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                {/* En-tête expéditeur */}
                <div className="p-6 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                            {message.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900">{message.name}</h2>
                            <div className="flex flex-wrap gap-3 mt-1 text-sm text-slate-500">
                                <span className="flex items-center gap-1">
                                    <Mail size={14} className="text-blue-500" /> {message.email}
                                </span>
                                {message.phone && (
                                    <span className="flex items-center gap-1">
                                        <span>📞</span> {message.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Corps du message */}
                <div className="p-8">
                    <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                        <Mail size={12} /> Message
                    </h3>
                    <div className="bg-slate-50 rounded-2xl p-6 whitespace-pre-wrap text-slate-700 leading-relaxed">
                        {message.message}
                    </div>
                </div>

                {/* Métadonnées */}
                <div className="p-6 bg-slate-50 border-t border-slate-100">
                    <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3">Informations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-[9px] font-bold text-slate-400">ID du message</p>
                            <p className="text-slate-800 font-mono">#{message.id}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400">Date d'envoi</p>
                            <p className="text-slate-800">{formatDateTime(message.created_at)}</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-slate-400">Statut</p>
                            <p className="text-slate-800">{!message.is_read ? 'Non lu' : 'Lu le ' + formatDate(message.created_at)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulaire de réponse */}
            {showReplyForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Reply size={20} className="text-blue-600" />
                                <h2 className="text-xl font-bold text-gray-900">Répondre à {message.name}</h2>
                            </div>
                            <button onClick={() => setShowReplyForm(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            {replySuccess && (
                                <div className="p-3 bg-green-50 rounded-xl text-green-600 text-sm flex items-center gap-2">
                                    <CheckCircle size={16} /> {replySuccess}
                                </div>
                            )}
                            {error && (
                                <div className="p-3 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                                    <AlertCircle size={16} /> {error}
                                </div>
                            )}

                            <div className="bg-slate-50 rounded-xl p-4">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">À :</p>
                                <p className="text-slate-800 font-medium">{message.name} &lt;{message.email}&gt;</p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-2">Votre réponse</label>
                                <textarea
                                    rows={6}
                                    value={replyMessage}
                                    onChange={(e) => setReplyMessage(e.target.value)}
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    placeholder="Écrivez votre réponse ici..."
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowReplyForm(false)}
                                    className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleSendReply}
                                    disabled={sendingReply}
                                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {sendingReply ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                    {sendingReply ? 'Envoi...' : 'Envoyer la réponse'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}