"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "./Header";
import Footer from "./Footer";
import ChatBot from "./ChatBot";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isMounted, setIsMounted] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const mainRef = useRef<HTMLElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const isAuthPage = pathname === "/login" || pathname === "/register" || pathname?.startsWith("/auth/");
    const isDashboard = pathname?.startsWith("/dashboard");
    const isAdmin = pathname?.startsWith("/admin");
    const isCompany = pathname?.startsWith("/company");
    const isRecruiter = pathname?.startsWith("/recruteur");
    const isCandidate = pathname?.startsWith("/candidat");
    const isJobPage = pathname?.startsWith("/jobs/") || pathname === "/jobs";

    const hidePublicLayout = isAuthPage || isDashboard || isAdmin || isCompany || isRecruiter || isCandidate;

    // ✅ IMPORTANT : Pour les pages privées (candidat, recruteur, admin, etc.),
    // on retourne directement les enfants sans aucun wrapper (header, footer, etc.)
    if (hidePublicLayout) {
        return <>{children}</>;
    }

    // Pour les pages publiques, on applique le layout complet
    const mainPaddingClass = 'pt-0';

    const pageVariants = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 }
    };

    if (!isMounted) {
        return (
            <div className="flex flex-col min-h-screen bg-white">
                <div className="flex-grow relative overflow-x-hidden pt-20 sm:pt-24 md:pt-28 lg:pt-32">
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen relative overflow-hidden bg-white">
            {/* Curseur personnalisé desktop */}
            <div
                className="hidden lg:block fixed w-8 h-8 pointer-events-none z-[200] rounded-full transition-transform duration-300 ease-out"
                style={{
                    transform: `translate(${mousePosition.x - 16}px, ${mousePosition.y - 16}px)`,
                    background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(16,185,129,0.1) 70%)',
                }}
            />

            {/* Overlay de chargement */}
            <AnimatePresence>
                {!isMounted && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-white z-[1000] flex items-center justify-center"
                    >
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-pulse"></div>
                            <div className="absolute inset-0 w-16 h-16 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header conditionnel (uniquement sur pages publiques) */}
            <AnimatePresence mode="wait">
                <motion.div
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
                    className="fixed top-0 left-0 right-0 z-50"
                >
                    <Header />
                </motion.div>
            </AnimatePresence>

            {/* Main content */}
            <main
                ref={mainRef}
                id="main-content"
                className={`flex-grow relative overflow-x-hidden transition-all duration-500 ease-out ${mainPaddingClass}`}
            >
                {/* Barre de progression au scroll */}
                <div
                    className={`fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-green-500 transform origin-left transition-transform duration-300 z-50 ${isScrolled ? 'scale-x-100' : 'scale-x-0'}`}
                    style={{ transition: 'transform 0.3s ease-out' }}
                />

                <AnimatePresence mode="wait">
                    <motion.div
                        key={pathname}
                        variants={pageVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="relative z-10"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>

                {isJobPage && <ReadingProgressBar />}
            </main>

            {/* Footer conditionnel (uniquement sur pages publiques) */}
            <AnimatePresence mode="wait">
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="relative z-10"
                >
                    <Footer />
                </motion.div>
            </AnimatePresence>

            {/* Boutons flottants */}
            {!isAdmin && (
                <>
                    <ScrollToTopButton />
                    <ChatBot />
                </>
            )}
        </div>
    );
}

// --- BOUTON RETOUR EN HAUT ---
function ScrollToTopButton() {
    const [isVisible, setIsVisible] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const toggleVisibility = () => {
            const scrolled = window.pageYOffset;
            setIsVisible(scrolled > 300);
            const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
            setProgress((scrolled / totalScroll) * 100);
        };
        window.addEventListener('scroll', toggleVisibility, { passive: true });
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    if (!isVisible) return null;

    return (
        <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 group md:bottom-8 md:right-8"
            aria-label="Retour en haut"
        >
            <div className="relative w-14 h-14 bg-white rounded-full shadow-2xl border border-gray-200 flex items-center justify-center hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all duration-300">
                <svg className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
            </div>
        </motion.button>
    );
}

// --- BARRE DE PROGRESSION DE LECTURE ---
function ReadingProgressBar() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const updateProgress = () => {
            const scrolled = window.pageYOffset;
            const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
            setProgress((scrolled / totalScroll) * 100);
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-green-500 z-[100]"
            style={{ width: `${progress}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
        />
    );
}