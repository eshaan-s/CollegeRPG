import React from 'react';
import { Activity } from '../types';
import { CheckIcon } from './icons/Icons';

interface ActivityCardProps {
    activity: Activity;
    clubName: string;
    isEnrolled: boolean;
    onClick: () => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, clubName, isEnrolled, onClick }) => {
    const activityDate = new Date(activity.date);
    const formattedTime = activityDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    });

    return (
        <div 
            onClick={onClick}
            className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer group"
        >
            <div className="relative">
                <img src={activity.posterUrl} alt={`${activity.name} poster`} className="w-full h-60 object-cover" />
                <div className="absolute top-2 right-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-2 rounded-lg text-center shadow">
                    <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg leading-none">{activityDate.getDate()}</p>
                    <p className="text-xs font-semibold uppercase text-gray-600 dark:text-gray-300 leading-none">{activityDate.toLocaleString('default', { month: 'short' })}</p>
                </div>
                 {isEnrolled && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-green-500 text-white text-xs font-bold py-1 px-2.5 rounded-full shadow">
                        <CheckIcon className="h-4 w-4" />
                        <span>Registered</span>
                    </div>
                 )}
            </div>
            <div className="p-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">Hosted by {clubName}</p>
                <h3 className="font-bold text-lg text-gray-800 dark:text-white mt-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors h-14">{activity.name}</h3>
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-right">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{activity.name}</p>
                 </div>
            </div>
        </div>
    );
};

export default ActivityCard;