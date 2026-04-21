"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft, Briefcase, MapPin, Clock, DollarSign,
    Mail, Phone, Save, Loader2, AlertCircle, CheckCircle2,
    Sparkles, Building2, FileText, Calendar, Users,
    Tag, Gift, TrendingUp, Eye, Heart, Share2, Zap,
    Cpu, Leaf, Factory, ShoppingBag, HeartHandshake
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

// Liste des métiers par secteur (exemples)
const PROFESSIONS_BY_SECTOR: Record<string, string[]> = {
    "Technologie / Informatique": ["Développeur Full Stack", "Développeur Frontend", "Développeur Backend", "DevOps", "Data Analyst", "Chef de Projet IT", "UI/UX Designer", "Administrateur Système"],
    "Agriculture / Agroalimentaire": ["Technicien Agricole", "Ingénieur Agronome", "Responsable Production", "Qualiticien", "Commercial Agricole"],
    "BTP / Construction": ["Conducteur de Travaux", "Architecte", "Ingénieur Génie Civil", "Maçon", "Électricien", "Plombier"],
    "Services / Conseil": ["Consultant", "Auditeur", "Juriste", "Comptable", "Assistant de Direction"],
    "ONG / Humanitaire": ["Coordinateur Projet", "Chargé de Mission", "Responsable Terrain", "Community Manager"],
    "Finance / Banque": ["Analyste Financier", "Comptable", "Auditeur Financier", "Conseiller Clientèle"],
    "Santé / Médical": ["Infirmier", "Médecin", "Pharmacien", "Laborantin", "Aide-soignant"]
};

export default function NewJobPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [availableProfessions, setAvailableProfessions] = useState<string[]>([]);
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
        is_urgent: false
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

        // Récupérer l'email de l'utilisateur pour pré-remplir
        if (user?.email) {
            setFormData(prev => ({ ...prev, contact_email: user.email || '' }));
        }
    }, [router]);

    // Mettre à jour la liste des métiers quand le secteur change
    useEffect(() => {
        if (formData.sector && PROFESSIONS_BY_SECTOR[formData.sector]) {
            setAvailableProfessions(PROFESSIONS_BY_SECTOR[formData.sector]);
        } else {
            setAvailableProfessions([]);
        }
        // Réinitialiser le métier quand le secteur change
        setFormData(prev => ({ ...prev, profession: '' }));
    }, [formData.sector]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        // Validation supplémentaire
        if (!formData.title.trim()) {
            setError("Le titre du poste est requis");
            setLoading(false);
            return;
        }
        if (!formData.description.trim()) {
            setError("La description est requise");
            setLoading(false);
            return;
        }
        if (!formData.location.trim()) {
            setError("La localisation est requise");
            setLoading(false);
            return;
        }
        if (!formData.contact_email.trim()) {
            setError("L'email de contact est requis");
            setLoading(false);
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
            const response = await jobsAPI.create(submitData);
            console.log("Offre créée:", response.data);
            setSuccess("✅ Offre publiée avec succès !");
            setTimeout(() => router.push('/recruteur'), 2000);
        } catch (err: any) {
            console.error("Erreur:", err);
            if (err.response?.data?.errors) {
                const apiErrors = err.response.data.errors;
                const firstErrorKey = Object.keys(apiErrors)[0];
                const firstErrorMessage = apiErrors[firstErrorKey]?.[0];
                setError(firstErrorMessage || "Erreur lors de la création");
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError("Erreur lors de la création de l'offre. Vérifiez votre connexion.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Obtenir l'icône du secteur
    const getSectorIcon = (sector: string) => {
        if (sector.includes("Agriculture")) return <Leaf size={16} />;
        if (sector.includes("Technologie")) return <Cpu size={16} />;
        if (sector.includes("ONG")) return <HeartHandshake size={16} />;
        if (sector.includes("Commerce")) return <ShoppingBag size={16} />;
        if (sector.includes("Industrie")) return <Factory size={16} />;
        return <Building2 size={16} />;
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/recruteur" className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-4 transition">
                        <ArrowLeft size={18} /> Retour au tableau de bord
                    </Link>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-green-500 rounded-2xl text-white text-[9px] font-bold uppercase tracking-wider shadow-md mb-4">
                        <Sparkles size={12} /> Nouvelle offre
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        Publier une offre d'emploi
                    </h1>
                    <p className="text-gray-500 text-sm">
                        Remplissez tous les champs pour publier votre annonce. L'offre sera vérifiée par notre équipe.
                    </p>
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

                    {/* Titre - pleine largeur */}
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Titre du poste <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                                placeholder="Ex: Développeur Full Stack"
                            />
                        </div>
                    </div>

                    {/* Description - pleine largeur */}
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-500 block mb-1">
                            Description détaillée <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            required
                            rows={6}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
                            placeholder="Décrivez le poste, les missions quotidiennes, le profil recherché, les compétences requises..."
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            {formData.description.length} caractères
                        </p>
                    </div>

                    {/* 3 COLONNES */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Colonne 1 - Infos générales */}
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
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                    value={formData.contract_type}
                                    onChange={(e) => setFormData({ ...formData, contract_type: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                    value={formData.sector}
                                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                        value={formData.profession}
                                        onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                        value={formData.positions_count}
                                        onChange={(e) => setFormData({ ...formData, positions_count: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Colonne 2 - Salaire & Profil */}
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
                                    value={formData.salary_min}
                                    onChange={(e) => setFormData({ ...formData, salary_min: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
                                    placeholder="300 000"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Salaire max (Ar)</label>
                                <input
                                    type="number"
                                    value={formData.salary_max}
                                    onChange={(e) => setFormData({ ...formData, salary_max: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
                                    placeholder="500 000"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">
                                    Niveau d'expérience <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.experience_level}
                                    onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                    value={formData.education_level}
                                    onChange={(e) => setFormData({ ...formData, education_level: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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

                        {/* Colonne 3 - Tags, Avantages, Contact */}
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
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
                                        placeholder="PHP, Laravel, React, MySQL"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Avantages</label>
                                <textarea
                                    rows={2}
                                    value={formData.benefits}
                                    onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 resize-none"
                                    placeholder="• Tickets restaurant&#10;• Mutuelle santé&#10;• Formation continue"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-500 block mb-1">Date limite de candidature</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="date"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                        value={formData.contact_email}
                                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                        value={formData.contact_phone}
                                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800"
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
                                    checked={formData.is_remote}
                                    onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">🏠 Télétravail possible</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.is_urgent}
                                    onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                />
                                <span className="text-sm text-gray-700">⚡ Offre urgente (mise en avant)</span>
                            </label>
                        </div>
                    </div>

                    {/* Information sur la modération */}
                    <div className="mt-4 p-3 bg-amber-50 rounded-xl">
                        <p className="text-xs text-amber-700 flex items-center gap-2">
                            <ShieldCheck size={14} />
                            Les offres sont soumises à modération. Elles seront publiées après validation par notre équipe.
                        </p>
                    </div>

                    {/* Bouton de soumission */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        {loading ? 'Publication...' : 'Publier l\'offre'}
                    </button>
                </form>
            </div>
        </main>
    );
}

// Icône manquante
function ShieldCheck(props: any) {
    return (
        <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
        </svg>
    );
}