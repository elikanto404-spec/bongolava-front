"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft, Briefcase, MapPin, Clock, DollarSign,
    Mail, Phone, Save, Loader2, AlertCircle, CheckCircle2,
    Sparkles, Building2, Calendar, Users,
    Tag, Trash2, Eye, Cpu, Leaf, Factory, ShoppingBag, HeartHandshake
} from 'lucide-react';
import { jobsAPI } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';

interface JobFormData {
    title: string;
    description: string;
    location: string;
    contract_type: string;
    sector: string;
    profession: string;
    duration: string;
    salary: string;
    salary_min: string;
    salary_max: string;
    experience_level: string;
    education_level: string;
    positions_count: string;
    deadline: string;
    tags: string;
    benefits: string;
    contact_email: string;
    contact_phone: string;
    is_remote: boolean;
    is_urgent: boolean;
    status: string;
}

// Liste des secteurs d'activité
const SECTORS = [
    "Agriculture / Agroalimentaire",
    "BTP / Construction",
    "Services / Conseil",
    "Technologie / Informatique",
    "ONG / Humanitaire",
    "Commerce / Distribution",
    "Industrie / Manufacturing",
    "Transport / Logistique",
    "Finance / Banque",
    "Éducation / Formation",
    "Santé / Médical",
    "Hôtellerie / Tourisme",
    "Télécommunications",
    "Énergie / Environnement",
    "Artisanat / Production"
];

// Liste des métiers par secteur
const PROFESSIONS_BY_SECTOR: Record<string, string[]> = {
    "Technologie / Informatique": ["Développeur Full Stack", "Développeur Frontend", "Développeur Backend", "DevOps", "Data Analyst", "Chef de Projet IT", "UI/UX Designer", "Administrateur Système"],
    "Agriculture / Agroalimentaire": ["Technicien Agricole", "Ingénieur Agronome", "Responsable Production", "Qualiticien", "Commercial Agricole"],
    "BTP / Construction": ["Conducteur de Travaux", "Architecte", "Ingénieur Génie Civil", "Maçon", "Électricien", "Plombier"],
    "Services / Conseil": ["Consultant", "Auditeur", "Juriste", "Comptable", "Assistant de Direction"],
    "ONG / Humanitaire": ["Coordinateur Projet", "Chargé de Mission", "Responsable Terrain", "Community Manager"],
    "Finance / Banque": ["Analyste Financier", "Comptable", "Auditeur Financier", "Conseiller Clientèle"],
    "Santé / Médical": ["Infirmier", "Médecin", "Pharmacien", "Laborantin", "Aide-soignant"]
};

