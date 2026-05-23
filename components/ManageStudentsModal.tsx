import React, { useState, useEffect, useMemo, FC } from 'react';
import { Course, Student } from '../types';
import { getAllStudents } from '../services/api';
import Modal from './Modal';

interface ManageStudentsModalProps {
  course: Course;
  onClose: () => void;
}

const EnrolledStudentList: FC<{ students: Student[] }> = ({ students }) => (
    <ul className="space-y-2">
      {students.map(student => (
        <li key={student.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-center space-x-3">
            <img src={student.avatarUrl} alt={student.name} className="h-8 w-8 rounded-full" />
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{student.name}</span>
          </div>
        </li>
      ))}
      {students.length === 0 && <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">No students are enrolled in this class.</p>}
    </ul>
);

const ManageStudentsModal: FC<ManageStudentsModalProps> = ({ course, onClose }) => {
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      setIsLoading(true);
      try {
        const students = await getAllStudents();
        setAllStudents(students);
      } catch (error) {
        console.error("Failed to fetch students", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const enrolledStudents = useMemo(() => {
    const enrolledIds = new Set(course.studentIds);
    return allStudents.filter(student => enrolledIds.has(student.id));
  }, [allStudents, course.studentIds]);

  return (
    <Modal isOpen={true} onClose={onClose} title={`Students in ${course.courseCode}`}>
      {isLoading ? (
        <div className="text-center p-8">Loading students...</div>
      ) : (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Enrolled Students ({enrolledStudents.length})</h3>
            <div className="p-2 border rounded-lg bg-gray-100 dark:bg-gray-900/50">
              <EnrolledStudentList students={enrolledStudents} />
            </div>
          </div>
        </div>
      )}
      <div className="flex justify-end pt-6">
        <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
            Done
        </button>
      </div>
    </Modal>
  );
};

export default ManageStudentsModal;