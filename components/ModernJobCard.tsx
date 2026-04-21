// components/ModernJobCard.tsx
"use client";

import React from 'react';
import { MapPin, Building2, Zap, ArrowUpRight, Banknote, Clock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { JobOffer } from '@/types';

interface ModernJobCardProps {
    job: JobOffer;
    index?: number;
}

export function ModernJobCard({ job, index = 0 }: ModernJobCardProps) {
    // Formater le salaire
    const formatSalary = () => {
        if (job.salary) return job.salary;
        if (job.salary_min && job.salary_max) return `${job.salary_min} - ${job.salary_max} Ar`;
        if (job.salary_min) return `${job.salary_min} Ar`;
        return "À discuter";
    };

    // Déterminer le tag principal
    const getMainTag = () => {
        if (job.is_urgent) return { text: "Urgent", color: "from-orange-500 to-red-500", icon: Zap };
        if (job.is_remote) return { text: "Remote", color: "from-blue-500 to-cyan-500", icon: null };
        if (job.status === 'pending') return { text: "En attente", color: "from-yellow-500 to-amber-500", icon: null };
        return null;
    };

    const mainTag = getMainTag();

    return (
        <Link href={`/jobs/${job.id}`} className="block group h-full">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, type: "spring", stiffness: 100 }}
                whileHover={{ y: -6 }}
                className="relative h-full"
            >
                {/* Effet de lueur extérieure au survol */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl opacity-0 group-hover:opacity-30 transition duration-500 blur-xl" />
                
                {/* Carte principale glassmorphique */}
                <div className="relative h-full bg-white/70 backdrop-blur-sm border border-white/30 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col overflow-hidden group-hover:border-blue-200/50">
                    
                    {/* Effet de brillance interne */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                    
                    {/* Élément décoratif arrondi en haut à droite */}
                    <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-blue-200/30 to-green-200/30 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

                    {/* En-tête : type de contrat + tag + icône entreprise */}
                    <div className="relative z-10 flex justify-between items-start mb-5">
                        <div className="flex gap-2 flex-wrap">
                            <span className="px-3 py-1 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-md">
                                {job.contract_type}
                            </span>
                            {mainTag && (
                                <span className={`inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r ${mainTag.color} text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-md`}>
                                    {mainTag.icon && <mainTag.icon size={10} className="fill-current animate-pulse" />}
                                    {mainTag.text}
                                </span>
                            )}
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-blue-500 group-hover:to-green-500 transition-all duration-300">
                            <Building2 size={18} className="text-slate-500 group-hover:text-white transition-colors" />
                        </div>
                    </div>

                    {/* Titre du poste */}
                    <h3 className="text-xl font-black text-slate-900 mb-3 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                        {job.title}
                    </h3>

                    {/* Infos entreprise et secteur */}
                    <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                            <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
                                <Building2 size={12} className="text-slate-500" />
                            </div>
                            <span className="text-xs line-clamp-1">
                                {job.recruiter?.recruiterProfile?.organization || job.recruiter?.name || "Entreprise"}
                            </span>
                        </div>
                        {job.sector && (
                            <div className="flex items-center gap-2 text-slate-400">
                                <div className="w-6 h-6 rounded-lg bg-slate-50 flex items-center justify-center">
                                    <Clock size={12} />
                                </div>
                                <span className="text-[10px] uppercase tracking-wider">{job.sector}</span>
                            </div>
                        )}
                    </div>

                    {/* Bas de carte : localisation + salaire + bouton */}
                    <div className="relative z-10 pt-4 mt-auto border-t border-slate-100 flex items-end justify-between">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-600">
                                <MapPin size={10} className="text-green-500" /> {job.location}
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="p-1 bg-emerald-50 text-emerald-600 rounded-md">
                                    <Banknote size={14} />
                                </div>
                                <span className="text-lg font-black text-slate-900 tracking-tight">
                                    {formatSalary()}
                                </span>
                            </div>
                        </div>

                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-green-500 transition-all duration-300 shadow-md"
                        >
                            <ArrowUpRight size={18} className="text-white" strokeWidth={2.5} />
                        </motion.div>
                    </div>

                    {/* Barre de progression animée en bas */}
                    <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-green-500 w-0 group-hover:w-full transition-all duration-700 ease-out" />
                </div>
            </motion.div>
        </Link>
    );
}