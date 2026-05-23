import React, { useState, useCallback, useMemo } from 'react';
import LoginPage from './components/LoginPage';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import Header from './components/Header';
import { User, UserRole } from './types';
import { loginUser } from './services/api';

export type View = 'dashboard' | 'profile' | 'friends';

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  currentView: View;
  setView: (view: View) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
}

export const AuthContext = React.createContext<AuthContextType | null>(null);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    setLoading(true);
    setError(null);
    try {
      const { token, user: userData } = await loginUser(email, password, role);
      
      if (userData) {
        localStorage.setItem('authToken', token);
        setUser(userData);
        setCurrentView('dashboard');
        setSelectedCourseId(null);
      } else {
        throw new Error("Invalid email, password, or user role.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    setUser(null);
    setCurrentView('dashboard');
    setSelectedCourseId(null);
  }, []);

  const setView = useCallback((view: View) => {
    setCurrentView(view);
  }, []);

  const setCourseForNav = useCallback((id: string | null) => {
    if (id !== null) {
        setCurrentView('dashboard');
    }
    setSelectedCourseId(id);
  }, []);

  const authContextValue = useMemo(() => ({ user, login, logout, currentView, setView, selectedCourseId, setSelectedCourseId: setCourseForNav }), [user, login, logout, currentView, setView, selectedCourseId, setCourseForNav]);

  const renderContent = () => {
    if (!user) {
      return <LoginPage loading={loading} error={error} />;
    }

    return (
      <>
        <Header />
        <main className="p-4 sm:p-6 lg:p-8">
          {user.role === UserRole.STUDENT ? <StudentDashboard /> : <TeacherDashboard />}
        </main>
      </>
    );
  };
  
  return (
    <AuthContext.Provider value={authContextValue}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
        {renderContent()}
      </div>
    </AuthContext.Provider>
  );
};

export default App;
