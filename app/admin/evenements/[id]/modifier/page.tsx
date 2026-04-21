"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    ArrowLeft, Save, Image as ImageIcon, Trash2,
    MapPin, Calendar, Clock, Users, Check, X,
    Loader2, AlertCircle, Sparkles, Tag, Mail, Phone,
    Eye, Globe
} from 'lucide-react';
import { eventsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';

interface EventFormData {
    title: string;
    description: string;
    location: string;
    date: string;
    time: string;
    type: 'salon' | 'formation' | 'atelier' | 'forum';
    organizer: string;
    max_participants: string;
    require_approval: boolean;
    contact_email: string;
    contact_phone: string;
    image_url: string | null;
}

interface EventDetails extends EventFormData {
    id: number;
    current_participants: number;
    created_at: string;
}

export default function EditEventPage() {
    const router = useRouter();
    const params = useParams();
    const eventId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [event, setEvent] = useState<EventDetails | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<EventFormData>({
        title: '',
        description: '',
        location: '',
        date: '',
        time: '',
        type: 'salon',
        organizer: '',
        max_participants: '',
        require_approval: false,
        contact_email: '',
        contact_phone: '',
        image_url: null
    });

    useEffect(() => {
        fetchEventDetails();
    }, [eventId]);

    const fetchEventDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await eventsAPI.getById(eventId);
            const eventData = response.data;

            const eventDetails: EventDetails = {
                id: eventData.id,
                title: eventData.title,
                description: eventData.description,
                location: eventData.location,
                date: eventData.date,
                time: eventData.time,
                type: eventData.type,
                organizer: eventData.organizer,
                max_participants: eventData.max_participants?.toString() || '',
                require_approval: eventData.require_approval || false,
                contact_email: eventData.contact_email || '',
                contact_phone: eventData.contact_phone || '',
                image_url: eventData.image_url || null,
                current_participants: eventData.registrations?.length || 0,
                created_at: eventData.created_at
            };

            setEvent(eventDetails);
            setFormData({
                title: eventDetails.title,
                description: eventDetails.description,
                location: eventDetails.location,
                date: eventDetails.date,
                time: eventDetails.time,
                type: eventDetails.type,
                organizer: eventDetails.organizer,
                max_participants: eventDetails.max_participants,
                require_approval: eventDetails.require_approval,
                contact_email: eventDetails.contact_email,
                contact_phone: eventDetails.contact_phone,
                image_url: eventDetails.image_url
            });

            if (eventDetails.image_url) {
                setImagePreview(eventDetails.image_url);
            }
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger les détails de l'événement");

            // Données mockées pour le développement
            const mockEvent: EventDetails = {
                id: parseInt(eventId),
                title: "Foire de l'Emploi - Tsiroanomandidy",
                description: "La plus grande rencontre entre recruteurs et candidats de la région Bongolava. Venez rencontrer plus de 50 entreprises locales et postuler en direct !",
                location: "Hôtel de Ville, Tsiroanomandidy",
                date: "2026-05-15",
                time: "09:00",
                type: "salon",
                organizer: "Bongolava Jobs",
                max_participants: "200",
                require_approval: false,
                contact_email: "contact@bongolavajobs.mg",
                contact_phone: "034 49 000 00",
                image_url: null,
                current_participants: 120,
                created_at: "2026-03-01T00:00:00Z"
            };
            setEvent(mockEvent);
            setFormData({
                title: mockEvent.title,
                description: mockEvent.description,
                location: mockEvent.location,
                date: mockEvent.date,
                time: mockEvent.time,
                type: mockEvent.type,
                organizer: mockEvent.organizer,
                max_participants: mockEvent.max_participants,
                require_approval: mockEvent.require_approval,
                contact_email: mockEvent.contact_email,
                contact_phone: mockEvent.contact_phone,
                image_url: mockEvent.image_url
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.title.trim()) {
            setError("Le titre de l'événement est requis");
            return;
        }
        if (!formData.description.trim()) {
            setError("La description est requise");
            return;
        }
        if (!formData.location.trim()) {
            setError("Le lieu est requis");
            return;
        }
        if (!formData.date) {
            setError("La date est requise");
            return;
        }
        if (!formData.time) {
            setError("L'heure est requise");
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const submitData = {
                title: formData.title,
                description: formData.description,
                location: formData.location,
                date: formData.date,
                time: formData.time,
                type: formData.type,
                organizer: formData.organizer,
                max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
                require_approval: formData.require_approval,
                contact_email: formData.contact_email,
                contact_phone: formData.contact_phone
            };

            await eventsAPI.update(eventId, submitData);
            setSuccess("✅ Événement modifié avec succès !");

            setTimeout(() => {
                router.push('/admin/evenements');
            }, 2000);
        } catch (err: any) {
            console.error("Erreur:", err);
            const errorMsg = err.response?.data?.message || "Erreur lors de la modification de l'événement";
            setError(errorMsg);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await eventsAPI.delete(eventId);
            router.push('/admin/evenements');
        } catch (err) {
            console.error("Erreur:", err);
            setError("Erreur lors de la suppression");
            setDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError("Format d'image non supporté");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image trop volumineuse (max 2MB)");
            return;
        }

        setUploadingImage(true);

        // Preview locale
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(file);

        // TODO: Upload vers le backend
        // const formData = new FormData();
        // formData.append('image', file);
        // const response = await eventsAPI.uploadImage(eventId, formData);
        // setFormData(prev => ({ ...prev, image_url: response.data.url }));

        setUploadingImage(false);
    };

    const eventTypes = [
        { value: 'salon', label: 'Salon de l\'emploi', icon: '🎪', color: 'bg-blue-100 text-blue-700' },
        { value: 'formation', label: 'Formation', icon: '📚', color: 'bg-green-100 text-green-700' },
        { value: 'atelier', label: 'Atelier', icon: '🔧', color: 'bg-orange-100 text-orange-700' },
        { value: 'forum', label: 'Forum', icon: '💬', color: 'bg-purple-100 text-purple-700' }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement de l'événement...</p>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center max-w-md">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Événement non trouvé</h2>
                    <p className="text-gray-500">L'événement que vous cherchez n'existe pas</p>
                    <button onClick={() => router.push('/admin/evenements')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">
                        Retour aux événements
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* STICKY HEADER */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-slate-900 transition"
                    >
                        <ArrowLeft size={16} /> Retour
                    </button>
                    <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-blue-600" />
                        <h2 className="font-black italic uppercase text-slate-900 text-sm">Modifier l'événement</h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red-600/20 hover:bg-red-700 transition"
                        >
                            <Trash2 size={14} /> Supprimer
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={saving}
                            className="bg-gradient-to-r from-blue-600 to-green-500 text-white px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-600/20 hover:opacity-90 transition disabled:opacity-50"
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            {saving ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto p-6 space-y-6 mt-6">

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

                {/* Informations de base */}
                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-sm font-black italic uppercase text-slate-800 flex items-center gap-2">
                            <Sparkles size={16} className="text-blue-600" />
                            Informations générales
                        </h3>
                        <div className="flex items-center gap-2 text-[9px] text-slate-400">
                            <Eye size={10} /> {event.current_participants} inscriptions
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Titre de l'événement <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full text-xl font-black italic uppercase text-slate-900 border-b-2 border-slate-200 focus:border-blue-600 outline-none pb-2 mt-2 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                    <MapPin size={12} /> Lieu <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 mt-1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                    <Tag size={12} /> Type d'événement
                                </label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 mt-1"
                                >
                                    {eventTypes.map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.icon} {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                    <Calendar size={12} /> Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 mt-1"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                    <Clock size={12} /> Heure <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 mt-1"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Description détaillée <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                rows={6}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-medium text-slate-600 outline-none focus:ring-2 focus:ring-blue-500/20 resize-none mt-1"
                            />
                            <p className="text-right text-[9px] text-slate-400 mt-1">
                                {formData.description.length} caractères
                            </p>
                        </div>
                    </div>
                </div>

                {/* Capacité et contact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-5">
                        <h3 className="font-black italic uppercase text-lg flex items-center gap-2">
                            <Users size={18} className="text-blue-400" /> Capacité
                        </h3>
                        <div>
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Nombre de places maximum
                            </label>
                            <input
                                type="number"
                                value={formData.max_participants}
                                onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                                className="w-full bg-white/10 border border-white/10 p-3 rounded-xl font-black text-lg outline-none focus:border-blue-400 mt-1"
                                placeholder="Illimité"
                            />
                            <p className="text-[9px] text-slate-400 mt-1">
                                Actuellement: {event.current_participants} inscriptions
                            </p>
                        </div>
                        <label className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.require_approval}
                                onChange={(e) => setFormData({ ...formData, require_approval: e.target.checked })}
                                className="w-4 h-4 rounded-md accent-blue-500"
                            />
                            <span className="text-[10px] font-bold uppercase italic">Approbation manuelle des participants</span>
                        </label>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-5">
                        <h3 className="font-black italic uppercase text-lg flex items-center gap-2 text-slate-800">
                            <Globe size={18} className="text-blue-600" /> Contact
                        </h3>
                        <div>
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Email de contact
                            </label>
                            <div className="relative mt-1">
                                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    value={formData.contact_email}
                                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                    className="w-full pl-10 pr-4 p-3 bg-slate-50 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="contact@evenement.mg"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Téléphone de contact
                            </label>
                            <div className="relative mt-1">
                                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="tel"
                                    value={formData.contact_phone}
                                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                    className="w-full pl-10 pr-4 p-3 bg-slate-50 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="034 00 000 00"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Organisateur
                            </label>
                            <input
                                type="text"
                                value={formData.organizer}
                                onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 font-medium outline-none focus:ring-2 focus:ring-blue-500/20 mt-1"
                            />
                        </div>
                    </div>
                </div>

                {/* Image de couverture */}
                <div
                    onClick={() => imageInputRef.current?.click()}
                    className="bg-white p-8 rounded-3xl border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors cursor-pointer text-center"
                >
                    <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                    />
                    {imagePreview ? (
                        <div className="relative">
                            <img
                                src={imagePreview}
                                alt="Aperçu"
                                className="w-full h-48 object-cover rounded-2xl"
                            />
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setImagePreview(null);
                                    setFormData(prev => ({ ...prev, image_url: null }));
                                }}
                                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <div className="py-8">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto transition-all">
                                {uploadingImage ? (
                                    <Loader2 size={28} className="animate-spin text-blue-600" />
                                ) : (
                                    <ImageIcon size={28} />
                                )}
                            </div>
                            <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                {uploadingImage ? 'Upload en cours...' : 'Modifier l\'image de couverture'}
                            </p>
                            <p className="text-[8px] text-slate-300 mt-1">JPG, PNG - Max 2MB</p>
                        </div>
                    )}
                </div>

                {/* Lien vers les inscriptions */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800">Gestion des inscriptions</h3>
                            <p className="text-[9px] text-slate-400">Consultez et gérez les participants</p>
                        </div>
                        <button
                            onClick={() => router.push(`/admin/evenements/${eventId}/participants`)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold hover:bg-blue-700 transition"
                        >
                            <Users size={14} /> Voir les inscriptions ({event.current_participants})
                        </button>
                    </div>
                </div>
            </main>

            {/* Modal confirmation suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Trash2 size={28} className="text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Supprimer l'événement</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Êtes-vous sûr de vouloir supprimer <strong>{event.title}</strong> ?
                                Cette action est irréversible et supprimera toutes les inscriptions associées.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleDelete}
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