import React, { useState, useMemo, FC, useContext } from 'react';
import { AuthContext } from '../App';
import { Student } from '../types';
import { UserGroupIcon, UserPlusIcon, ArrowPathIcon, CheckIcon, XCircleIcon, PaperAirplaneIcon, UserMinusIcon, ArrowLeftIcon } from './icons/Icons';

type ActiveTab = 'friends' | 'requests' | 'find';

interface FriendsViewProps {
    currentUser: Student;
    allStudents: Student[];
    onSendRequest: (toStudentId: string) => Promise<void>;
    onAcceptRequest: (fromStudentId: string) => Promise<void>;
    onDeclineRequest: (fromStudentId: string) => Promise<void>;
    onRemoveFriend: (friendId: string) => Promise<void>;
    onViewProfile: (studentId: string) => void;
}

const FriendsView: FC<FriendsViewProps> = ({ 
    currentUser, allStudents, onSendRequest, onAcceptRequest, onDeclineRequest, onRemoveFriend, onViewProfile
}) => {
    const auth = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState<ActiveTab>('friends');
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

    const handleAction = async (studentId: string, action: () => Promise<void>) => {
        setUpdatingIds(prev => new Set(prev).add(studentId));
        try {
            await action();
        } catch (error) {
            console.error("Friend action failed:", error);
        } finally {
            setUpdatingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(studentId);
                return newSet;
            });
        }
    };
    
    const { friends, requests, others } = useMemo(() => {
        const studentMap = new Map(allStudents.map(s => [s.id, s]));
        const friendsList = (currentUser.friendIds || []).map(id => studentMap.get(id)).filter(Boolean) as Student[];
        const requestsList = (currentUser.incomingFriendRequestIds || []).map(id => studentMap.get(id)).filter(Boolean) as Student[];
        
        const otherStudents = allStudents.filter(s => 
            s.id !== currentUser.id && 
            !currentUser.friendIds?.includes(s.id)
        );

        return { friends: friendsList, requests: requestsList, others: otherStudents };
    }, [currentUser, allStudents]);

    const searchResults = useMemo(() => {
        if (!searchTerm) return [];
        return others.filter(student => student.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [searchTerm, others]);

    const TabButton: FC<{ tab: ActiveTab, label: string, count?: number }> = ({ tab, label, count }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center justify-center gap-2 w-full px-4 py-3 font-semibold text-sm rounded-lg transition-colors duration-200 ${activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
        >
            {label}
            {typeof count === 'number' && count > 0 && (
                <span className={`min-w-[20px] h-5 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold rounded-full ${activeTab === tab ? 'bg-white text-indigo-600' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-200'}`}>
                    {count}
                </span>
            )}
        </button>
    );

    return (
        <div className="container mx-auto max-w-4xl space-y-8">
            <button onClick={() => auth?.setView('dashboard')} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <ArrowLeftIcon className="h-5 w-5"/>
                <span>Back to Dashboard</span>
            </button>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
                <UserGroupIcon className="h-8 w-8 text-indigo-500" />
                Friends
            </h1>

            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-2">
                <div className="flex gap-2">
                    <TabButton tab="friends" label="My Friends" count={friends.length} />
                    <TabButton tab="requests" label="Requests" count={requests.length} />
                    <TabButton tab="find" label="Find Students" />
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6 min-h-[400px]">
                {activeTab === 'friends' && <StudentList title="My Friends" students={friends} updatingIds={updatingIds} onAction={handleAction} onRemoveFriend={onRemoveFriend} onViewProfile={onViewProfile} />}
                {activeTab === 'requests' && <StudentList title="Friend Requests" students={requests} updatingIds={updatingIds} onAction={handleAction} onAcceptRequest={onAcceptRequest} onDeclineRequest={onDeclineRequest} />}
                {activeTab === 'find' && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Find New Friends</h2>
                        <input
                            type="search"
                            placeholder="Search by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <StudentList title="Search Results" students={searchResults} currentUser={currentUser} updatingIds={updatingIds} onAction={handleAction} onSendRequest={onSendRequest} />
                    </div>
                )}
            </div>
        </div>
    );
};

const StudentList: FC<{
    title: string,
    students: Student[],
    currentUser?: Student,
    updatingIds: Set<string>,
    onAction: (studentId: string, action: () => Promise<void>) => void,
    onSendRequest?: (toStudentId: string) => Promise<void>,
    onAcceptRequest?: (fromStudentId: string) => Promise<void>,
    onDeclineRequest?: (fromStudentId: string) => Promise<void>,
    onRemoveFriend?: (friendId: string) => Promise<void>,
    onViewProfile?: (studentId: string) => void,
}> = ({ title, students, currentUser, updatingIds, onAction, onSendRequest, onAcceptRequest, onDeclineRequest, onRemoveFriend, onViewProfile }) => {
    if (students.length === 0) {
        return <p className="text-center text-gray-500 dark:text-gray-400 py-10">
            {title === "Search Results" ? "No students found." : `No ${title.toLowerCase()} to show.`}
        </p>
    }

    return (
        <ul className="space-y-3">
            {students.map(student => (
                <li key={student.id} className={`flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 ${onViewProfile ? 'hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors' : ''}`}>
                    <div 
                        className={`flex items-center space-x-4 min-w-0 ${onViewProfile ? 'cursor-pointer flex-grow' : ''}`}
                        onClick={onViewProfile ? () => onViewProfile(student.id) : undefined}
                    >
                        <img src={student.avatarUrl} alt={student.name} className="h-12 w-12 rounded-full" />
                        <div className="min-w-0">
                            <p className="font-semibold text-gray-800 dark:text-white truncate">{student.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Level {student.academicLevel}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                        {updatingIds.has(student.id) ? (
                            <ArrowPathIcon className="h-6 w-6 animate-spin text-gray-400" />
                        ) : (
                            <>
                            {onSendRequest && currentUser && <AddFriendButton student={student} currentUser={currentUser} onAction={onAction} onSendRequest={onSendRequest} />}
                            {onAcceptRequest && onDeclineRequest && <RequestButtons studentId={student.id} onAction={onAction} onAcceptRequest={onAcceptRequest} onDeclineRequest={onDeclineRequest} />}
                            {onRemoveFriend && <RemoveFriendButton studentId={student.id} onAction={onAction} onRemoveFriend={onRemoveFriend} />}
                            </>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
};

const AddFriendButton: FC<{student: Student, currentUser: Student, onAction: any, onSendRequest: any}> = ({ student, currentUser, onAction, onSendRequest}) => {
    if (currentUser.outgoingFriendRequestIds.includes(student.id)) {
        return <button disabled className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-gray-200 text-gray-500 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed">
            <PaperAirplaneIcon className="h-4 w-4" /> Sent
        </button>
    }
     if (currentUser.incomingFriendRequestIds.includes(student.id)) {
        return <span className="px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">Respond</span>
    }
    return <button onClick={() => onAction(student.id, () => onSendRequest(student.id))} className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-colors">
        <UserPlusIcon className="h-4 w-4"/> Add
    </button>
};

const RequestButtons: FC<{studentId: string, onAction: any, onAcceptRequest: any, onDeclineRequest: any}> = ({ studentId, onAction, onAcceptRequest, onDeclineRequest }) => (
    <>
        <button onClick={() => onAction(studentId, () => onAcceptRequest(studentId))} className="p-2 rounded-full hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"><CheckIcon className="h-5 w-5 text-green-500"/></button>
        <button onClick={() => onAction(studentId, () => onDeclineRequest(studentId))} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"><XCircleIcon className="h-5 w-5 text-red-500"/></button>
    </>
);

const RemoveFriendButton: FC<{studentId: string, onAction: any, onRemoveFriend: any}> = ({ studentId, onAction, onRemoveFriend }) => (
    <button onClick={() => onAction(studentId, () => onRemoveFriend(studentId))} className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900 transition-colors">
        <UserMinusIcon className="h-4 w-4"/> Remove
    </button>
);

export default FriendsView;