export default function EditJobPage() {
    const router = useRouter();
    const params = useParams();
    const jobId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [availableProfessions, setAvailableProfessions] = useState<string[]>([]);
    const [originalJob, setOriginalJob] = useState<any>(null);
    const [formData, setFormData] = useState<JobFormData>({
        title: '',
        description: '',
        location: '',
        contract_type: 'CDI',
        sector: '',
        profession: '',
        duration: '',
        salary: '',
        salary_min: '',
        salary_max: '',
        experience_level: 'débutant',
        education_level: '',
        positions_count: '1',
        deadline: '',
        tags: '',
        benefits: '',
        contact_email: '',
        contact_phone: '',
        is_remote: false,
        is_urgent: false,
        status: 'pending'
    });

    useEffect(() => {
        // Vérifier l'authentification
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }

        const user = getUser();
        if (user?.role !== 'recruiter') {
            router.push('/');
            return;
        }

        if (jobId) {
            fetchJob();
        }
    }, [router, jobId]);

    // Mettre à jour la liste des métiers quand le secteur change
    useEffect(() => {
        if (formData.sector && PROFESSIONS_BY_SECTOR[formData.sector]) {
            setAvailableProfessions(PROFESSIONS_BY_SECTOR[formData.sector]);
        } else {
            setAvailableProfessions([]);
        }
    }, [formData.sector]);

    const fetchJob = async () => {
        try {
            const response = await jobsAPI.getById(jobId);
            const job = response.data;
            setOriginalJob(job);

            // Extraire salary_min et salary_max si présents
            let salaryMin = job.salary_min || '';
            let salaryMax = job.salary_max || '';

            // Si pas de salary_min/max mais un salary string, essayer d'extraire
            if (!salaryMin && job.salary) {
                const salaryMatch = job.salary.match(/(\d+)\s*-\s*(\d+)/);
                if (salaryMatch) {
                    salaryMin = salaryMatch[1];
                    salaryMax = salaryMatch[2];
                }
            }

            setFormData({
                title: job.title || '',
                description: job.description || '',
                location: job.location || '',
                contract_type: job.contract_type || 'CDI',
                sector: job.sector || '',
                profession: job.profession || '',
                duration: job.duration || '',
                salary: job.salary || '',
                salary_min: salaryMin,
                salary_max: salaryMax,
                experience_level: job.experience_level || 'débutant',
                education_level: job.education_level || '',
                positions_count: job.positions_count?.toString() || '1',
                deadline: job.deadline || '',
                tags: job.tags || '',
                benefits: job.benefits || '',
                contact_email: job.contact_email || '',
                contact_phone: job.contact_phone || '',
                is_remote: job.is_remote || false,
                is_urgent: job.is_urgent || false,
                status: job.status || 'pending'
            });

            setError(null);
        } catch (err: any) {
            console.error("Erreur:", err);
            if (err.response?.status === 404) {
                setError("Offre d'emploi non trouvée");
            } else {
                setError("Impossible de charger l'offre");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        // Validation
        if (!formData.title.trim()) {
            setError("Le titre du poste est requis");
            setSaving(false);
            return;
        }
        if (!formData.description.trim()) {
            setError("La description est requise");
            setSaving(false);
            return;
        }
        if (!formData.location.trim()) {
            setError("La localisation est requise");
            setSaving(false);
            return;
        }
        if (!formData.contact_email.trim()) {
            setError("L'email de contact est requis");
            setSaving(false);
            return;
        }

        // Construction du salaire
        let salaryValue = formData.salary;
        if (formData.salary_min && formData.salary_max) {
            salaryValue = `${formData.salary_min} - ${formData.salary_max} Ar`;
        } else if (formData.salary_min) {
            salaryValue = `${formData.salary_min} Ar`;
        }

        const submitData = {
            title: formData.title,
            description: formData.description,
            location: formData.location,
            contract_type: formData.contract_type,
            sector: formData.sector || null,
            profession: formData.profession || null,
            duration: formData.duration || null,
            salary: salaryValue,
            salary_min: formData.salary_min || null,
            salary_max: formData.salary_max || null,
            experience_level: formData.experience_level,
            education_level: formData.education_level || null,
            positions_count: parseInt(formData.positions_count) || 1,
            deadline: formData.deadline || null,
            tags: formData.tags || null,
            benefits: formData.benefits || null,
            contact_email: formData.contact_email,
            contact_phone: formData.contact_phone || null,
            is_remote: formData.is_remote,
            is_urgent: formData.is_urgent
        };

        try {
            await jobsAPI.update(jobId, submitData);
            setSuccess("✅ Offre modifiée avec succès !");
            setTimeout(() => router.push('/recruteur'), 2000);
        } catch (err: any) {
            console.error("Erreur:", err);
            if (err.response?.data?.errors) {
                const apiErrors = err.response.data.errors;
                const firstErrorKey = Object.keys(apiErrors)[0];
                const firstErrorMessage = apiErrors[firstErrorKey]?.[0];
                setError(firstErrorMessage || "Erreur lors de la modification");
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Erreur lors de la modification de l'offre");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('⚠️ Êtes-vous sûr de vouloir supprimer cette offre ? Cette action est irréversible.')) {
            return;
        }

        setSaving(true);
        try {
            await jobsAPI.delete(jobId);
            router.push('/recruteur');
        } catch (err: any) {
            console.error("Erreur:", err);
            setError("Erreur lors de la suppression");
            setSaving(false);
        }
    };

    const getStatusBadge = () => {
        const status = formData.status;
        if (status === 'active') {
            return { color: 'bg-green-100 text-green-700', label: '✅ Active' };
        } else if (status === 'pending') {
            return { color: 'bg-yellow-100 text-yellow-700', label: '⏳ En attente de validation' };
        } else if (status === 'expired') {
            return { color: 'bg-gray-100 text-gray-500', label: '📅 Expirée' };
        } else if (status === 'rejected') {
            return { color: 'bg-red-100 text-red-700', label: '❌ Refusée' };
        }
        return { color: 'bg-gray-100 text-gray-500', label: status };
    };

    const statusBadge = getStatusBadge();

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500">Chargement de l'offre...</p>
                </div>
            </div>
        );
    }

    const isReadOnly = formData.status === 'pending' || formData.status === 'rejected';

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/recruteur" className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-4 transition">
                        <ArrowLeft size={18} /> Retour au tableau de bord
                    </Link>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                                <Sparkles size={12} /> Modifier l'offre
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                {formData.title || "Modifier l'offre"}
                            </h1>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${statusBadge.color}`}>
                                    {statusBadge.label}
                                </span>
                                {formData.status === 'pending' && (
                                    <span className="text-xs text-amber-600">
                                        ⚠️ Offre en cours de validation - modifications limitées
                                    </span>
                                )}
                                {formData.status === 'rejected' && (
                                    <span className="text-xs text-red-600">
                                        ❌ Cette offre a été refusée
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Link href={`/jobs/${jobId}`} target="_blank">
                                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-gray-600 text-sm font-bold hover:bg-gray-50 transition">
                                    <Eye size={16} /> Voir l'offre
                                </button>
                            </Link>
                            {!isReadOnly && (
                                <button
                                    onClick={handleDelete}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition disabled:opacity-50"
                                >
                                    <Trash2 size={16} /> Supprimer
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600 text-sm flex items-center gap-2">
                        <AlertCircle size={18} /> {error}
                        <button onClick={() => setError(null)} className="ml-auto">
                            ✕
                        </button>
                    </div>
                )}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 rounded-xl text-green-600 text-sm flex items-center gap-2">
                        <CheckCircle2 size={18} /> {success}
                    </div>
                )}

                {/* Formulaire */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6">
                    {/* Titre */}
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Titre du poste <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                required
                                disabled={isReadOnly}
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className={`w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                placeholder="Ex: Développeur Full Stack"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Description détaillée <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            required
                            disabled={isReadOnly}
                            rows={6}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={`w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                            placeholder="Décrivez le poste, les missions quotidiennes, le profil recherché..."
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            {formData.description.length} caractères
                        </p>
                    </div>

                    {/* 3 COLONNES */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Colonne 1 */}
                        <div className="space-y-4">
                            <div className="border-b border-gray-200 pb-2">
                                <h2 className="text-md font-bold text-gray-900 flex items-center gap-2">
                                    <Briefcase size={18} className="text-blue-600" />
                                    Infos générales
                                </h2>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">
                                    Localisation <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        required
                                        disabled={isReadOnly}
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                        placeholder="Tsiroanomandidy, Bongolava"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">
                                    Type de contrat <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    disabled={isReadOnly}
                                    value={formData.contract_type}
                                    onChange={(e) => setFormData({ ...formData, contract_type: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                >
                                    <option value="CDI">CDI</option>
                                    <option value="CDD">CDD</option>
                                    <option value="stage">Stage</option>
                                    <option value="freelance">Freelance</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Secteur d'activité</label>
                                <select
                                    disabled={isReadOnly}
                                    value={formData.sector}
                                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                >
                                    <option value="">Non spécifié</option>
                                    {SECTORS.map(sector => (
                                        <option key={sector} value={sector}>{sector}</option>
                                    ))}
                                </select>
                            </div>

                            {formData.sector && (
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 block mb-1">Métier</label>
                                    <select
                                        disabled={isReadOnly}
                                        value={formData.profession}
                                        onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                                        className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    >
                                        <option value="">Sélectionner un métier</option>
                                        {availableProfessions.map(prof => (
                                            <option key={prof} value={prof}>{prof}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Durée</label>
                                <div className="relative">
                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        disabled={isReadOnly}
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                        placeholder="6 mois, Permanent..."
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Nombre de postes</label>
                                <div className="relative">
                                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="number"
                                        min="1"
                                        disabled={isReadOnly}
                                        value={formData.positions_count}
                                        onChange={(e) => setFormData({ ...formData, positions_count: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Colonne 2 */}
                        <div className="space-y-4">
                            <div className="border-b border-gray-200 pb-2">
                                <h2 className="text-md font-bold text-gray-900 flex items-center gap-2">
                                    <DollarSign size={18} className="text-green-600" />
                                    Rémunération & Profil
                                </h2>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Salaire min (Ar)</label>
                                <input
                                    type="number"
                                    disabled={isReadOnly}
                                    value={formData.salary_min}
                                    onChange={(e) => setFormData({ ...formData, salary_min: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    placeholder="300 000"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Salaire max (Ar)</label>
                                <input
                                    type="number"
                                    disabled={isReadOnly}
                                    value={formData.salary_max}
                                    onChange={(e) => setFormData({ ...formData, salary_max: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    placeholder="500 000"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">
                                    Niveau d'expérience <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    disabled={isReadOnly}
                                    value={formData.experience_level}
                                    onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                >
                                    <option value="débutant">Débutant (0-1 an)</option>
                                    <option value="junior">Junior (1-3 ans)</option>
                                    <option value="confirmé">Confirmé (3-5 ans)</option>
                                    <option value="senior">Senior (5-8 ans)</option>
                                    <option value="expert">Expert (8+ ans)</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Niveau d'étude</label>
                                <select
                                    disabled={isReadOnly}
                                    value={formData.education_level}
                                    onChange={(e) => setFormData({ ...formData, education_level: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                >
                                    <option value="">Non spécifié</option>
                                    <option value="CEP">CEP</option>
                                    <option value="BEPC">BEPC</option>
                                    <option value="BAC">BAC</option>
                                    <option value="BTS">BTS/DTS</option>
                                    <option value="LICENCE">Licence</option>
                                    <option value="MASTER">Master</option>
                                    <option value="DOCTORAT">Doctorat</option>
                                </select>
                            </div>
                        </div>

                        {/* Colonne 3 */}
                        <div className="space-y-4">
                            <div className="border-b border-gray-200 pb-2">
                                <h2 className="text-md font-bold text-gray-900 flex items-center gap-2">
                                    <Tag size={18} className="text-purple-600" />
                                    Détails & Contact
                                </h2>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Tags (séparés par virgules)</label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        disabled={isReadOnly}
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                        placeholder="PHP, Laravel, React, MySQL"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Avantages</label>
                                <textarea
                                    rows={2}
                                    disabled={isReadOnly}
                                    value={formData.benefits}
                                    onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 resize-none ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    placeholder="• Tickets restaurant&#10;• Mutuelle santé"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Date limite</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="date"
                                        disabled={isReadOnly}
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">
                                    Email de contact <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="email"
                                        required
                                        disabled={isReadOnly}
                                        value={formData.contact_email}
                                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                        placeholder="recrutement@entreprise.mg"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Téléphone de contact</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="tel"
                                        disabled={isReadOnly}
                                        value={formData.contact_phone}
                                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                        className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 ${isReadOnly ? 'opacity-70 bg-gray-50' : ''}`}
                                        placeholder="034 00 000 00"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Options */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="flex flex-wrap gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    disabled={isReadOnly}
                                    checked={formData.is_remote}
                                    onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                                />
                                <span className="text-sm text-gray-700">🏠 Télétravail possible</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    disabled={isReadOnly}
                                    checked={formData.is_urgent}
                                    onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-50"
                                />
                                <span className="text-sm text-gray-700">⚡ Offre urgente</span>
                            </label>
                        </div>
                    </div>

                    {/* Message si offre refusée */}
                    {formData.status === 'rejected' && originalJob?.rejection_reason && (
                        <div className="mt-4 p-4 bg-red-50 rounded-xl">
                            <p className="text-sm font-bold text-red-700 mb-1">Motif du refus :</p>
                            <p className="text-sm text-red-600">{originalJob.rejection_reason}</p>
                        </div>
                    )}

                    {/* Boutons */}
                    <div className="flex gap-3 mt-6">
                        <Link href="/recruteur" className="flex-1">
                            <button
                                type="button"
                                className="w-full py-3 border border-gray-300 rounded-xl text-gray-600 font-bold text-sm hover:bg-gray-50 transition"
                            >
                                Annuler
                            </button>
                        </Link>
                        {!isReadOnly && (
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                            >
                                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </main>
    );
}