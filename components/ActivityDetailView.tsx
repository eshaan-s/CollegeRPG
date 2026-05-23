import React, { useState } from 'react';
import { Activity, Club, Student } from '../types';
import { ArrowLeftIcon, CalendarDaysIcon, ClockIcon, MapPinIcon, UsersIcon, CheckIcon, ArrowPathIcon } from './icons/Icons';

interface EventRegistrationPageProps {
    activity: Activity;
    club: Club;
    student: Student;
    onBack: () => void;
    backText?: string;
    onEnroll: (activityId: string) => void;
    onUnenroll: (activityId: string) => void;
    isUpdating: boolean;
}

const EventRegistrationPage: React.FC<EventRegistrationPageProps> = ({ 
    activity, club, student, onBack, backText = 'Back to Activities', 
    onEnroll, onUnenroll, isUpdating 
}) => {
    const [regQuestionResponse, setRegQuestionResponse] = useState('');
    
    const activityDate = new Date(activity.date);
    const formattedDate = activityDate.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const formattedTime = activityDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
    });

    const isEnrolled = student.enrolledActivityIds.includes(activity.id);
    const isFull = activity.maxCapacity ? activity.enrolledStudentIds.length >= activity.maxCapacity : false;
    
    const canRegister = !isEnrolled && !isFull;

    const handleRegistration = () => {
        if (canRegister) {
            onEnroll(activity.id);
        }
    };

    return (
        <div>
            <button onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <ArrowLeftIcon className="h-5 w-5"/>
                <span>{backText}</span>
            </button>

            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl overflow-hidden">
                <div className="relative w-full h-[36rem] overflow-hidden bg-gray-200 dark:bg-gray-700">
                    <img
                        src={activity.posterUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover filter blur-2xl scale-110 opacity-80"
                    />
                    <img
                        src={activity.posterUrl}
                        alt={`${activity.name} poster`}
                        className="relative z-10 w-full h-full object-contain"
                    />
                </div>
                
                <div className="p-6 space-y-6">
                    <div className="flex items-center gap-4">
                        <img src={club.logoUrl} alt={`${club.name} logo`} className="h-16 w-16 rounded-lg" />
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Hosted by</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">{club.name}</p>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{activity.name}</h1>
                        <p className="mt-4 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{activity.description}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center border-y border-gray-200 dark:border-gray-700 py-4">
                        <div className="flex items-center justify-center gap-3">
                            <CalendarDaysIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                            <p className="text-gray-600 dark:text-gray-300">{formattedDate}</p>
                        </div>
                        <div className="flex items-center justify-center gap-3">
                            <ClockIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                            <p className="text-gray-600 dark:text-gray-300">{formattedTime}</p>
                        </div>
                         <div className="flex items-center justify-center gap-3">
                            <MapPinIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                            <p className="text-gray-600 dark:text-gray-300">{activity.location}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Registration</h2>
                            {activity.maxCapacity && (
                                <div className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300">
                                    <UsersIcon className="h-5 w-5"/>
                                    <span>{activity.enrolledStudentIds.length} / {activity.maxCapacity} spots filled</span>
                                </div>
                            )}
                        </div>

                        {activity.registrationQuestion && (
                            <div>
                                <label htmlFor="reg-question" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{activity.registrationQuestion}</label>
                                <input
                                    type="text"
                                    id="reg-question"
                                    value={regQuestionResponse}
                                    onChange={(e) => setRegQuestionResponse(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Your answer..."
                                />
                            </div>
                        )}
                        
                        {isEnrolled ? (
                            <div className="space-y-3">
                                <div className="flex items-center justify-center gap-2 text-lg font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/50 p-3 rounded-lg">
                                    <CheckIcon className="h-6 w-6"/>
                                    <span>You are registered!</span>
                                </div>
                                <button
                                    onClick={() => onUnenroll(activity.id)}
                                    disabled={isUpdating}
                                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 disabled:bg-rose-400 disabled:cursor-wait transition-colors duration-300"
                                >
                                    {isUpdating ? <ArrowPathIcon className="animate-spin h-5 w-5" /> : 'Unregister'}
                                </button>
                            </div>
                        ) : isFull ? (
                             <div className="text-center text-lg font-semibold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/50 p-3 rounded-lg">
                                This event is full.
                            </div>
                        ) : (
                            <button
                                onClick={handleRegistration}
                                disabled={isUpdating}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-wait transition-colors duration-300"
                            >
                               {isUpdating ? <ArrowPathIcon className="animate-spin h-5 w-5" /> : 'Register for this Event'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventRegistrationPage;