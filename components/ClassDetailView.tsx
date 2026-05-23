import React, { useState, useEffect, useCallback } from 'react';
import { Course, Assignment, Student } from '../types';
import { getAssignmentsForCourse, createAssignment, getStudentsForCourse } from '../services/api';
import { PlusIcon, ClipboardDocumentListIcon, CalendarDaysIcon, ArrowLeftIcon, UsersIcon } from './icons/Icons';
import Modal from './Modal';
import AddAssignmentForm from './AddAssignmentForm';
import ManageStudentsModal from './ManageStudentsModal';
import AssignmentSubmissionsModal from './AssignmentSubmissionsModal';


interface ClassDetailViewProps {
    course: Course;
    onBack: () => void;
    onNavigateToProfile: () => void;
}

const ClassDetailView: React.FC<ClassDetailViewProps> = ({ course, onBack, onNavigateToProfile }) => {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddAssignmentModalOpen, setAddAssignmentModalOpen] = useState(false);
    const [isManageStudentsModalOpen, setManageStudentsModalOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const courseAssignments = await getAssignmentsForCourse(course.id);
            const courseStudents = await getStudentsForCourse(course.id);
            setAssignments(courseAssignments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
            setStudents(courseStudents);
        } catch (error) {
            console.error("Failed to load course data:", error);
        } finally {
            setIsLoading(false);
        }
    }, [course.id]);


    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleAddAssignment = async (data: { title: string; xp: number; dueDate: string; }) => {
        try {
            await createAssignment(data, course.id);
            loadData();
            setAddAssignmentModalOpen(false);
        } catch (error) {
            console.error("Failed to create assignment:", error);
        }
    };
    
    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <div>
                 <button onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    <ArrowLeftIcon className="h-5 w-5"/>
                    <span>Back</span>
                 </button>
                 <div className={`h-3 ${course.color} rounded-t-2xl`}></div>
                 <div className="bg-white dark:bg-gray-800 shadow-lg rounded-b-2xl p-6">
                    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{course.courseCode}</p>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{course.title}</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                        <span className="font-medium">Instructor:</span>{' '}
                        <button
                            onClick={onNavigateToProfile}
                            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none"
                        >
                            {course.instructor}
                        </button>
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white">
                            <ClipboardDocumentListIcon className="h-7 w-7 text-indigo-500" />
                            Assignments
                        </h2>
                        <button
                            onClick={() => setAddAssignmentModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
                        >
                            <PlusIcon className="h-5 w-5" />
                            Add Assignment
                        </button>
                    </div>
                    
                    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                        {isLoading ? (
                            <p>Loading assignments...</p>
                        ) : assignments.length > 0 ? (
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                {assignments.map(assignment => (
                                    <li key={assignment.id} onClick={() => setSelectedAssignment(assignment)} className="py-4 flex justify-between items-center cursor-pointer rounded-lg -mx-2 px-2 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                                        <div>
                                            <p className="font-medium text-gray-800 dark:text-gray-100">{assignment.title}</p>
                                            <p className="text-sm text-green-500 font-semibold">+{assignment.xp} XP</p>
                                        </div>
                                        <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                                            <CalendarDaysIcon className="h-4 w-4"/>
                                            <span>{new Date(assignment.dueDate).toLocaleDateString()}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-4">No assignments created yet.</p>
                        )}
                    </div>
                </div>
                <div className="space-y-8">
                    <div className="flex justify-between items-center">
                         <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white">
                            <UsersIcon className="h-7 w-7 text-indigo-500" />
                            Enrolled
                        </h2>
                        <button 
                            onClick={() => setManageStudentsModalOpen(true)}
                            className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 font-semibold rounded-lg shadow-sm hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors">
                            View Students
                        </button>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                         {isLoading ? (
                            <p>Loading students...</p>
                        ) : students.length > 0 ? (
                            <ul className="space-y-4">
                                {students.map(student => (
                                    <li key={student.id} className="flex items-center space-x-3">
                                        <img src={student.avatarUrl} alt={student.name} className="h-10 w-10 rounded-full" />
                                        <div>
                                            <p className="font-medium text-gray-800 dark:text-gray-100">{student.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{student.email}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                           <p className="text-gray-500 dark:text-gray-400 text-center py-4">No students enrolled yet.</p>
                        )}
                    </div>
                </div>
            </div>

            <Modal isOpen={isAddAssignmentModalOpen} onClose={() => setAddAssignmentModalOpen(false)} title="Create New Assignment">
                <AddAssignmentForm
                    onSubmit={handleAddAssignment}
                    onCancel={() => setAddAssignmentModalOpen(false)}
                />
            </Modal>
            
            {isManageStudentsModalOpen && (
                <ManageStudentsModal
                    course={course}
                    onClose={() => {
                        setManageStudentsModalOpen(false);
                        loadData(); // Reload data when modal is closed
                    }}
                />
            )}
            
            {selectedAssignment && (
                <AssignmentSubmissionsModal
                    assignment={selectedAssignment}
                    students={students}
                    onClose={() => {
                        setSelectedAssignment(null);
                        loadData();
                    }}
                />
            )}
        </div>
    );
};

export default ClassDetailView;