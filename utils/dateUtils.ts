export const isDueSoon = (dueDate: string, daysThreshold: number = 2): boolean => {
    const due = new Date(dueDate);
    const now = new Date();
    // If it's already past due, it's not "due soon"
    if (due < now) return false;
    
    const diffTime = due.getTime() - now.getTime();
    const diffDays = diffTime / (1000 * 3600 * 24);
    
    return diffDays <= daysThreshold;
};

export const isOverdue = (dueDate: string): boolean => {
    const due = new Date(dueDate);
    const now = new Date();
    return due < now;
};
