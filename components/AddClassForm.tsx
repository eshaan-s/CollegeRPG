import React, { useState } from 'react';

interface AddClassFormProps {
    onSubmit: (data: { title: string, courseCode: string, color: string }) => void;
    onCancel: () => void;
}

const availableColors = [
    'bg-blue-500', 'bg-red-500', 'bg-yellow-500', 'bg-green-500',
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-500', 
    'bg-rose-500', 'bg-orange-500'
];

const AddClassForm: React.FC<AddClassFormProps> = ({ onSubmit, onCancel }) => {
    const [title, setTitle] = useState('');
    const [courseCode, setCourseCode] = useState('');
    const [color, setColor] = useState(availableColors[0]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !courseCode || !color) {
            // Simple validation
            return;
        }
        setLoading(true);
        await onSubmit({ title, courseCode, color });
        setLoading(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="class-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Class Title</label>
                <input
                    type="text"
                    id="class-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                />
            </div>
            <div>
                <label htmlFor="course-code" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Course Code</label>
                <input
                    type="text"
                    id="course-code"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Color</label>
                <div className="mt-2 flex flex-wrap gap-3">
                    {availableColors.map(c => (
                        <button
                            type="button"
                            key={c}
                            onClick={() => setColor(c)}
                            className={`h-8 w-8 rounded-full ${c} transition-transform transform hover:scale-110 ${color === c ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-gray-800' : ''}`}
                            aria-label={`Select ${c} color`}
                        />
                    ))}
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
                    {loading ? 'Creating...' : 'Create Class'}
                </button>
            </div>
        </form>
    );
};

export default AddClassForm;
