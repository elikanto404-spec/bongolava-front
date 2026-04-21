"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Check, X, ArrowLeft, Building2, MapPin,
    Calendar, Briefcase, FileText, User2, Download, ShieldAlert,
    Loader2, AlertCircle, Mail, Phone, Globe, Clock
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { formatDate } from '@/utils/format';

interface JobDetails {
    id: number;
    title: string;
    description: string;
    location: string;
    contract_type: string;
    salary: string;
    salary_min: string;
    salary_max: string;
    company_name: string;
    company_logo: string | null;
    recruiter_name: string;
    recruiter_email: string;
    recruiter_phone: string | null;
    recruiter_website: string | null;
    created_at: string;
    deadline: string | null;
    is_urgent: boolean;
    is_remote: boolean;
    tags: string | null;
    benefits: string | null;
    experience_level: string;
    education_level: string;
    positions_count: number;
}

export default function ModerationDetailPage() {
    const router = useRouter();
    const params = useParams();
    const jobId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [job, setJob] = useState<JobDetails | null>(null);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        fetchJobDetails();
    }, [jobId]);

    const fetchJobDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            // TODO: Remplacer par l'appel API réel
            // const response = await jobsAPI.getById(jobId);
            // setJob(response.data);

            // Données mockées pour le développement
            const mockJob: JobDetails = {
                id: parseInt(jobId),
                title: "Directeur d'Exploitation",
                description: `Nous recherchons un Directeur d'Exploitation expérimenté pour superviser nos activités avicoles en pleine expansion.

Missions principales :
• Gestion opérationnelle du site de production (10 hectares)
• Management d'une équipe pluridisciplinaire de 50 agents
• Garant de la biosécurité et des normes sanitaires internationales
• Optimisation des coûts de production et reporting mensuel à la direction générale`,
                location: "Tsiroanomandidy, Bongolava",
                contract_type: "CDI",
                salary: "2.500.000 Ar - 3.500.000 Ar",
                salary_min: "2500000",
                salary_max: "3500000",
                company_name: "Ferme Avicole Tsiro",
                company_logo: null,
                recruiter_name: "Jean Rakoto",
                recruiter_email: "recrutement@fermetsiro.mg",
                recruiter_phone: "+261 34 12 345 67",
                recruiter_website: "https://fermetsiro.mg",
                created_at: new Date().toISOString(),
                deadline: "2026-05-30",
                is_urgent: true,
                is_remote: false,
                tags: "Agriculture, Management, Production",
                benefits: "• Tickets restaurant\n• Mutuelle santé\n• Logement de fonction",
                experience_level: "Senior",
                education_level: "Bac+5",
                positions_count: 1
            };

            setJob(mockJob);
        } catch (err) {
            console.error("Erreur:", err);
            setError("Impossible de charger les détails de l'offre");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        setProcessing(true);
        try {
            // TODO: Appel API pour approuver l'offre
            // await jobsAPI.approveJob(jobId);

            // Redirection vers la page de modération
            router.push('/admin/moderation');
        } catch (err) {
            console.error("Erreur lors de l'approbation:", err);
            setError("Erreur lors de l'approbation");
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            setError("Veuillez indiquer une raison du refus");
            return;
        }

        setProcessing(true);
        try {
            // TODO: Appel API pour refuser l'offre
            // await jobsAPI.rejectJob(jobId, rejectionReason);

            // Redirection vers la page de modération
            router.push('/admin/moderation');
        } catch (err) {
            console.error("Erreur lors du refus:", err);
            setError("Erreur lors du refus");
        } finally {
            setProcessing(false);
        }
    };

    const getContractBadge = (type: string) => {
        const badges: Record<string, string> = {
            'CDI': 'bg-green-100 text-green-700',
            'CDD': 'bg-blue-100 text-blue-700',
            'stage': 'bg-purple-100 text-purple-700',
            'freelance': 'bg-orange-100 text-orange-700'
        };
        return badges[type] || 'bg-gray-100 text-gray-700';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des détails...</p>
                </div>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Erreur</h2>
                    <p className="text-gray-500">{error || "Offre non trouvée"}</p>
                    <button
                        onClick={() => router.push('/admin/moderation')}
                        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold"
                    >
                        Retour à la modération
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-40">
            {/* TOP NAV SÉCURISÉE */}
            <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100 px-8 py-5">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-all font-black text-[10px] uppercase tracking-widest group"
                    >
                        <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-slate-200 transition-colors">
                            <ArrowLeft size={14} />
                        </div>
                        Retour au centre de validation
                    </button>
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-2 text-[10px] font-black uppercase bg-red-50 text-red-600 px-4 py-2 rounded-xl border border-red-100">
                            <ShieldAlert size={14} /> Examen de l'élément #{job.id}
                        </span>
                    </div>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* COLONNE GAUCHE : CONTENU PRINCIPAL */}
                    <div className="lg:col-span-2 space-y-10">

                        {/* CARTE TITRE */}
                        <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-bl-[5rem] -mr-10 -mt-10" />

                            <div className="relative z-10 space-y-6">
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-4 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                                        Annonce d'emploi
                                    </span>
                                    {job.is_urgent && (
                                        <span className="px-4 py-1.5 bg-orange-500 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                                            Urgent
                                        </span>
                                    )}
                                    <span className={`px-4 py-1.5 ${getContractBadge(job.contract_type)} text-[9px] font-black uppercase tracking-[0.2em] rounded-full`}>
                                        {job.contract_type}
                                    </span>
                                </div>
                                <h1 className="text-3xl md:text-5xl font-black italic text-slate-900 uppercase tracking-tighter leading-[1.1]">
                                    {job.title}
                                </h1>
                                <div className="flex flex-wrap gap-6 text-slate-400 font-bold text-xs uppercase tracking-wider">
                                    <span className="flex items-center gap-2"><Building2 size={16} className="text-blue-600" /> {job.company_name}</span>
                                    <span className="flex items-center gap-2"><MapPin size={16} className="text-blue-600" /> {job.location}</span>
                                    <span className="flex items-center gap-2"><Calendar size={16} className="text-blue-600" /> {formatDate(job.created_at)}</span>
                                </div>
                            </div>
                        </div>

                        {/* DESCRIPTIF */}
                        <section className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-4 flex items-center gap-2">
                                    <FileText size={14} /> Description du poste
                                </h3>
                                <p className="text-slate-600 text-base leading-relaxed whitespace-pre-line">
                                    {job.description}
                                </p>
                            </div>

                            {job.benefits && (
                                <>
                                    <hr className="border-slate-50" />
                                    <div>
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-4">Avantages</h3>
                                        <p className="text-slate-600 text-base leading-relaxed whitespace-pre-line">
                                            {job.benefits}
                                        </p>
                                    </div>
                                </>
                            )}

                            <hr className="border-slate-50" />

                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-6">Prérequis</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                        <span className="text-slate-700 font-bold text-sm">Expérience: {job.experience_level}</span>
                                    </div>
                                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                        <span className="text-slate-700 font-bold text-sm">Niveau d'étude: {job.education_level}</span>
                                    </div>
                                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                        <span className="text-slate-700 font-bold text-sm">Nombre de postes: {job.positions_count}</span>
                                    </div>
                                    {job.tags && (
                                        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                            <span className="text-slate-700 font-bold text-sm">Tags: {job.tags}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* COLONNE DROITE : METADONNÉES */}
                    <div className="space-y-8">
                        {/* Informations entreprise */}
                        <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl shadow-slate-900/20">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-blue-400 flex items-center gap-2">
                                <Building2 size={14} /> Entreprise
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase">Raison sociale</p>
                                    <p className="text-base font-bold">{job.company_name}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase">Recruteur</p>
                                    <p className="text-sm">{job.recruiter_name}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase">Email</p>
                                    <p className="text-sm flex items-center gap-2">
                                        <Mail size={12} /> {job.recruiter_email}
                                    </p>
                                </div>
                                {job.recruiter_phone && (
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase">Téléphone</p>
                                        <p className="text-sm flex items-center gap-2">
                                            <Phone size={12} /> {job.recruiter_phone}
                                        </p>
                                    </div>
                                )}
                                {job.recruiter_website && (
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase">Site web</p>
                                        <p className="text-sm flex items-center gap-2">
                                            <Globe size={12} /> {job.recruiter_website}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Informations financières */}
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-6 flex items-center gap-2">
                                <Briefcase size={14} /> Rémunération
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase">Salaire proposé</p>
                                    <p className="text-xl font-black text-green-600">{job.salary}</p>
                                </div>
                                {job.deadline && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                                            <Clock size={10} /> Date limite
                                        </p>
                                        <p className="text-sm font-bold text-orange-600">{formatDate(job.deadline)}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Documents à vérifier */}
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-6 flex items-center gap-2">
                                <FileText size={14} /> Documents
                            </h3>
                            <div className="space-y-3">
                                <button className="w-full bg-slate-50 hover:bg-slate-100 p-4 rounded-2xl flex items-center justify-between transition-all group">
                                    <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-blue-600">
                                        Certificat_Existence.pdf
                                    </span>
                                    <Download size={14} className="text-slate-400" />
                                </button>
                                <button className="w-full bg-slate-50 hover:bg-slate-100 p-4 rounded-2xl flex items-center justify-between transition-all group">
                                    <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-blue-600">
                                        Logo_Entreprise.png
                                    </span>
                                    <Download size={14} className="text-slate-400" />
                                </button>
                                <p className="text-[8px] text-slate-400 text-center mt-2">
                                    Les documents seront vérifiés par l'équipe
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* ACTION BAR FIXE */}
            <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl border-t border-slate-100 p-6 z-50">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-600/20">
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] leading-none mb-1">Status de l'examen</p>
                            <p className="text-sm font-black italic uppercase text-slate-900">En attente de verdict final</p>
                        </div>
                    </div>

                    <div className="flex gap-4 w-full md:w-auto">
                        <button
                            onClick={() => setShowRejectModal(true)}
                            disabled={processing}
                            className="flex-1 md:flex-none px-8 py-4 bg-white border-2 border-slate-200 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:border-red-600 hover:text-red-600 transition-all disabled:opacity-50"
                        >
                            <div className="flex items-center justify-center gap-2">
                                <X size={16} /> Rejeter l'annonce
                            </div>
                        </button>
                        <button
                            onClick={handleApprove}
                            disabled={processing}
                            className="flex-1 md:flex-none px-10 py-4 bg-green-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-green-600/40 hover:bg-green-700 transition-all hover:-translate-y-0.5 disabled:opacity-50"
                        >
                            <div className="flex items-center justify-center gap-2">
                                {processing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                Valider & Mettre en ligne
                            </div>
                        </button>
                    </div>
                </div>
            </footer>

            {/* Modal Rejet */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <X size={28} className="text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Refuser l'offre</h3>
                            <p className="text-gray-500 text-sm mt-2">
                                Veuillez indiquer la raison du refus
                            </p>
                        </div>
                        <textarea
                            rows={4}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500"
                            placeholder="Raison du refus..."
                        />
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectionReason('');
                                }}
                                className="flex-1 py-2 border border-gray-300 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={processing}
                                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {processing ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                                Confirmer le refus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}