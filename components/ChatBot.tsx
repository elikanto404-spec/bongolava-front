"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Send, X, Minimize2, Maximize2, MessageCircle, Sparkles } from "lucide-react";
import { jobsAPI } from "@/lib/api";

interface Message {
    id: string;
    text: string;
    sender: "user" | "bot";
    timestamp: Date;
}

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            text: "Bonjour ! Je suis l'assistant IA de Bongolava Jobs. Comment puis-je vous aider aujourd'hui ?",
            sender: "bot",
            timestamp: new Date(),
        },
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (isOpen && !isMinimized) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen, isMinimized]);

    const generateResponse = async (userMessage: string): Promise<string> => {
        const lowerMessage = userMessage.toLowerCase();

        if (lowerMessage.includes("bonjour") || lowerMessage.includes("salut") || lowerMessage.includes("coucou")) {
            return "Bonjour ! 👋 Comment puis-je vous aider à trouver votre prochain emploi ?";
        }
        if (lowerMessage.includes("offre") || lowerMessage.includes("emploi") || lowerMessage.includes("job")) {
            try {
                const response = await jobsAPI.getAll();
                const jobsCount = response.data?.length || 0;
                return `Nous avons actuellement ${jobsCount} offres d'emploi disponibles dans la région Bongolava. Consultez la page Jobs pour les découvrir ! 🎯`;
            } catch {
                return "Nous avons plusieurs offres d'emploi disponibles dans la région Bongolava. Consultez la page Jobs pour les découvrir ! 🎯";
            }
        }
        if (lowerMessage.includes("candidat") || lowerMessage.includes("talent") || lowerMessage.includes("profil")) {
            return "Vous pouvez consulter l'annuaire des talents pour trouver des candidats qualifiés dans la région. Chaque profil est vérifié et prêt à être contacté ! 🌟";
        }
        if (lowerMessage.includes("evenement") || lowerMessage.includes("événement") || lowerMessage.includes("forum")) {
            return "Des événements sont régulièrement organisés : salons de l'emploi, formations, job datings. Consultez la page Événements pour ne rien manquer ! 📅";
        }
        if (lowerMessage.includes("recruteur") || lowerMessage.includes("publier") || lowerMessage.includes("annonce")) {
            return "Les recruteurs peuvent créer un compte et publier leurs offres gratuitement. Rendez-vous sur l'Espace Recruteur pour commencer ! 🏢";
        }
        if (lowerMessage.includes("prix") || lowerMessage.includes("gratuit") || lowerMessage.includes("coût")) {
            return "Bongolava Jobs est totalement gratuit pour les candidats. Les recruteurs peuvent également publier leurs offres gratuitement ! 💰";
        }
        if (lowerMessage.includes("contact") || lowerMessage.includes("support") || lowerMessage.includes("aide")) {
            return "Vous pouvez nous contacter via le formulaire de contact ou par email à contact@bongolavajobs.mg. Notre support vous répondra sous 24h ! 📧";
        }
        return "Je suis là pour vous aider ! Vous pouvez me poser des questions sur :\n• Les offres d'emploi disponibles\n• Les candidats et talents\n• Les événements à venir\n• L'inscription recruteur\n• Le contact et support\n\nQue souhaitez-vous savoir ? 💬";
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: "user",
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMessage]);
        setInputValue("");
        setIsTyping(true);

        setTimeout(async () => {
            const responseText = await generateResponse(userMessage.text);
            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: responseText,
                sender: "bot",
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, botMessage]);
            setIsTyping(false);
        }, 500);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const clearChat = () => {
        setMessages([
            {
                id: Date.now().toString(),
                text: "Bonjour ! Je suis l'assistant IA de Bongolava Jobs. Comment puis-je vous aider aujourd'hui ?",
                sender: "bot",
                timestamp: new Date(),
            },
        ]);
    };

    return (
        <>
            {/* Bouton flottant du chat - Design Premium */}
            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 15 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 group"
            >
                {/* Anneau extérieur animé */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 animate-spin-slow blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300" style={{ width: 'calc(100% + 8px)', height: 'calc(100% + 8px)', top: '-4px', left: '-4px' }} />
                
                <div className="relative w-14 h-14 bg-gradient-to-r from-blue-600 to-green-500 rounded-full shadow-2xl flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    <MessageCircle size={24} className="text-white relative z-10 group-hover:scale-110 transition-transform duration-300" />
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-400 rounded-full animate-ping" />
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full" />
                </div>
                
                {/* Tooltip */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
                    ✨ Assistant IA
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
                </div>
            </motion.button>

            {/* Fenêtre du chat */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        className={`fixed bottom-24 right-6 z-50 transition-all duration-300 ${isMinimized ? "w-80 h-14" : "w-[350px] h-[500px] sm:w-[400px] sm:h-[550px]"
                            }`}
                    >
                        {/* Fond glassmorphique + bordure */}
                        <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
                            {/* Dégradé animé en arrière-plan */}
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-green-600 animate-gradient-x" />
                            
                            {/* Contenu glass */}
                            <div className="relative bg-white/10 backdrop-blur-xl h-full flex flex-col border border-white/30">
                                {/* Header */}
                                <div className="px-4 py-3 flex items-center justify-between border-b border-white/20">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                                            <Cpu size={16} className="text-white animate-pulse" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-sm">Assistant IA</h3>
                                            <p className="text-white/70 text-[10px]">En ligne • Réponse instantanée</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setIsMinimized(!isMinimized)}
                                            className="p-1.5 hover:bg-white/20 rounded-lg transition text-white"
                                        >
                                            {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                                        </button>
                                        <button
                                            onClick={() => setIsOpen(false)}
                                            className="p-1.5 hover:bg-white/20 rounded-lg transition text-white"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                </div>

                                {!isMinimized && (
                                    <>
                                        {/* Messages */}
                                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                            {messages.map((message) => (
                                                <div
                                                    key={message.id}
                                                    className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                                                >
                                                    <div
                                                        className={`max-w-[80%] p-3 rounded-2xl text-sm ${message.sender === "user"
                                                                ? "bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-br-sm shadow-md"
                                                                : "bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-bl-sm"
                                                            }`}
                                                    >
                                                        <p className="whitespace-pre-wrap">{message.text}</p>
                                                        <span className="text-[9px] opacity-70 mt-1 block">
                                                            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                            {isTyping && (
                                                <div className="flex justify-start">
                                                    <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl rounded-bl-sm p-3">
                                                        <div className="flex gap-1">
                                                            <span className="w-2 h-2 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                                                            <span className="w-2 h-2 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                                                            <span className="w-2 h-2 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            <div ref={messagesEndRef} />
                                        </div>

                                        {/* Input */}
                                        <div className="p-3 border-t border-white/20 bg-white/5 backdrop-blur-sm">
                                            <div className="flex gap-2">
                                                <input
                                                    ref={inputRef}
                                                    type="text"
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                    onKeyPress={handleKeyPress}
                                                    placeholder="Posez votre question..."
                                                    className="flex-1 px-3 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 border border-white/30"
                                                />
                                                <button
                                                    onClick={handleSendMessage}
                                                    disabled={!inputValue.trim()}
                                                    className="p-2 bg-white text-blue-600 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all flex items-center justify-center"
                                                >
                                                    <Send size={18} />
                                                </button>
                                            </div>
                                            <button
                                                onClick={clearChat}
                                                className="text-[10px] text-white/50 hover:text-white/80 mt-2 text-center w-full transition"
                                            >
                                                Effacer la conversation
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}