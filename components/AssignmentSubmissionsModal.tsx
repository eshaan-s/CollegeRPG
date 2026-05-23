import React, { FC, useMemo, useState, useEffect } from 'react';
import { Assignment, Student } from '../types';
import Modal from './Modal';
import { CalendarDaysIcon, DocumentTextIcon, ArrowPathIcon, CheckIcon } from './icons/Icons';
import { gradeAssignment } from '../services/api';

interface AssignmentSubmissionsModalProps {
  assignment: Assignment;
  students: Student[];
  onClose: () => void;
}

type SavingState = 'idle' | 'saving' | 'saved';

interface StudentListProps {
  studentList: Student[];
  isSubmittedList: boolean;
  assignmentId: string;
  grades: Record<string, { grade: string; feedback: string }>;
  savingStates: Record<string, SavingState>;
  onGradeChange: (studentId: string, field: 'grade' | 'feedback', value: string) => void;
  onSaveGrade: (studentId: string) => void;
}

const StudentListItem: FC<Omit<StudentListProps, 'studentList'> & {student: Student}> = ({
  student,
  isSubmittedList,
  assignmentId,
  grades,
  savingStates,
  onGradeChange,
  onSaveGrade,
}) => {
  const studentAssignment = student.assignments.find(a => a.id === assignmentId);
  const currentGrade = grades[student.id]?.grade ?? '';
  const currentFeedback = grades[student.id]?.feedback ?? '';
  const savingState = savingStates[student.id] || 'idle';

  return (
    <li className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center min-w-0">
          <img src={student.avatarUrl} alt={student.name} className="h-8 w-8 rounded-full mr-3 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{student.name}</p>
            {isSubmittedList && studentAssignment?.submittedFile && (
              <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 truncate">
                <DocumentTextIcon className="h-3 w-3" />
                {studentAssignment.submittedFile.name}
              </p>
            )}
          </div>
        </div>
        {isSubmittedList && studentAssignment?.submittedFile && (
          <a
            href={studentAssignment.submittedFile.dataUrl}
            download={studentAssignment.submittedFile.name}
            className="ml-4 flex-shrink-0 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Download
          </a>
        )}
      </div>
      {isSubmittedList && (
        <div className="mt-3 space-y-2 pl-11">
          <div>
            <label htmlFor={`grade-${student.id}`} className="sr-only">Grade</label>
            <input
              type="text"
              id={`grade-${student.id}`}
              placeholder="Grade (e.g., A+, 95%)"
              value={currentGrade}
              onChange={(e) => onGradeChange(student.id, 'grade', e.target.value)}
              className="block w-full px-2 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label htmlFor={`feedback-${student.id}`} className="sr-only">Feedback</label>
            <textarea
              id={`feedback-${student.id}`}
              placeholder="Add feedback..."
              value={currentFeedback}
              onChange={(e) => onGradeChange(student.id, 'feedback', e.target.value)}
              rows={2}
              className="block w-full px-2 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => onSaveGrade(student.id)}
              disabled={savingState === 'saving'}
              className={`flex items-center justify-center gap-2 w-24 h-9 px-3 py-1.5 text-sm font-semibold rounded-md shadow-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-wait
              ${savingState === 'saved' ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              {savingState === 'saving' && <ArrowPathIcon className="h-4 w-4 animate-spin" />}
              {savingState === 'saved' && <CheckIcon className="h-5 w-5" />}
              {savingState === 'idle' && 'Save'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
};


const StudentList: FC<StudentListProps> = (props) => (
  <ul className="space-y-3">
    {props.studentList.map(student => (
      <StudentListItem key={student.id} student={student} {...props} />
    ))}
    {props.studentList.length === 0 && (
      <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-3">None</p>
    )}
  </ul>
);

const AssignmentSubmissionsModal: FC<AssignmentSubmissionsModalProps> = ({ assignment, students, onClose }) => {
  const [grades, setGrades] = useState<Record<string, { grade: string; feedback: string }>>({});
  const [savingStates, setSavingStates] = useState<Record<string, SavingState>>({});

  useEffect(() => {
    const initialGrades: Record<string, { grade: string; feedback: string }> = {};
    const initialSavingStates: Record<string, SavingState> = {};

    students.forEach(student => {
      const studentAssignment = student.assignments.find(a => a.id === assignment.id);
      if (studentAssignment && (studentAssignment.grade || studentAssignment.feedback)) {
        initialGrades[student.id] = {
          grade: studentAssignment.grade || '',
          feedback: studentAssignment.feedback || '',
        };
      }
      initialSavingStates[student.id] = 'idle';
    });

    setGrades(initialGrades);
    setSavingStates(initialSavingStates);
  }, [students, assignment.id]);

  const { submittedStudents, notSubmittedStudents } = useMemo(() => {
    const submitted: Student[] = [];
    const notSubmitted: Student[] = [];
    
    students.forEach(student => {
      const studentAssignment = student.assignments.find(a => a.id === assignment.id);
      if (studentAssignment?.isSubmitted) {
        submitted.push(student);
      } else {
        notSubmitted.push(student);
      }
    });

    return { submittedStudents: submitted, notSubmittedStudents: notSubmitted };
  }, [students, assignment.id]);

  const handleGradeChange = (studentId: string, field: 'grade' | 'feedback', value: string) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { grade: '', feedback: '' }),
        [field]: value,
      },
    }));
     setSavingStates(prev => ({ ...prev, [studentId]: 'idle' }));
  };

  const handleSaveGrade = async (studentId: string) => {
    setSavingStates(prev => ({ ...prev, [studentId]: 'saving' }));
    try {
      const { grade = '', feedback = '' } = grades[studentId] || {};
      await gradeAssignment(studentId, assignment.id, grade, feedback);
      setSavingStates(prev => ({ ...prev, [studentId]: 'saved' }));
      setTimeout(() => setSavingStates(prev => ({ ...prev, [studentId]: 'idle' })), 2000);
    } catch (error) {
      console.error("Failed to save grade", error);
      setSavingStates(prev => ({ ...prev, [studentId]: 'idle' }));
    }
  };

  const studentListProps = {
    assignmentId: assignment.id,
    grades,
    savingStates,
    onGradeChange: handleGradeChange,
    onSaveGrade: handleSaveGrade,
  };
  
  return (
    <Modal isOpen={true} onClose={onClose} title="Assignment Submissions">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{assignment.title}</h3>
          <div className="flex items-center space-x-4 text-sm mt-1">
            <p className="font-semibold text-green-500">+{assignment.xp} XP</p>
            <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                <CalendarDaysIcon className="h-4 w-4"/>
                <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
          <div>
            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">
              Submitted ({submittedStudents.length}/{students.length})
            </h4>
            <div className="p-2 border rounded-lg bg-gray-100 dark:bg-gray-900/50">
              <StudentList studentList={submittedStudents} isSubmittedList={true} {...studentListProps} />
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">
              Not Submitted ({notSubmittedStudents.length}/{students.length})
            </h4>
            <div className="p-2 border rounded-lg bg-gray-100 dark:bg-gray-900/50">
              <StudentList studentList={notSubmittedStudents} isSubmittedList={false} {...studentListProps} />
            </div>
          </div>
        </div>
        
        <div className="flex justify-end pt-4">
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                Done
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default AssignmentSubmissionsModal;