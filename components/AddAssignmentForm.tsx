import React, { useState } from 'react';

interface AddAssignmentFormProps {
  onSubmit: (data: { title: string; xp: number; dueDate: string }) => Promise<void>;
  onCancel: () => void;
}

const AddAssignmentForm: React.FC<AddAssignmentFormProps> = ({ onSubmit, onCancel }) => {
  const [title, setTitle] = useState('');
  const [xp, setXp] = useState(100);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || xp <= 0 || !dueDate) {
      return;
    }
    setLoading(true);
    await onSubmit({ title, xp: Number(xp), dueDate });
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="assignment-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Assignment Title
        </label>
        <input
          type="text"
          id="assignment-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
            <label htmlFor="assignment-xp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            XP Value
            </label>
            <input
            type="number"
            id="assignment-xp"
            value={xp}
            onChange={(e) => setXp(Number(e.target.value))}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
            min="1"
            />
        </div>
        <div>
            <label htmlFor="assignment-due-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Due Date
            </label>
            <input
            type="date"
            id="assignment-due-date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
            />
        </div>
      </div>
       <div className="flex justify-end gap-4 pt-4">
            <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
            >
                {loading ? 'Creating...' : 'Create Assignment'}
            </button>
        </div>
    </form>
  );
};

export default AddAssignmentForm;
