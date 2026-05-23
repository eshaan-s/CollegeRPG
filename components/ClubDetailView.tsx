import React, { useState, useEffect } from 'react';
import { Club, Activity, Student } from '../types';
import { ArrowLeftIcon, SparklesIcon, ArrowPathIcon } from './icons/Icons';
import EventRegistrationPage from './ActivityDetailView';

interface ClubDetailViewProps {
    club: Club;
    activities: Activity[];
    student: Student;
    isUpdatingClub: boolean;
    onJoinClub: (clubId: string) => void;
    onLeaveClub: (clubId: string) => void;
    onBack: () => void;
    updatingActivityId: string | null;
    onEnroll: (activityId: string) => void;
    onUnenroll: (activityId: string) => void;
}

const ClubDetailView: React.FC<ClubDetailViewProps> = ({ 
    club, activities, student, isUpdatingClub, onJoinClub, onLeaveClub, onBack,
    updatingActivityId, onEnroll, onUnenroll
}) => {
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

    useEffect(() => {
        // If an activity is selected, check if it needs to be updated from the props
        if (selectedActivity) {
            const updatedActivity = activities.find(a => a.id === selectedActivity.id);
            if (updatedActivity) {
                // This syncs the local state with the parent's state after an update (e.g., enrollment).
                // Without this, the enrolled count would be stale.
                 if (JSON.stringify(updatedActivity) !== JSON.stringify(selectedActivity)) {
                    setSelectedActivity(updatedActivity);
                 }
            } else {
                // The activity was removed or is no longer in the list, so close the detail view
                setSelectedActivity(null);
            }
        }
    }, [activities, selectedActivity]);

    const handleAction = () => {
        if (student.clubIds.includes(club.id)) {
            onLeaveClub(club.id);
        } else {
            onJoinClub(club.id);
        }
    };
    
    const isMember = student.clubIds.includes(club.id);
    const buttonStyle = isMember 
        ? "bg-rose-600 hover:bg-rose-700 text-white"
        : "bg-indigo-600 hover:bg-indigo-700 text-white";
        
    if (selectedActivity) {
        return (
            <div className="container mx-auto max-w-7xl space-y-8">
                <EventRegistrationPage
                    activity={selectedActivity}
                    club={club}
                    student={student}
                    onBack={() => setSelectedActivity(null)}
                    backText="Back to Club Details"
                    onEnroll={onEnroll}
                    onUnenroll={onUnenroll}
                    isUpdating={updatingActivityId === selectedActivity.id}
                />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <button onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <ArrowLeftIcon className="h-5 w-5"/>
                <span>Back</span>
            </button>
            
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-6">
                    <img src={club.logoUrl} alt={`${club.name} logo`} className="h-24 w-24 rounded-xl flex-shrink-0" />
                    <div className="flex-grow">
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{club.name}</h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">{club.description}</p>
                    </div>
                     <button
                        onClick={handleAction}
                        disabled={isUpdatingClub}
                        className={`px-6 py-2.5 text-sm font-semibold rounded-lg shadow-md transition-colors flex-shrink-0 ${buttonStyle} disabled:opacity-50 disabled:cursor-wait`}
                    >
                        {isUpdatingClub ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : isMember ? 'Leave Club' : 'Join Club'}
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                 <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <SparklesIcon className="h-7 w-7 text-indigo-500"/>
                    Upcoming Activities
                </h2>
                 <ul className="space-y-4">
                    {activities.length > 0 ? activities.map(activity => {
                         const activityDate = new Date(activity.date);
                         const formattedDate = activityDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                         const formattedTime = activityDate.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
                         return (
                            <li 
                                key={activity.id}
                                onClick={() => setSelectedActivity(activity)}
                                className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-white">{activity.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{activity.location}</p>
                                    </div>
                                    <div className="text-right text-sm text-gray-600 dark:text-gray-300">
                                        <p>{formattedDate}</p>
                                        <p>{formattedTime}</p>
                                    </div>
                                </div>
                            </li>
                         )
                    }) : <p className="text-center text-gray-500 dark:text-gray-400 py-4">No upcoming activities scheduled.</p>}
                </ul>
            </div>
        </div>
    );
};

export default ClubDetailView;