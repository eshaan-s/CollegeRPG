import React, { useState, useRef } from 'react';
import { Assignment } from '../types';
import { CalendarDaysIcon, DocumentArrowUpIcon, DocumentCheckIcon, XCircleIcon, ChatBubbleLeftEllipsisIcon, ChevronDownIcon } from './icons/Icons';
import { isDueSoon, isOverdue } from '../utils/dateUtils';

interface AssignmentItemProps {
    assignment: Assignment;
    onSubmit: (id: string, file: File) => void;
}

const AssignmentItem: React.FC<AssignmentItemProps> = ({ assignment, onSubmit }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const dueDate = new Date(assignment.dueDate);
    
    const isNotSubmitted = !assignment.isSubmitted;
    const isOverdueFlag = isNotSubmitted && isOverdue(assignment.dueDate);
    const isDueSoonFlag = isNotSubmitted && isDueSoon(assignment.dueDate);


    const formattedDate = dueDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
    });

    const dateColor = isOverdueFlag
        ? 'text-red-500 dark:text-red-400'
        : isDueSoonFlag ? 'text-amber-600 dark:text-amber-400' : 'text-gray-500 dark:text-gray-400';
        
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setSelectedFile(event.target.files[0]);
        }
    };
    
    const handleSubmit = async () => {
        if (!selectedFile) return;
        setIsSubmitting(true);
        await onSubmit(assignment.id, selectedFile);
        // isSubmitting will remain true as the component will re-render in a submitted state
    };

    const renderActionArea = () => {
        if (assignment.isSubmitted) {
            return (
                <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between text-sm p-2 bg-green-50 dark:bg-green-900/50 rounded-md">
                        <div className="flex items-center gap-2 min-w-0">
                            <DocumentCheckIcon className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                            <div className="min-w-0">
                                <span className="font-medium text-green-700 dark:text-green-300">Submitted</span>
                                {assignment.submittedFile?.dataUrl ? (
                                     <a 
                                        href={assignment.submittedFile.dataUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="block truncate text-indigo-600 dark:text-indigo-400 text-xs hover:underline"
                                      >
                                        {assignment.submittedFile?.name}
                                      </a>
                                ) : (
                                    <p className="truncate text-gray-700 dark:text-gray-300 text-xs">{assignment.submittedFile?.name}</p>
                                )}
                            </div>
                        </div>
                        {assignment.grade && (
                            <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/50 px-3 py-1 rounded-full">{assignment.grade}</span>
                        )}
                    </div>
                    {assignment.feedback && (
                        <div className="mt-2">
                            <button
                                onClick={() => setIsFeedbackVisible(!isFeedbackVisible)}
                                className="flex items-center justify-between w-full text-left p-2 rounded-md bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                aria-expanded={isFeedbackVisible}
                                aria-controls={`feedback-${assignment.id}`}
                            >
                                <span className="flex items-center gap-2 font-medium text-sm text-gray-700 dark:text-gray-300">
                                    <ChatBubbleLeftEllipsisIcon className="h-5 w-5 text-gray-500" />
                                    {isFeedbackVisible ? 'Hide Feedback' : 'View Feedback'}
                                </span>
                                <ChevronDownIcon className={`h-5 w-5 text-gray-500 transition-transform duration-300 ${isFeedbackVisible ? 'transform rotate-180' : ''}`} />
                            </button>
                            <div
                                id={`feedback-${assignment.id}`}
                                className={`transition-all duration-300 ease-in-out overflow-hidden ${isFeedbackVisible ? 'max-h-96 pt-2' : 'max-h-0'}`}
                            >
                                <div className="p-3 bg-amber-50 dark:bg-amber-900/30 rounded-md border-l-4 border-amber-400">
                                    <p className="text-sm text-amber-700 dark:text-amber-300 whitespace-pre-wrap">{assignment.feedback}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        if (selectedFile) {
            return (
                <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 p-2 bg-gray-100 dark:bg-gray-700 rounded-md">
                        <DocumentArrowUpIcon className="h-5 w-5 text-indigo-500" />
                        <span className="font-medium truncate">{selectedFile.name}</span>
                        <button onClick={() => setSelectedFile(null)} className="ml-auto p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                           <XCircleIcon className="h-5 w-5 text-gray-500"/>
                        </button>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full text-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:bg-indigo-400">
                        {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
                    </button>
                </div>
            )
        }
        
        return (
             <div className="mt-2">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full text-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors">
                    Upload Document
                </button>
             </div>
        );
    }
    
    const borderClass = isOverdueFlag ? 'border-red-400 dark:border-red-500' : isDueSoonFlag ? 'border-amber-400 dark:border-amber-500' : 'border-gray-200 dark:border-gray-700';

    return (
        <div className={`p-4 rounded-lg border bg-white dark:bg-gray-800 ${borderClass}`}>
            <div className="flex items-start justify-between">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className={`font-medium text-gray-800 dark:text-gray-100`}>
                            {assignment.title}
                        </p>
                         {isOverdueFlag && <span className="text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">OVERDUE</span>}
                         {isDueSoonFlag && <span className="text-xs font-bold text-amber-800 bg-amber-200 dark:bg-amber-800/50 dark:text-amber-200 px-2 py-0.5 rounded-full">DUE SOON</span>}
                    </div>
                    <p className={`text-sm text-gray-500 dark:text-gray-400`}>
                        {assignment.course}
                    </p>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                    <div className={`flex items-center justify-end space-x-1 text-sm font-semibold ${dateColor}`}>
                        <CalendarDaysIcon className="h-4 w-4" />
                        <span>{formattedDate}</span>
                    </div>
                    <p className="text-xs font-bold text-green-500">
                        +{assignment.xp} XP
                    </p>
                </div>
            </div>
            {renderActionArea()}
        </div>
    );
};

export default AssignmentItem;