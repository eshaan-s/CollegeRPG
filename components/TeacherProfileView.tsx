import React, { useContext } from 'react';
import { AuthContext } from '../App';
import { Teacher } from '../types';
import { BookOpenIcon } from './icons/Icons';

interface TeacherProfileViewProps {
    onSelectCourse: (courseId: string) => void;
}

const TeacherProfileView: React.FC<TeacherProfileViewProps> = ({ onSelectCourse }) => {
    const auth = useContext(AuthContext);
    const teacher = auth?.user as Teacher;

    if (!teacher) return null;

    const { name, email, avatarUrl, coursesTaught } = teacher;

    return (
        <div className="container mx-auto max-w-4xl space-y-8">
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                    <img className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-500" src={avatarUrl} alt="User avatar" />
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{name}</h1>
                        <p className="text-gray-600 dark:text-gray-400">{email}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                 <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <BookOpenIcon className="h-7 w-7 text-indigo-500"/>
                    Courses Taught
                </h2>
                <ul className="space-y-3">
                    {coursesTaught.map(course => (
                        <li 
                            key={course.id} 
                            onClick={() => onSelectCourse(course.id)}
                            className="flex items-center space-x-3 p-3 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                        >
                            <div className={`h-8 w-2 bg-indigo-500 rounded-full`}></div>
                            <div>
                                <p className="font-semibold text-gray-800 dark:text-white">{course.title}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{course.courseCode}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default TeacherProfileView;