"use client";

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft, Save, Image as ImageIcon,
    MapPin, Calendar, Clock, Users, Check, X,
    Loader2, AlertCircle, Sparkles, Tag, Mail, Phone
} from 'lucide-react';
import { eventsAPI } from '@/lib/api';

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
}

export default function CreateEventPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<EventFormData>({
        title: '',
        description: '',
        location: '',
        date: '',
        time: '',
        type: 'salon',
        organizer: 'Bongolava Jobs',
        max_participants: '',
        require_approval: false,
        contact_email: '',
        contact_phone: ''
    });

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

        setLoading(true);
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

            await eventsAPI.create(submitData);
            setSuccess("✅ Événement créé avec succès !");

            setTimeout(() => {
                router.push('/admin/evenements');
            }, 2000);
        } catch (err: any) {
            console.error("Erreur:", err);
            const errorMsg = err.response?.data?.message || "Erreur lors de la création de l'événement";
            setError(errorMsg);
        } finally {
            setLoading(false);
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
        // await eventsAPI.uploadImage(formData);

        setUploadingImage(false);
    };

    const eventTypes = [
        { value: 'salon', label: 'Salon de l\'emploi', icon: '🎪' },
        { value: 'formation', label: 'Formation', icon: '📚' },
        { value: 'atelier', label: 'Atelier', icon: '🔧' },
        { value: 'forum', label: 'Forum', icon: '💬' }
    ];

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
                        <h2 className="font-black italic uppercase text-slate-900 text-sm">Nouvel Événement</h2>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="bg-gradient-to-r from-blue-600 to-green-500 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-600/20 hover:opacity-90 transition disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {loading ? 'Publication...' : 'Publier l\'événement'}
                    </button>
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

                {/* CONFIGURATION DE BASE */}
                <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Titre de l'événement <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="ex: Grand Salon de l'Emploi 2026"
                            className="w-full text-2xl font-black italic uppercase text-slate-900 border-b-2 border-slate-200 focus:border-blue-600 outline-none pb-3 transition-all placeholder:text-slate-200"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <MapPin size={14} /> Lieu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="Ville, Salle, Adresse..."
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Tag size={14} /> Type d'événement
                            </label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                            >
                                {eventTypes.map(type => (
                                    <option key={type.value} value={type.value}>
                                        {type.icon} {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Calendar size={14} /> Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Clock size={14} /> Heure <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="time"
                                value={formData.time}
                                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Description détaillée <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            rows={6}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 font-medium text-slate-600 outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                            placeholder="Expliquez le but de l'événement, le programme, les intervenants..."
                        />
                        <p className="text-right text-[9px] text-slate-400">
                            {formData.description.length} caractères
                        </p>
                    </div>
                </div>

                {/* GESTION DES PLACES & LOGISTIQUE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-5">
                        <h3 className="font-black italic uppercase text-lg flex items-center gap-2">
                            <Users size={18} className="text-blue-400" /> Capacité
                        </h3>
                        <div className="space-y-3">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Nombre de places maximum
                            </label>
                            <input
                                type="number"
                                value={formData.max_participants}
                                onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                                className="w-full bg-white/10 border border-white/10 p-4 rounded-2xl font-black text-xl outline-none focus:border-blue-400"
                                placeholder="Illimité"
                            />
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
                            <Mail size={18} className="text-blue-600" /> Contact
                        </h3>
                        <div className="space-y-3">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Email de contact
                            </label>
                            <input
                                type="email"
                                value={formData.contact_email}
                                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="contact@evenement.mg"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Téléphone de contact
                            </label>
                            <input
                                type="tel"
                                value={formData.contact_phone}
                                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="034 00 000 00"
                            />
                        </div>
                    </div>
                </div>

                {/* IMAGE DE COUVERTURE */}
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
                                {uploadingImage ? 'Upload en cours...' : 'Image de couverture (optionnel)'}
                            </p>
                            <p className="text-[8px] text-slate-300 mt-1">JPG, PNG - Max 2MB</p>
                        </div>
                    )}
                </div>

                {/* Organisateur */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Organisateur
                        </label>
                        <input
                            type="text"
                            value={formData.organizer}
                            onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                            placeholder="Nom de l'organisateur"
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}