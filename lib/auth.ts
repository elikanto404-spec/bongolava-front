// lib/auth.ts
import api from './api';
import { User, LoginResponse, RegisterCandidateData, RegisterRecruiterData } from '@/types';

// ============================================
// CONSTANTES
// ============================================
export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';
export const PROFILE_KEY = 'profile';

// ============================================
// GESTION DU TOKEN
// ============================================

/**
 * Récupère le token d'authentification depuis le localStorage
 */
export function getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
}

/**
 * Sauvegarde le token dans localStorage et configure axios
 */
export function setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

/**
 * Supprime le token du localStorage et de axios
 */
export function removeAuthToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    delete api.defaults.headers.common['Authorization'];
}

// ============================================
// GESTION DE L'UTILISATEUR
// ============================================

/**
 * Récupère l'utilisateur depuis le localStorage
 */
export function getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    try {
        return JSON.parse(userStr);
    } catch {
        return null;
    }
}

/**
 * Sauvegarde l'utilisateur dans localStorage
 */
export function setUser(user: User): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Supprime l'utilisateur du localStorage
 */
export function removeUser(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(USER_KEY);
}

// ============================================
// GESTION DU PROFIL
// ============================================

/**
 * Récupère le profil (candidat ou recruteur) depuis le localStorage
 */
export function getProfile(): any | null {
    if (typeof window === 'undefined') return null;
    const profileStr = localStorage.getItem(PROFILE_KEY);
    if (!profileStr) return null;
    try {
        return JSON.parse(profileStr);
    } catch {
        return null;
    }
}

/**
 * Sauvegarde le profil dans localStorage
 */
export function setProfile(profile: any): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/**
 * Supprime le profil du localStorage
 */
export function removeProfile(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(PROFILE_KEY);
}

// ============================================
// ÉTAT DE CONNEXION
// ============================================

/**
 * Vérifie si l'utilisateur est authentifié
 */
export function isAuthenticated(): boolean {
    return !!getAuthToken() && !!getUser();
}

/**
 * Vérifie si l'utilisateur est un candidat
 */
export function isCandidate(): boolean {
    const user = getUser();
    return user?.role === 'candidate';
}

/**
 * Vérifie si l'utilisateur est un recruteur
 */
export function isRecruiter(): boolean {
    const user = getUser();
    return user?.role === 'recruiter';
}

/**
 * Vérifie si l'utilisateur est un administrateur
 */
export function isAdmin(): boolean {
    const user = getUser();
    return user?.role === 'admin';
}

/**
 * Retourne le rôle de l'utilisateur
 */
export function getUserRole(): 'candidate' | 'recruiter' | 'admin' | null {
    const user = getUser();
    return user?.role || null;
}

// ============================================
// DÉCONNEXION
// ============================================

/**
 * Déconnecte l'utilisateur (supprime toutes les données)
 */
export function logout(): void {
    removeAuthToken();
    removeUser();
    removeProfile();
}

// ============================================
// API AUTHENTIFICATION
// ============================================

/**
 * Connexion utilisateur
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
    const response = await api.post('/login', { email, password });
    const { token, user, profile, role } = response.data;

    setAuthToken(token);
    setUser(user);
    if (profile) setProfile(profile);

    return response.data;
}

/**
 * Inscription candidat
 */
export async function registerCandidate(data: RegisterCandidateData): Promise<LoginResponse> {
    const response = await api.post('/register/candidate', data);
    const { token, user, profile, role } = response.data;

    setAuthToken(token);
    setUser(user);
    if (profile) setProfile(profile);

    return response.data;
}

/**
 * Inscription recruteur
 */
export async function registerRecruiter(data: RegisterRecruiterData): Promise<LoginResponse> {
    const response = await api.post('/register/recruiter', data);
    const { token, user, profile, role } = response.data;

    setAuthToken(token);
    setUser(user);
    if (profile) setProfile(profile);

    return response.data;
}

/**
 * Récupère les informations de l'utilisateur connecté depuis l'API
 */
export async function fetchMe(): Promise<LoginResponse> {
    const response = await api.get('/me');
    const { user, profile, role } = response.data;

    setUser(user);
    if (profile) setProfile(profile);

    return response.data;
}

/**
 * Rafraîchit les données de l'utilisateur connecté
 */
export async function refreshUserData(): Promise<void> {
    try {
        await fetchMe();
    } catch (error) {
        console.error('Erreur lors du rafraîchissement des données:', error);
        logout();
    }
}

// ============================================
// REDIRECTIONS
// ============================================

/**
 * Redirige vers la page appropriée selon le rôle
 */
export function getRedirectUrlByRole(role: string): string {
    switch (role) {
        case 'candidate':
            return '/candidat/profil';
        case 'recruiter':
            return '/recruteur';
        case 'admin':
            return '/admin';
        default:
            return '/';
    }
}

/**
 * Vérifie si l'utilisateur a accès à une route protégée
 */
export function canAccessRoute(requiredRole: 'candidate' | 'recruiter' | 'admin' | null = null): boolean {
    if (!isAuthenticated()) return false;
    if (!requiredRole) return true;
    return getUserRole() === requiredRole;
}