import React from 'react';
import { XP_PER_LEVEL } from '../types';

interface XpBarProps {
    title: string;
    currentXp: number;
    level: number;
    totalPossibleXp?: number;
    colorGradient: { from: string; to: string; };
}

const XpBar: React.FC<XpBarProps> = ({ title, currentXp, level, totalPossibleXp, colorGradient }) => {
    const xpForNextLevel = XP_PER_LEVEL;
    const xpInCurrentLevel = currentXp % xpForNextLevel;
    const progressPercentage = (xpInCurrentLevel / xpForNextLevel) * 100;

    return (
        <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">{title}</h2>
            <div className="flex justify-between items-end mb-2">
                <div>
                    <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">Level {level}</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {xpInCurrentLevel.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP to next level
                    </p>
                </div>
                {totalPossibleXp !== undefined && (
                    <div className="text-right">
                         <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total XP: {currentXp.toLocaleString()}</p>
                    </div>
                )}
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden shadow-inner">
                <div
                    className={`bg-gradient-to-r ${colorGradient.from} ${colorGradient.to} h-4 rounded-full transition-all duration-1000 ease-out`}
                    style={{ width: `${progressPercentage}%` }}
                ></div>
            </div>
        </div>
    );
};

export default XpBar;