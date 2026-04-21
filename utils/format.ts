// utils/format.ts

/**
 * Formate une date en français
 */
export function formatDate(date: string | Date, options: Intl.DateTimeFormatOptions = {}): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...options
    });
}

/**
 * Formate une date et heure
 */
export function formatDateTime(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Formate une heure
 */
export function formatTime(time: string): string {
    return time;
}

/**
 * Formate un salaire
 */
export function formatSalary(job: { salary?: string | null; salary_min?: string | null; salary_max?: string | null }): string {
    if (job.salary) return job.salary;
    if (job.salary_min && job.salary_max) return `${job.salary_min} - ${job.salary_max} Ar`;
    if (job.salary_min) return `${job.salary_min} Ar`;
    return "À discuter";
}

/**
 * Tronque un texte
 */
export function truncateText(text: string, maxLength: number = 100): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Obtient la couleur du statut
 */
export function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        active: 'bg-green-100 text-green-600',
        pending: 'bg-yellow-100 text-yellow-600',
        expired: 'bg-gray-100 text-gray-600',
        rejected: 'bg-red-100 text-red-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-600';
}

/**
 * Obtient le libellé du statut
 */
export function getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        active: 'Active',
        pending: 'En attente',
        expired: 'Expirée',
        rejected: 'Refusée'
    };
    return labels[status] || status;
}