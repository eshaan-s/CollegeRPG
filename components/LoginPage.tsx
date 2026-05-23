
import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import { UserRole } from '../types';
import { UserIcon, ArrowPathIcon } from './icons/Icons';

interface LoginPageProps {
    loading: boolean;
    error: string | null;
}

const LoginPage: React.FC<LoginPageProps> = ({ loading, error }) => {
    const auth = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.STUDENT);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (auth && email && password) {
            auth.login(email, password, role);
        }
    };

    const handleDemoLogin = (demoRole: UserRole, demoEmail: string) => {
        const demoPassword = 'password123';
        setRole(demoRole);
        setEmail(demoEmail);
        setPassword(demoPassword);
        if(auth) {
            auth.login(demoEmail, demoPassword, demoRole);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <img src="components/CollegeRPGLogo.png" alt="CollegeRPG Logo" className="mx-auto h-24 w-auto rounded-lg shadow-md" />
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Welcome to CollegeRPG
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Your academic adventure awaits.
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-2xl p-8 space-y-6">
                    <div className="flex border border-gray-200 dark:border-gray-700 rounded-lg p-1">
                        <button
                            onClick={() => setRole(UserRole.STUDENT)}
                            className={`w-1/2 py-2.5 text-sm font-medium rounded-md transition-colors duration-300 ${role === UserRole.STUDENT ? 'bg-indigo-600 text-white shadow' : 'text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                            Student
                        </button>
                        <button
                            onClick={() => setRole(UserRole.TEACHER)}
                            className={`w-1/2 py-2.5 text-sm font-medium rounded-md transition-colors duration-300 ${role === UserRole.TEACHER ? 'bg-indigo-600 text-white shadow' : 'text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                            Teacher
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email address</label>
                            <div className="mt-1">
                                <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}
                                    className="block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    placeholder="you@example.com" />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                            <div className="mt-1">
                                <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}
                                    className="block w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    placeholder="••••••••" />
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                        <div>
                            <button type="submit" disabled={loading}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors duration-300">
                                {loading ? <ArrowPathIcon className="animate-spin h-5 w-5" /> : 'Sign in'}
                            </button>
                        </div>
                    </form>

                     <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white dark:bg-gray-800 px-2 text-sm text-gray-500 dark:text-gray-400">Or use a demo account</span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button type="button" onClick={() => handleDemoLogin(UserRole.STUDENT, 'student@example.com')} disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors">
                            <UserIcon className="h-5 w-5"/> Demo Student
                        </button>
                        <button type="button" onClick={() => handleDemoLogin(UserRole.TEACHER, 'teacher@example.com')} disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors">
                           <UserIcon className="h-5 w-5"/> Demo Teacher
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default LoginPage;
