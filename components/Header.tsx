import React, { useContext, useState, useEffect, useRef, useMemo } from 'react';
import { AuthContext, View } from '../App';
import { ArrowLeftOnRectangleIcon, UserIcon, UserGroupIcon, BellIcon } from './icons/Icons';
import { UserRole, Student, Assignment } from '../types';
import { isDueSoon, isOverdue } from '../utils/dateUtils';

const Header: React.FC = () => {
    const auth = useContext(AuthContext);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);
    
    const menuRef = useRef<HTMLDivElement>(null);
    const notificationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    if (!auth || !auth.user) return null;

    const { user, logout, setView, setSelectedCourseId } = auth;
    const studentUser = user?.role === UserRole.STUDENT ? (user as Student) : null;

    const urgentAssignments = useMemo(() => {
        if (!studentUser) return [];
        return studentUser.assignments
            .filter(a => !a.isSubmitted && (isOverdue(a.dueDate) || isDueSoon(a.dueDate, 2)))
            .sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }, [studentUser]);

    const handleMenuClick = (view: View) => {
        setView(view);
        setIsMenuOpen(false);
    };

    const handleNotificationClick = (assignment: Assignment) => {
        const course = studentUser?.courses.find(c => c.courseCode === assignment.course);
        if (course && setSelectedCourseId) {
            setSelectedCourseId(course.id);
            setIsNotificationMenuOpen(false);
        }
    };

    return (
        <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-20">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div 
                        className="flex items-center space-x-3 cursor-pointer"
                        onClick={() => setView('dashboard')}
                    >
                        <img src="/CollegeRPGLogo.png" alt="CollegeRPG Logo" className="h-10 w-10 rounded-md object-cover" />
                        <span className="text-xl font-bold text-gray-800 dark:text-white">CollegeRPG</span>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                        {studentUser && (
                            <div className="relative" ref={notificationRef}>
                                <button
                                    onClick={() => setIsNotificationMenuOpen(prev => !prev)}
                                    className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 transition-colors"
                                    aria-label="Notifications"
                                >
                                    <BellIcon className="h-6 w-6" />
                                    {urgentAssignments.length > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-white dark:ring-gray-800">
                                            {urgentAssignments.length}
                                        </span>
                                    )}
                                </button>
                                {isNotificationMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-30">
                                        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                                            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Notifications</h3>
                                        </div>
                                        <ul className="py-1 max-h-80 overflow-y-auto">
                                            {urgentAssignments.length > 0 ? (
                                                urgentAssignments.map(assignment => {
                                                    const isAssignmentOverdue = isOverdue(assignment.dueDate);
                                                    return (
                                                        <li key={assignment.id} onClick={() => handleNotificationClick(assignment)} className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                                                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{assignment.title}</p>
                                                            <p className={`text-xs ${isAssignmentOverdue ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}`}>
                                                                {isAssignmentOverdue ? 'Overdue: ' : 'Due: '} 
                                                                {new Date(assignment.dueDate).toLocaleDateString()}
                                                            </p>
                                                        </li>
                                                    )
                                                })
                                            ) : (
                                                <li className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                                    You're all caught up!
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800"
                            >
                                <img className="h-9 w-9 rounded-full object-cover" src={user.avatarUrl} alt="User avatar" />
                                <div className="hidden sm:block">
                                    <div className="text-sm font-medium text-gray-800 dark:text-white text-left">{user.name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.role}</div>
                                </div>
                            </button>
                            {isMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 py-1 z-30">
                                    <div
                                        onClick={() => handleMenuClick('profile')}
                                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                    >
                                        <UserIcon className="h-5 w-5" />
                                        Profile
                                    </div>
                                    {user.role === UserRole.STUDENT && (
                                        <div
                                            onClick={() => handleMenuClick('friends')}
                                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                        >
                                            <UserGroupIcon className="h-5 w-5" />
                                            Friends
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 transition-colors"
                            aria-label="Logout"
                        >
                            <ArrowLeftOnRectangleIcon className="h-6 w-6" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;