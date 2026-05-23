import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../App';
import { getCoursesForTeacher } from '../services/api';
import { Teacher, Course } from '../types';
import { PresentationChartBarIcon } from './icons/Icons';
import ClassCard from './ClassCard';
import ClassDetailView from './ClassDetailView';
import TeacherProfileView from './TeacherProfileView';

const TeacherDashboard: React.FC = () => {
    const auth = useContext(AuthContext);
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

    const teacher = auth?.user as Teacher;

    // Fixed: loadCourses is now an async function that awaits getCoursesForTeacher
    // to prevent assigning a Promise<Course[]> to a state expecting Course[].
    const loadCourses = async () => {
        if (teacher) {
            try {
                const data = await getCoursesForTeacher(teacher.id);
                setCourses(data);
            } catch (error) {
                console.error("Failed to load courses:", error);
            } finally {
                setIsLoading(false);
            }
        }
    };

    useEffect(() => {
        if (auth?.currentView === 'dashboard') {
            loadCourses();
        }
    }, [auth?.user, auth?.currentView]);
    
    useEffect(() => {
        // Initial load for when component mounts, especially if not on dashboard view initially
        if (teacher && courses.length === 0) {
            loadCourses();
        }
    }, [teacher]);

    
    if (isLoading) {
        return <div className="text-center p-10">Loading teacher data...</div>;
    }

    if (!teacher) {
        return <div className="text-center p-10 text-red-500">Could not load teacher data.</div>;
    }

    const selectedCourse = courses.find(c => c.id === selectedCourseId);

    if (selectedCourse) {
        return <ClassDetailView course={selectedCourse} onBack={() => setSelectedCourseId(null)} onNavigateToProfile={() => auth?.setView('profile')} />;
    }
    
    if (auth?.currentView === 'profile') {
        return <TeacherProfileView onSelectCourse={setSelectedCourseId} />;
    }
    
    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <div className="flex justify-between items-center">
                 <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Your Classes</h1>
            </div>

            {courses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <ClassCard key={course.id} course={course} onClick={() => setSelectedCourseId(course.id)} />
                    ))}
                </div>
            ) : (
                 <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
                    <PresentationChartBarIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500" />
                    <h2 className="mt-4 text-xl font-semibold text-gray-800 dark:text-white">No classes yet</h2>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Your assigned classes will appear here.</p>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;