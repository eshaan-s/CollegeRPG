import React from 'react';
import { Club } from '../types';
import { ArrowPathIcon } from './icons/Icons';

interface ClubCardProps {
    club: Club;
    isMember: boolean;
    onJoin: (clubId: string) => void;
    onLeave: (clubId: string) => void;
    isUpdating: boolean;
    onSelectClub: (clubId: string) => void;
}

const ClubCard: React.FC<ClubCardProps> = ({ club, isMember, onJoin, onLeave, isUpdating, onSelectClub }) => {
    
    const handleAction = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card click when button is clicked
        if (isMember) {
            onLeave(club.id);
        } else {
            onJoin(club.id);
        }
    };

    const buttonStyle = isMember 
        ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900"
        : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900";

    return (
        <div 
            onClick={() => onSelectClub(club.id)}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-between shadow-sm transition-all duration-200 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer"
        >
            <div className="flex items-center space-x-4 min-w-0 flex-grow">
                <img src={club.logoUrl} alt={`${club.name} logo`} className="h-12 w-12 rounded-lg flex-shrink-0" />
                <div className="min-w-0">
                    <p className="font-bold text-gray-800 dark:text-white truncate">{club.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{club.description}</p>
                </div>
            </div>
            <button
                onClick={handleAction}
                disabled={isUpdating}
                className={`ml-4 px-4 py-2 text-sm font-semibold rounded-lg transition-colors flex-shrink-0 ${buttonStyle} disabled:opacity-50 disabled:cursor-wait`}
            >
                {isUpdating ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : isMember ? 'Leave' : 'Join'}
            </button>
        </div>
    );
};

export default ClubCard;