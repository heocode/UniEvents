export function formatRelativeTime(value: string): string {
    const date = new Date(value);

    const seconds = Math.max(
        0,
        Math.floor((Date.now() - date.getTime()) / 1000),
    );

    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `${years}y ago`;
    if (months > 0) return `${months}mo ago`;
    if (weeks > 0) return `${weeks}wk ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}hr ago`;
    if (minutes > 0) return `${minutes}m ago`;

    return "Just now";
}
