import React, { useState, useEffect } from 'react';
import { SocialProfile, GameResult } from '../types';
import { generateSocialProfiles } from '../services/gameContentService';
import { CheckCircle, XCircle, AlertTriangle, UserPlus, UserX, Clock } from 'lucide-react';

interface Props {
  onComplete: (result: GameResult) => void;
  buildingName: string;
}

export const SocialGame: React.FC<Props> = ({ onComplete, buildingName }) => {
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{correct: boolean, msg: string} | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const data = await generateSocialProfiles(10);
      setProfiles(data);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    // Pause timer if loading, game over (lives <=0), finished (currentIndex >= length), OR showing feedback
    if (loading || lives <= 0 || currentIndex >= profiles.length || feedback !== null) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, lives, currentIndex, profiles.length, feedback]);

  const handleGameOver = () => {
    const finalScore = (score / profiles.length) * 100; // Normalize to 100
    // If user processed at least 5 profiles and maintained lives, boost score logic
    const success = finalScore >= 80 || (score >= 5 && lives > 0 && timeLeft > 0); 
    
    // Generate a fixed flag based on success
    const flag = success ? `SECURE_${buildingName.toUpperCase().slice(0, 3)}_2025` : undefined;
    
    onComplete({
      success,
      score: success ? 100 : Math.round(finalScore),
      flag
    });
  };

  const handleDecision = (accepted: boolean) => {
    const currentProfile = profiles[currentIndex];
    // If accepted (Trusted), it should NOT be fake. 
    // If rejected (Fake), it SHOULD be fake.
    const isCorrect = (accepted && !currentProfile.isFake) || (!accepted && currentProfile.isFake);

    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback({ correct: true, msg: "Correct decision!" });
    } else {
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          // Allow the feedback to show before ending the game
          setTimeout(handleGameOver, 5000);
        }
        return newLives;
      });
      setFeedback({ 
        correct: false, 
        msg: currentProfile.isFake 
          ? `Missed it! ${currentProfile.name} was fake. ${currentProfile.redFlags[0]}` 
          : `Oops! ${currentProfile.name} was real.` 
      });
    }

    setTimeout(() => {
      setFeedback(null);
      if (lives > 0) { // Only advance if we haven't already triggered game over due to lives
        if (currentIndex + 1 >= profiles.length) {
          handleGameOver();
        } else {
          setCurrentIndex(prev => prev + 1);
        }
      }
    }, 5000); // Hang for 5 seconds
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="cyber-font text-xl">Loading Social Feeds...</p>
      </div>
    );
  }

  const profile = profiles[currentIndex];

  return (
    <div className="max-w-md mx-auto bg-slate-800 rounded-xl p-6 shadow-2xl border border-blue-500/30 relative">
      {/* HUD */}
      <div className="flex justify-between items-center mb-6 text-sm font-bold font-mono bg-slate-900 p-3 rounded-lg border border-slate-700">
        <div className="flex items-center text-red-400 gap-1">
          <AlertTriangle size={18} />
          Lives: {lives}
        </div>
        <div className={`flex items-center gap-1 ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-blue-300'}`}>
          <Clock size={18} />
          {timeLeft}s
        </div>
        <div className="text-green-400">
          Score: {score}
        </div>
      </div>

      <h2 className="text-xl text-center cyber-font text-white mb-4">Identify Friend or Foe</h2>
      <p className="text-slate-400 text-xs text-center mb-6">Review the profile request. Accept trusted friends, Reject suspicious accounts.</p>

      {/* Profile Card */}
      {profile && (
        <div className="bg-slate-900 rounded-lg p-4 mb-6 relative overflow-hidden min-h-[250px]">
          {feedback && (
            <div className={`absolute inset-0 flex items-center justify-center bg-opacity-95 z-20 backdrop-blur-sm ${feedback.correct ? 'bg-green-900/95' : 'bg-red-900/95'}`}>
              <div className="text-center p-4">
                {feedback.correct ? <CheckCircle size={64} className="mx-auto mb-4 text-green-400"/> : <XCircle size={64} className="mx-auto mb-4 text-red-400"/>}
                <p className="font-bold text-white text-lg">{feedback.msg}</p>
                <p className="text-slate-300 text-sm mt-2">Next profile in 5 seconds...</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mb-4">
            <img src={profile.avatar} alt={profile.name} className="w-16 h-16 rounded-full border-2 border-slate-700" />
            <div>
              <h3 className="text-lg font-bold text-white">{profile.name}</h3>
              <p className="text-slate-400 text-sm">{profile.bio}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-800 p-2 rounded">
            <div>
              <span className="block text-slate-500 uppercase text-[10px]">Mutuals</span>
              {profile.mutualFriends} Friends
            </div>
            <div>
              <span className="block text-slate-500 uppercase text-[10px]">Joined</span>
              {profile.accountAgeMonths} months ago
            </div>
            <div className="col-span-2">
              <span className="block text-slate-500 uppercase text-[10px]">Common Education</span>
              {Math.random() > 0.5 ? "Dubai University" : "Not specified"}
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-4 justify-center">
        <button 
          onClick={() => handleDecision(false)}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!!feedback}
        >
          <UserX size={20} />
          Fake / Reject
        </button>
        <button 
          onClick={() => handleDecision(true)}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!!feedback}
        >
          <UserPlus size={20} />
          Trusted / Add
        </button>
      </div>
    </div>
  );
};