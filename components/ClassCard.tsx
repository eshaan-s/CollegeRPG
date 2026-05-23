import React from 'react';
import { Course } from '../types';

interface ClassCardProps {
    course: Course;
    onClick?: () => void;
}

const ClassCard: React.FC<ClassCardProps> = ({ course, onClick }) => {
    const cardClasses = "bg-white dark:bg-gray-800 shadow-lg rounded-2xl overflow-hidden transition-transform duration-300" + (onClick ? " transform hover:-translate-y-1 cursor-pointer" : "");

    return (
        <div className={cardClasses} onClick={onClick}>
            <div className={`h-3 ${course.color}`}></div>
            <div className="p-6">
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{course.courseCode}</p>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mt-1">{course.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                    <span className="font-medium">Instructor:</span> {course.instructor}
                </p>
            </div>
        </div>
    );
};

export default ClassCard;