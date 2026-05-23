import React, { useState, useMemo, useEffect } from 'react';
import { Student, Club, Activity } from '../types';
import { SparklesIcon, BuildingLibraryIcon, UsersIcon, CalendarDaysIcon } from './icons/Icons';
import ClubCard from './ClubCard';
import ActivityCard from './ActivityCard';
import EventRegistrationPage from './ActivityDetailView';

interface ClubsAndActivitiesViewProps {
    student: Student;
    allClubs: Club[];
    activities: Activity[];
    updatingClubId: string | null;
    onJoinClub: (clubId: string) => void;
    onLeaveClub: (clubId: string) => void;
    onSelectClub: (clubId: string) => void;
    updatingActivityId: string | null;
    onEnrollInActivity: (activityId: string) => void;
    onUnenrollFromActivity: (activityId: string) => void;
}

const ClubsAndActivitiesView: React.FC<ClubsAndActivitiesViewProps> = ({ 
    student, allClubs, activities, updatingClubId, onJoinClub, onLeaveClub, onSelectClub,
    updatingActivityId, onEnrollInActivity, onUnenrollFromActivity
}) => {
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

    useEffect(() => {
        // If an activity is selected, check if it needs to be updated from the props
        if (selectedActivity) {
            const updatedActivity = activities.find(a => a.id === selectedActivity.id);
            if (updatedActivity) {
                // This syncs the local state with the parent's state after an update (e.g., enrollment).
                // Without this, the enrolled count would be stale.
                if (JSON.stringify(updatedActivity) !== JSON.stringify(selectedActivity)) {
                     setSelectedActivity(updatedActivity);
                }
            } else {
                // The activity was removed or is no longer in the list, so close the detail view
                setSelectedActivity(null);
            }
        }
    }, [activities, selectedActivity]);

    const { myClubs, exploreClubs } = useMemo(() => {
        const my: Club[] = [];
        const explore: Club[] = [];
        allClubs.forEach(club => {
            if (student.clubIds.includes(club.id)) {
                my.push(club);
            } else {
                explore.push(club);
            }
        });
        return { myClubs: my, exploreClubs: explore };
    }, [allClubs, student.clubIds]);

    const clubsById = useMemo(() => {
        return allClubs.reduce((acc, club) => {
            acc[club.id] = club;
            return acc;
        }, {} as Record<string, Club>);
    }, [allClubs]);
    
    const myEvents = useMemo(() => {
        return activities.filter(act => student.enrolledActivityIds.includes(act.id));
    }, [activities, student.enrolledActivityIds]);

    if (selectedActivity) {
        const clubForActivity = clubsById[selectedActivity.clubId];
        if (!clubForActivity) {
            return <div className="text-center p-10 text-red-500">Error: Could not find club for this activity.</div>;
        }
        return (
            <EventRegistrationPage
                activity={selectedActivity}
                club={clubForActivity}
                student={student}
                onBack={() => setSelectedActivity(null)}
                onEnroll={onEnrollInActivity}
                onUnenroll={onUnenrollFromActivity}
                isUpdating={updatingActivityId === selectedActivity.id}
            />
        )
    }

    return (
        <div className="space-y-8">
            <section>
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <CalendarDaysIcon className="h-7 w-7 text-indigo-500" />
                    My Upcoming Events
                </h2>
                {myEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {myEvents.map(activity => (
                             <ActivityCard 
                                key={activity.id} 
                                activity={activity} 
                                clubName={clubsById[activity.clubId]?.name || 'A Club'} 
                                isEnrolled={true}
                                onClick={() => setSelectedActivity(activity)}
                            />
                        ))}
                    </div>
                ) : (
                     <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400">You haven't registered for any events yet.</p>
                    </div>
                )}
            </section>
            
            <section>
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <SparklesIcon className="h-7 w-7 text-indigo-500" />
                    All Upcoming Activities
                </h2>
                {activities.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {activities.map(activity => {
                            const clubName = clubsById[activity.clubId]?.name || 'A Club';
                            const isEnrolled = student.enrolledActivityIds.includes(activity.id);
                            return (
                                <ActivityCard 
                                    key={activity.id} 
                                    activity={activity} 
                                    clubName={clubName} 
                                    isEnrolled={isEnrolled}
                                    onClick={() => setSelectedActivity(activity)}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400">No upcoming activities right now.</p>
                    </div>
                )}
            </section>
            
            <section>
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <UsersIcon className="h-7 w-7 text-indigo-500" />
                    My Clubs
                </h2>
                <div className="space-y-4">
                    {myClubs.length > 0 ? (
                        myClubs.map(club => (
                            <ClubCard 
                                key={club.id}
                                club={club}
                                isMember={true}
                                onLeave={onLeaveClub}
                                onJoin={onJoinClub} 
                                isUpdating={updatingClubId === club.id}
                                onSelectClub={onSelectClub}
                            />
                        ))
                    ) : (
                        <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                             <p className="text-gray-500 dark:text-gray-400">You haven't joined any clubs yet.</p>
                        </div>
                    )}
                </div>
            </section>

             <section>
                <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white mb-4">
                    <BuildingLibraryIcon className="h-7 w-7 text-indigo-500" />
                    Explore Clubs
                </h2>
                <div className="space-y-4">
                     {exploreClubs.length > 0 ? (
                        exploreClubs.map(club => (
                            <ClubCard 
                                key={club.id}
                                club={club}
                                isMember={false}
                                onJoin={onJoinClub}
                                onLeave={onLeaveClub}
                                isUpdating={updatingClubId === club.id}
                                onSelectClub={onSelectClub}
                            />
                        ))
                    ) : (
                         <div className="text-center py-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                             <p className="text-gray-500 dark:text-gray-400">You've joined all available clubs!</p>
                        </div>
                    )}
                </div>
            </section>

        </div>
    );
};

export default ClubsAndActivitiesView;