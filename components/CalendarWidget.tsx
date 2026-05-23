import React, { useState, useMemo } from 'react';
import { Assignment, Activity } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './icons/Icons';

interface CalendarWidgetProps {
    assignments: Assignment[];
    activities: Activity[];
    onAssignmentClick: (assignment: Assignment) => void;
    onActivityClick: (activity: Activity) => void;
}

const CalendarWidget: React.FC<CalendarWidgetProps> = ({ assignments, activities, onAssignmentClick, onActivityClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const assignmentDates = useMemo(() => {
        const dates = new Set<string>();
        assignments.forEach(a => {
            if (!a.isSubmitted) {
                dates.add(new Date(a.dueDate).toDateString());
            }
        });
        return dates;
    }, [assignments]);

    const activityDates = useMemo(() => {
        const dates = new Set<string>();
        activities.forEach(act => {
            dates.add(new Date(act.date).toDateString());
        });
        return dates;
    }, [activities]);
    
    const selectedAssignments = useMemo(() => {
        return assignments
            .filter(a => !a.isSubmitted && new Date(a.dueDate).toDateString() === selectedDate.toDateString())
            .sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }, [selectedDate, assignments]);

    const selectedActivities = useMemo(() => {
        return activities
            .filter(act => new Date(act.date).toDateString() === selectedDate.toDateString())
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [selectedDate, activities]);

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const days = [];
    // Add days from previous month
    for (let i = 0; i < firstDayOfMonth.getDay(); i++) {
        days.push(<div key={`prev-${i}`} className="text-center py-2"></div>);
    }
    // Add days of current month
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
        const dateString = date.toDateString();
        const isToday = dateString === new Date().toDateString();
        const isSelected = dateString === selectedDate.toDateString();
        const hasAssignment = assignmentDates.has(dateString);
        const hasActivity = activityDates.has(dateString);

        let dayClasses = "relative w-9 h-9 flex items-center justify-center rounded-full cursor-pointer transition-colors duration-200 text-base ";
        if (isSelected) {
            dayClasses += "bg-indigo-600 text-white font-bold ";
        } else if (isToday) {
            dayClasses += "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 font-semibold ";
        } else {
            dayClasses += "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 ";
        }
        
        const dotBaseClasses = `absolute bottom-1 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : ''}`;
        
        days.push(
            <div key={i} className="flex justify-center items-center">
                <button onClick={() => setSelectedDate(date)} className={dayClasses}>
                    {i}
                    {hasAssignment && !hasActivity && <span className={`${dotBaseClasses} bg-rose-500`}></span>}
                    {!hasAssignment && hasActivity && <span className={`${dotBaseClasses} bg-cyan-500`}></span>}
                    {hasAssignment && hasActivity && <span className={`${dotBaseClasses} bg-purple-500`}></span>}
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-2 lg:p-3 space-y-2">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                    {currentDate.toLocaleString('default', { month: 'long' })} {currentDate.getFullYear()}
                </h3>
                <div className="flex items-center space-x-1">
                    <button onClick={handlePrevMonth} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    <button onClick={handleNextMonth} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <ChevronRightIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-y-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="text-center text-sm font-semibold text-gray-500 dark:text-gray-400">{day}</div>
                ))}
                {days}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
                <h4 className="text-base font-semibold text-gray-800 dark:text-white">
                    Schedule for {selectedDate.toLocaleDateString('default', { month: 'long', day: 'numeric' })}
                </h4>
                <div className="mt-2 space-y-3">
                    {selectedAssignments.length > 0 && (
                        <div>
                            <h5 className="text-xs font-bold uppercase text-gray-400 dark:text-gray-500 mb-1">Assignments Due</h5>
                            <div className="space-y-2">
                                {selectedAssignments.map(assignment => (
                                    <div 
                                        key={assignment.id} 
                                        onClick={() => onAssignmentClick(assignment)}
                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                                    >
                                        <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{assignment.title}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{assignment.course}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {selectedActivities.length > 0 && (
                        <div>
                            <h5 className="text-xs font-bold uppercase text-gray-400 dark:text-gray-500 mb-1">My Events</h5>
                            <div className="space-y-2">
                                {selectedActivities.map(activity => (
                                    <div
                                        key={activity.id}
                                        onClick={() => onActivityClick(activity)}
                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700/50 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                                    >
                                        <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{activity.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(activity.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {selectedAssignments.length === 0 && selectedActivities.length === 0 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-3">Nothing scheduled for this day.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CalendarWidget;