import React, { useState, useContext, useEffect, useMemo } from 'react';
import { AuthContext } from '../App';
import { Assignment, Course, Student, XP_PER_LEVEL, UserRole, Club, Activity, XP_PER_CLUB } from '../types';
import { 
    updateAssignment, getAllStudents, getClubs, getActivities, joinClub, leaveClub,
    sendFriendRequest, acceptFriendRequest, declineFriendRequest, removeFriend,
    enrollInActivity, unenrollFromActivity, getStudentData
} from '../services/api';
import XpBar from './XpBar';
import ClassCard from './ClassCard';
import { BookOpenIcon, BuildingLibraryIcon, TrophyIcon } from './icons/Icons';
import StudentClassDetailView from './StudentClassDetailView';
import ClubsAndActivitiesView from './ClubsAndActivitiesView';
import RankingView from './RankingView';
import ProfileView from './ProfileView';
import FriendsView from './FriendsView';
import ClubDetailView from './ClubDetailView';
import FriendProfileView from './FriendProfileView';
import CalendarWidget from './CalendarWidget';
import EventRegistrationPage from './ActivityDetailView';


type Tab = 'classes' | 'clubs' | 'ranking';

const StudentDashboard: React.FC = () => {
    const auth = useContext(AuthContext);
    const [studentData, setStudentData] = useState<Student | null>(null);
    const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
    const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('classes');
    const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
    
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [allClubs, setAllClubs] = useState<Club[]>([]);
    const [allActivities, setAllActivities] = useState<Activity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [updatingClubId, setUpdatingClubId] = useState<string | null>(null);
    const [updatingActivityId, setUpdatingActivityId] = useState<string | null>(null);


    useEffect(() => {
        const loadInitialData = async () => {
            if (auth?.user?.role === UserRole.STUDENT) {
                setIsLoading(true);
                try {
                    const detailedStudent = await getStudentData(auth.user.id);
                    setStudentData(detailedStudent);

                    const [students, clubs, activities] = await Promise.all([
                        getAllStudents(), getClubs(), getActivities()
                    ]);
                    setAllStudents(students);
                    setAllClubs(clubs);
                    setAllActivities(activities.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
                } catch (error) {
                    console.error("Failed to load dashboard data:", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        
        loadInitialData();
    }, [auth?.user]);
    
    const handleAssignmentSubmit = async (assignmentId: string, file: File) => {
        if (!studentData) return;
        
        try {
            const updatedAssignment = await updateAssignment(assignmentId, file);

            setStudentData(prevData => {
                if (!prevData) return null;
                const newAssignments = prevData.assignments.map(a => a.id === assignmentId ? updatedAssignment : a);
                const newAcademicXp = newAssignments.filter(a => a.isSubmitted).reduce((sum, a) => sum + a.xp, 0);
                const newAcademicLevel = 1 + Math.floor(newAcademicXp / XP_PER_LEVEL);
                const updatedStudent = { ...prevData, assignments: newAssignments, academicXp: newAcademicXp, academicLevel: newAcademicLevel };
                
                return updatedStudent;
            });
        } catch (error) {
            console.error("Failed to update assignment", error);
        }
    };
    
    const handleJoinClub = async (clubId: string) => {
        if (!studentData) return;
        setUpdatingClubId(clubId);
        try {
            await joinClub(clubId);
            setStudentData(prev => {
                if (!prev) return null;
                const newClubIds = [...prev.clubIds, clubId];
                const newCulturalXp = prev.culturalXp + XP_PER_CLUB;
                const newCulturalLevel = 1 + Math.floor(newCulturalXp / XP_PER_LEVEL);
                return { ...prev, clubIds: newClubIds, culturalXp: newCulturalXp, culturalLevel: newCulturalLevel };
            });
        } catch (error) {
            console.error("Failed to join club", error);
        } finally {
            setUpdatingClubId(null);
        }
    };
    
    const handleLeaveClub = async (clubId: string) => {
        if (!studentData) return;
        setUpdatingClubId(clubId);
        try {
            await leaveClub(clubId);
            setStudentData(prev => {
                if (!prev) return null;
                const newClubIds = prev.clubIds.filter(id => id !== clubId);
                const newCulturalXp = prev.culturalXp - XP_PER_CLUB;
                const newCulturalLevel = 1 + Math.floor(newCulturalXp / XP_PER_LEVEL);
                return { ...prev, clubIds: newClubIds, culturalXp: newCulturalXp, culturalLevel: newCulturalLevel };
            });
        } catch (error) {
            console.error("Failed to leave club", error);
        } finally {
            setUpdatingClubId(null);
        }
    };

    const handleEnrollInActivity = async (activityId: string) => {
        if (!studentData) return;
        setUpdatingActivityId(activityId);
        try {
            await enrollInActivity(activityId);
            setStudentData(prev => ({ ...prev!, enrolledActivityIds: [...prev!.enrolledActivityIds, activityId] }));
            setAllActivities(prev => prev.map(act => act.id === activityId ? { ...act, enrolledStudentIds: [...act.enrolledStudentIds, studentData.id] } : act));
        } catch (error) {
             console.error("Failed to enroll in activity", error);
        } finally {
            setUpdatingActivityId(null);
        }
    };

    const handleUnenrollFromActivity = async (activityId: string) => {
        if (!studentData) return;
        setUpdatingActivityId(activityId);
        try {
            await unenrollFromActivity(activityId);
            setStudentData(prev => ({ ...prev!, enrolledActivityIds: prev!.enrolledActivityIds.filter(id => id !== activityId) }));
            setAllActivities(prev => prev.map(act => act.id === activityId ? { ...act, enrolledStudentIds: act.enrolledStudentIds.filter(id => id !== studentData.id) } : act));
        } catch (error) {
             console.error("Failed to unenroll from activity", error);
        } finally {
            setUpdatingActivityId(null);
        }
    };

    const handleSendFriendRequest = async (toStudentId: string) => {
        if (!studentData) return;
        await sendFriendRequest(toStudentId);
        setStudentData(prev => ({...prev!, outgoingFriendRequestIds: [...prev!.outgoingFriendRequestIds, toStudentId]}));
    };

    const handleAcceptFriendRequest = async (fromStudentId: string) => {
        if (!studentData) return;
        await acceptFriendRequest(fromStudentId);
        setStudentData(prev => ({
            ...prev!,
            incomingFriendRequestIds: prev!.incomingFriendRequestIds.filter(id => id !== fromStudentId),
            friendIds: [...prev!.friendIds, fromStudentId]
        }));
    };
    
    const handleDeclineFriendRequest = async (fromStudentId: string) => {
        if (!studentData) return;
        await declineFriendRequest(fromStudentId);
        setStudentData(prev => ({...prev!, incomingFriendRequestIds: prev!.incomingFriendRequestIds.filter(id => id !== fromStudentId)}));
    };

    const handleRemoveFriend = async (friendId: string) => {
        if (!studentData) return;
        await removeFriend(friendId);
        setStudentData(prev => ({...prev!, friendIds: prev!.friendIds.filter(id => id !== friendId)}));
    };
    
    const handleCalendarAssignmentClick = (assignment: Assignment) => {
        const course = studentData.courses.find(c => c.courseCode === assignment.course);
        if (course) {
            auth?.setSelectedCourseId(course.id);
        }
    };

    const handleCalendarActivityClick = (activity: Activity) => {
        setSelectedActivityId(activity.id);
    };

    const enrolledActivities = useMemo(() => {
        if (!studentData) return [];
        return allActivities.filter(act => studentData.enrolledActivityIds.includes(act.id));
    }, [allActivities, studentData]);


    if (isLoading || !studentData || !auth) {
        return <div className="text-center p-10">Loading student data...</div>;
    }

    const { name, academicLevel, academicXp, culturalLevel, culturalXp, courses, assignments } = studentData;
    
    const viewingProfile = allStudents.find(s => s.id === viewingProfileId);
    if (viewingProfile) {
        return <FriendProfileView student={viewingProfile} onBack={() => setViewingProfileId(null)} />;
    }
    
    const selectedActivity = allActivities.find(a => a.id === selectedActivityId);
    if (selectedActivity) {
        const clubForActivity = allClubs.find(c => c.id === selectedActivity.clubId);
        if (clubForActivity) {
            return (
                <EventRegistrationPage
                    activity={selectedActivity}
                    club={clubForActivity}
                    student={studentData}
                    onBack={() => setSelectedActivityId(null)}
                    onEnroll={handleEnrollInActivity}
                    onUnenroll={handleUnenrollFromActivity}
                    isUpdating={updatingActivityId === selectedActivity.id}
                />
            );
        }
    }

    const selectedCourse = courses.find(c => c.id === auth.selectedCourseId);
    if (selectedCourse) {
        return (
            <StudentClassDetailView 
                course={selectedCourse}
                assignments={assignments}
                onBack={() => auth.setSelectedCourseId(null)}
                onAssignmentSubmit={handleAssignmentSubmit}
            />
        );
    }
    
    const selectedClub = allClubs.find(c => c.id === selectedClubId);
    if (selectedClub) {
        const clubActivities = allActivities.filter(a => a.clubId === selectedClub.id);
        
        return <ClubDetailView
            club={selectedClub}
            activities={clubActivities}
            student={studentData}
            isUpdatingClub={updatingClubId === selectedClub.id}
            onJoinClub={handleJoinClub}
            onLeaveClub={handleLeaveClub}
            updatingActivityId={updatingActivityId}
            onEnroll={handleEnrollInActivity}
            onUnenroll={handleUnenrollFromActivity}
            onBack={() => setSelectedClubId(null)}
        />;
    }

    if (auth.currentView === 'profile') {
        return <ProfileView onSelectCourse={auth.setSelectedCourseId} onSelectClub={setSelectedClubId} />;
    }
    if (auth.currentView === 'friends') {
        return <FriendsView 
            currentUser={studentData}
            allStudents={allStudents}
            onSendRequest={handleSendFriendRequest}
            onAcceptRequest={handleAcceptFriendRequest}
            onDeclineRequest={handleDeclineFriendRequest}
            onRemoveFriend={handleRemoveFriend}
            onViewProfile={setViewingProfileId}
        />;
    }

    const totalPossibleAcademicXp = assignments.reduce((sum, a) => sum + a.xp, 0);

    const TabButton: React.FC<{tabName: Tab, label: string, icon: React.ReactNode}> = ({tabName, label, icon}) => (
         <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center justify-center gap-2 w-full px-4 py-3 font-semibold text-sm rounded-lg transition-colors duration-200 ${activeTab === tabName ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <div className="container mx-auto max-w-7xl space-y-8">
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Welcome back, {name}!</h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">Here's your progress overview.</p>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <XpBar 
                        title="Academic Level"
                        currentXp={academicXp} 
                        level={academicLevel} 
                        totalPossibleXp={totalPossibleAcademicXp}
                        colorGradient={{ from: 'from-green-400', to: 'to-blue-500' }}
                    />
                     <XpBar 
                        title="Cultural Level"
                        currentXp={culturalXp} 
                        level={culturalLevel}
                        colorGradient={{ from: 'from-purple-400', to: 'to-rose-500' }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-2">
                        <div className="flex gap-2">
                        <TabButton tabName="classes" label="My Classes" icon={<BookOpenIcon className="h-5 w-5"/>} />
                        <TabButton tabName="clubs" label="Clubs & Activities" icon={<BuildingLibraryIcon className="h-5 w-5"/>} />
                        <TabButton tabName="ranking" label="Ranking" icon={<TrophyIcon className="h-5 w-5"/>} />
                        </div>
                    </div>

                    {activeTab === 'classes' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {courses.map((course: Course) => (
                                <ClassCard 
                                    key={course.id} 
                                    course={course}
                                    onClick={() => auth.setSelectedCourseId(course.id)}
                                />
                            ))}
                        </div>
                    )}
                    {activeTab === 'clubs' && (
                        <ClubsAndActivitiesView 
                            student={studentData} 
                            allClubs={allClubs}
                            activities={allActivities}
                            updatingClubId={updatingClubId}
                            onJoinClub={handleJoinClub}
                            onLeaveClub={handleLeaveClub}
                            onSelectClub={setSelectedClubId}
                            updatingActivityId={updatingActivityId}
                            onEnrollInActivity={handleEnrollInActivity}
                            onUnenrollFromActivity={handleUnenrollFromActivity}
                        />
                    )}
                    {activeTab === 'ranking' && (
                        <RankingView 
                            currentStudent={studentData} 
                            allStudents={allStudents} 
                            onViewProfile={setViewingProfileId}
                        />
                    )}
                </div>
                <div className="lg:col-span-1">
                     <CalendarWidget 
                        assignments={assignments}
                        activities={enrolledActivities}
                        onAssignmentClick={handleCalendarAssignmentClick}
                        onActivityClick={handleCalendarActivityClick}
                    />
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;