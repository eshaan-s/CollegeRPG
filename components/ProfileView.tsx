import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../App';
import { Student, Club } from '../types';
import { getClubs } from '../services/api';
import XpBar from './XpBar';
import { BookOpenIcon, BuildingLibraryIcon, ArrowLeftIcon } from './icons/Icons';

interface ProfileViewProps {
    onSelectCourse: (courseId: string) => void;
    onSelectClub: (clubId: string) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ onSelectCourse, onSelectClub }) => {
    const auth = useContext(AuthContext);
    const [clubs, setClubs] = useState<Club[]>([]);
    const student = auth?.user as Student;

    useEffect(() => {
        const fetchClubs = async () => {
            if (student) {
                const allClubs = await getClubs();
                const studentClubs = allClubs.filter(club => student.clubIds.includes(club.id));
                setClubs(studentClubs);
            }
        };
        fetchClubs();
    }, [student]);

    if (!student) return null;

    const { name, email, avatarUrl, academicLevel, academicXp, culturalLevel, culturalXp, courses } = student;

    return (
        <div className="container mx-auto max-w-4xl space-y-8">
            <button onClick={() => auth?.setView('dashboard')} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <ArrowLeftIcon className="h-5 w-5"/>
                <span>Back to Dashboard</span>
            </button>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                    <img className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-500" src={avatarUrl} alt="User avatar" />
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{name}</h1>
                        <p className="text-gray-600 dark:text-gray-400">{email}</p>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <XpBar 
                        title="Academic Level"
                        currentXp={academicXp} 
                        level={academicLevel} 
                        colorGradient={{ from: 'from-green-400', to: 'to-blue-500' }}
                    />
                     <XpBar 
                        title="Cultural Level"
                        currentXp={culturalXp} 
                        level={culturalLevel}
                        colorGradient={{ from: 'from-purple-400', to: 'to-rose-500' }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                     <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                        <BookOpenIcon className="h-7 w-7 text-indigo-500"/>
                        Enrolled Courses
                    </h2>
                    <ul className="space-y-3">
                        {courses.map(course => (
                            <li 
                                key={course.id} 
                                onClick={() => onSelectCourse(course.id)}
                                className="flex items-center space-x-3 p-3 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                            >
                                <div className={`h-8 w-2 ${course.color} rounded-full`}></div>
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-white">{course.title}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{course.courseCode}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                     <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                        <BuildingLibraryIcon className="h-7 w-7 text-indigo-500"/>
                        Joined Clubs
                    </h2>
                    <ul className="space-y-3">
                        {clubs.length > 0 ? clubs.map(club => (
                            <li 
                                key={club.id} 
                                onClick={() => onSelectClub(club.id)}
                                className="flex items-center space-x-3 p-3 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                            >
                                <img src={club.logoUrl} alt={club.name} className="h-10 w-10 rounded-lg"/>
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-white">{club.name}</p>
                                </div>
                            </li>
                        )) : <p className="text-gray-500 dark:text-gray-400">Not a member of any clubs yet.</p>}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ProfileView;