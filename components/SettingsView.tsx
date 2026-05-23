
import React, { useContext } from 'react';
import { AuthContext } from '../App';
import { ArrowLeftIcon, Cog6ToothIcon } from './icons/Icons';

const SettingsView: React.FC = () => {
    const auth = useContext(AuthContext);

    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <button onClick={() => auth?.setView('dashboard')} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <ArrowLeftIcon className="h-5 w-5"/>
                <span>Back to Dashboard</span>
            </button>
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
                <Cog6ToothIcon className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500" />
                <h1 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">Settings</h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">This feature is under development.</p>
            </div>
        </div>
    );
};
export default SettingsView;
