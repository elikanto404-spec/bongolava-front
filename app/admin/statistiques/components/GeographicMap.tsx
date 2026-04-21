"use client";

import React, { useState } from 'react';
import { Map as MapIcon, Navigation, Info, Users, TrendingUp } from 'lucide-react';

interface District {
    name: string;
    activity: number;
    color: string;
    candidates: number;
    jobsCount: number;
}

export default function GeographicMap() {
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

    // Données des districts de Bongolava
    const districts: District[] = [
        { name: "Tsiroanomandidy", activity: 85, color: "bg-blue-600", candidates: 1247, jobsCount: 42 },
        { name: "Fenoarivobe", activity: 35, color: "bg-blue-300", candidates: 468, jobsCount: 15 },
        { name: "Ankadinondry Sakay", activity: 60, color: "bg-blue-500", candidates: 823, jobsCount: 28 },
        { name: "Miarinarivo", activity: 45, color: "bg-blue-400", candidates: 612, jobsCount: 22 },
        { name: "Soavinandriana", activity: 30, color: "bg-blue-200", candidates: 345, jobsCount: 11 },
    ];

    const totalCandidates = districts.reduce((sum, d) => sum + d.candidates, 0);
    const totalJobs = districts.reduce((sum, d) => sum + d.jobsCount, 0);

    // SVG pattern simplifié sans caractères problématiques
    const svgPattern = "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z' fill='none' stroke='%233b82f6' stroke-width='0.5'/%3E%3C/svg%3E";

    return (
        <div className="bg-white p-8 md:p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="font-black italic uppercase text-slate-900 tracking-tight flex items-center gap-2">
                        <MapIcon size={20} className="text-blue-600" />
                        Intensité par Zone
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        Répartition des chercheurs d'emploi - Région Bongolava
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2">
                        <Users size={12} className="text-blue-600" />
                        <span className="text-[9px] font-black uppercase tracking-tighter">
                            {totalCandidates} candidats
                        </span>
                    </div>
                    <div className="bg-slate-50 px-4 py-2 rounded-xl flex items-center gap-2">
                        <TrendingUp size={12} className="text-green-600" />
                        <span className="text-[9px] font-black uppercase tracking-tighter">
                            {totalJobs} offres
                        </span>
                    </div>
                    <div className="bg-green-50 px-4 py-2 rounded-xl flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-tighter">Live Data</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
                {/* REPRÉSENTATION VISUELLE DE LA CARTE */}
                <div
                    className="lg:col-span-3 relative aspect-square bg-gradient-to-br from-slate-50 to-blue-50/20 rounded-[3rem] border-4 border-white shadow-inner flex items-center justify-center overflow-hidden"
                    style={{ backgroundImage: `url("${svgPattern}")`, backgroundSize: '40px', backgroundRepeat: 'repeat' }}
                >
                    {/* Points d'intérêt sur la "carte" */}
                    <MapPoint
                        top="35%"
                        left="25%"
                        size="w-28 h-28"
                        label="Tsiroanomandidy"
                        val="85%"
                        isSelected={selectedDistrict === "Tsiroanomandidy"}
                        onSelect={() => setSelectedDistrict("Tsiroanomandidy")}
                    />
                    <MapPoint
                        top="20%"
                        left="65%"
                        size="w-20 h-20"
                        label="Fenoarivobe"
                        val="35%"
                        isSelected={selectedDistrict === "Fenoarivobe"}
                        onSelect={() => setSelectedDistrict("Fenoarivobe")}
                    />
                    <MapPoint
                        top="70%"
                        left="60%"
                        size="w-24 h-24"
                        label="Ankadinondry Sakay"
                        val="60%"
                        isSelected={selectedDistrict === "Ankadinondry Sakay"}
                        onSelect={() => setSelectedDistrict("Ankadinondry Sakay")}
                    />
                    <MapPoint
                        top="55%"
                        left="75%"
                        size="w-16 h-16"
                        label="Miarinarivo"
                        val="45%"
                        isSelected={selectedDistrict === "Miarinarivo"}
                        onSelect={() => setSelectedDistrict("Miarinarivo")}
                    />
                    <MapPoint
                        top="80%"
                        left="40%"
                        size="w-18 h-18"
                        label="Soavinandriana"
                        val="30%"
                        isSelected={selectedDistrict === "Soavinandriana"}
                        onSelect={() => setSelectedDistrict("Soavinandriana")}
                    />

                    <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-100 shadow-lg">
                        <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">
                            Région Bongolava (118)
                        </p>
                    </div>
                </div>

                {/* LÉGENDE ET DÉTAILS */}
                <div className="lg:col-span-2 space-y-4">
                    {districts.map((d, i) => (
                        <div
                            key={i}
                            className={`group p-5 rounded-2xl border transition-all cursor-pointer ${selectedDistrict === d.name
                                    ? 'border-blue-300 bg-blue-50/50 shadow-md'
                                    : 'border-slate-100 hover:border-blue-100 hover:bg-blue-50/30'
                                }`}
                            onClick={() => setSelectedDistrict(d.name)}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <span className="font-black italic uppercase text-slate-900 text-sm">{d.name}</span>
                                <span className="text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-1 rounded-lg">
                                    {d.activity}% actif
                                </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className={`h-full ${d.color} rounded-full transition-all duration-500`} style={{ width: `${d.activity}%` }} />
                            </div>
                            <div className="flex justify-between mt-3 text-[9px] font-bold">
                                <span className="text-slate-400 uppercase tracking-widest">
                                    {d.candidates} Candidats
                                </span>
                                <span className="text-blue-600">
                                    {d.jobsCount} offres
                                </span>
                            </div>
                        </div>
                    ))}

                    {/* Insight note */}
                    <div className="p-5 bg-gradient-to-r from-blue-900 to-slate-900 rounded-2xl text-white flex items-start gap-4 mt-4">
                        <Info size={20} className="text-blue-400 shrink-0 mt-1" />
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-blue-300 mb-1">
                                Analyse du marché
                            </p>
                            <p className="text-[9px] leading-relaxed opacity-80">
                                Le district de <strong className="text-white">Tsiroanomandidy</strong> concentre la majorité des flux (85%).
                                Une saturation est observée sur les postes administratifs.
                                Les secteurs agricole et commercial sont les plus dynamiques.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface MapPointProps {
    top: string;
    left: string;
    size: string;
    label: string;
    val: string;
    isSelected?: boolean;
    onSelect?: () => void;
}

function MapPoint({ top, left, size, label, val, isSelected, onSelect }: MapPointProps) {
    return (
        <div
            className={`absolute ${size} rounded-full flex flex-col items-center justify-center backdrop-blur-[2px] transition-all duration-300 cursor-pointer ${isSelected
                    ? 'bg-blue-600/40 border-2 border-blue-600 scale-110'
                    : 'bg-blue-600/20 border-2 border-blue-600/50 hover:scale-110 hover:bg-blue-600/30'
                }`}
            style={{ top, left }}
            onClick={onSelect}
        >
            <Navigation size={14} className="text-blue-600 mb-1" />
            <span className="text-[8px] font-black text-blue-900 uppercase tracking-tighter">{val}</span>

            {/* Tooltip */}
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[8px] font-black px-3 py-1.5 rounded-lg whitespace-nowrap z-10 pointer-events-none">
                {label}
            </div>
        </div>
    );
}