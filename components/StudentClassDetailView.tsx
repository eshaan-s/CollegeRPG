
import React from 'react';
import { Course, Assignment } from '../types';
import { ArrowLeftIcon, ClipboardDocumentListIcon } from './icons/Icons';
import AssignmentItem from './AssignmentItem';

interface StudentClassDetailViewProps {
    course: Course;
    assignments: Assignment[];
    onBack: () => void;
    onAssignmentSubmit: (id: string, file: File) => void;
}

const StudentClassDetailView: React.FC<StudentClassDetailViewProps> = ({ course, assignments, onBack, onAssignmentSubmit }) => {
    
    const courseAssignments = assignments
        .filter(a => a.course === course.courseCode)
        .sort((a, b) => {
            // Sort by submitted status (unsubmitted first), then by due date
            if (a.isSubmitted !== b.isSubmitted) {
                return a.isSubmitted ? 1 : -1;
            }
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });

    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <div>
                 <button onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    <ArrowLeftIcon className="h-5 w-5"/>
                    
                 </button>
                 <div className={`h-3 ${course.color} rounded-t-2xl`}></div>
                 <div className="bg-white dark:bg-gray-800 shadow-lg rounded-b-2xl p-6">
                    <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{course.courseCode}</p>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{course.title}</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                        <span className="font-medium">Instructor:</span> {course.instructor}
                    </p>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <ClipboardDocumentListIcon className="h-7 w-7 text-indigo-500" />
                    All Assignments
                </h2>
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6 space-y-4">
                    {courseAssignments.length > 0 ? (
                        courseAssignments.map((assignment) => (
                            <AssignmentItem 
                                key={assignment.id} 
                                assignment={assignment} 
                                onSubmit={onAssignmentSubmit}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-4">No assignments for this class yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentClassDetailView;