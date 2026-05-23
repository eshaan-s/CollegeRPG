import React, { useState, useMemo } from 'react';
import { Student } from '../types';
import { TrophyIcon, BookOpenIcon, BuildingLibraryIcon } from './icons/Icons';

interface RankingViewProps {
    currentStudent: Student;
    allStudents: Student[];
    onViewProfile: (studentId: string) => void;
}

type RankCategory = 'academic' | 'cultural';

const RankingView: React.FC<RankingViewProps> = ({ currentStudent, allStudents, onViewProfile }) => {
    const [category, setCategory] = useState<RankCategory>('academic');
    const [showFriendsOnly, setShowFriendsOnly] = useState(false);

    const sortedStudents = useMemo(() => {
        const studentsToRank = showFriendsOnly
            ? allStudents.filter(student => 
                currentStudent.friendIds.includes(student.id) || student.id === currentStudent.id
              )
            : [...allStudents];

        if (category === 'academic') {
            studentsToRank.sort((a, b) => b.academicLevel - a.academicLevel || b.academicXp - a.academicXp);
        } else { // 'cultural'
            studentsToRank.sort((a, b) => b.culturalLevel - a.culturalLevel || b.culturalXp - a.culturalXp);
        }
        return studentsToRank;
    }, [allStudents, category, showFriendsOnly, currentStudent]);


    const getRankContent = (rank: number) => {
        if (rank === 1) return <span className="text-2xl" title="1st Place">🥇</span>;
        if (rank === 2) return <span className="text-2xl" title="2nd Place">🥈</span>;
        if (rank === 3) return <span className="text-2xl" title="3rd Place">🥉</span>;
        return <span className="font-mono text-gray-500 dark:text-gray-400">{rank}</span>;
    };

    const FilterButton: React.FC<{
        filterCategory: RankCategory;
        label: string;
        icon: React.ReactNode;
    }> = ({ filterCategory, label, icon }) => (
         <button
            onClick={() => setCategory(filterCategory)}
            className={`flex items-center justify-center gap-2 w-full px-4 py-2.5 font-semibold text-sm rounded-md transition-colors duration-200 ${category === filterCategory ? 'bg-indigo-600 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
        >
            {icon}
            {label}
        </button>
    );
    
    return (
        <section>
            <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                <TrophyIcon className="h-7 w-7 text-yellow-500" />
                Student Leaderboard
            </h2>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                    <div className="flex w-full sm:w-auto justify-center gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        <FilterButton filterCategory="academic" label="Academic" icon={<BookOpenIcon className="h-5 w-5" />} />
                        <FilterButton filterCategory="cultural" label="Cultural" icon={<BuildingLibraryIcon className="h-5 w-5" />} />
                    </div>
                    <div className="relative flex items-center">
                        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                            <input
                                type="checkbox"
                                checked={showFriendsOnly}
                                onChange={(e) => setShowFriendsOnly(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-gray-100 dark:bg-gray-900"
                            />
                            <span>Show Friends Only</span>
                        </label>
                    </div>
                </div>

                <ul className="space-y-3">
                    {sortedStudents.length > 0 ? sortedStudents.map((student, index) => {
                        const rank = index + 1;
                        const isCurrentUser = student.id === currentStudent.id;
                        const levelToShow = category === 'academic' ? student.academicLevel : student.culturalLevel;
                        const xpToShow = category === 'academic' ? student.academicXp : student.culturalXp;

                        return (
                            <li
                                key={student.id}
                                onClick={!isCurrentUser ? () => onViewProfile(student.id) : undefined}
                                className={`flex items-center space-x-4 p-3 rounded-lg transition-all duration-200 ${isCurrentUser ? 'bg-indigo-100 dark:bg-indigo-900/50 ring-2 ring-indigo-500' : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}`}
                            >
                                <div className="text-lg font-bold w-10 text-center">{getRankContent(rank)}</div>
                                <img src={student.avatarUrl} alt={student.name} className="h-12 w-12 rounded-full object-cover" />
                                <div className="flex-grow min-w-0">
                                    <p className="font-semibold text-gray-800 dark:text-white truncate">{student.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{student.email}</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">Level {levelToShow}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{xpToShow.toLocaleString()} XP</p>
                                </div>
                            </li>
                        );
                    }) : (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                            <p>No students to display.</p>
                            {showFriendsOnly && <p className="text-sm mt-1">Try adding some friends to see them here!</p>}
                        </div>
                    )}
                </ul>
            </div>
        </section>
    );
};

export default RankingView;