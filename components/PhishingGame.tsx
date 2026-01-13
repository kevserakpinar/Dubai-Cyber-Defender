import React, { useState, useEffect } from 'react';
import { PhishingEmail, GameResult } from '../types';
import { generatePhishingEmails } from '../services/gameContentService';
import { Mail, AlertOctagon, Check, ShieldCheck, ShieldAlert, Inbox, Clock } from 'lucide-react';

interface Props {
  onComplete: (result: GameResult) => void;
  buildingName: string;
}

export const PhishingGame: React.FC<Props> = ({ onComplete, buildingName }) => {
  const [emails, setEmails] = useState<PhishingEmail[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<{correct: boolean, msg: string} | null>(null);

  useEffect(() => {
    const loadData = async () => {
      // Generate enough emails for a solid round
      const data = await generatePhishingEmails(10);
      setEmails(data);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    // Timer logic: Pause if loading, finished, or showing feedback
    if (loading || currentIndex >= emails.length || feedback !== null) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleGameOver(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, currentIndex, emails.length, feedback, score]);

  const handleGameOver = (finalScore: number) => {
    const win = finalScore >= (emails.length * 0.7) && timeLeft > 0; // 70% pass rate + not timed out
    const flag = win ? `SHIELD_${buildingName.toUpperCase().slice(0, 3)}_99` : undefined;
    onComplete({ success: win, score: Math.round((finalScore/emails.length)*100), flag });
  };

  const handleDecision = (markedAsPhishing: boolean) => {
    const currentEmail = emails[currentIndex];
    const isCorrect = (markedAsPhishing && currentEmail.isPhishing) || (!markedAsPhishing && !currentEmail.isPhishing);

    const newScore = score + (isCorrect ? 1 : 0);
    if (isCorrect) {
      setScore(newScore);
      setFeedback({ correct: true, msg: "Correct! Analysis accurate." });
    } else {
      setFeedback({ 
        correct: false, 
        msg: currentEmail.isPhishing 
          ? "Missed Threat! This was a PHISHING attempt." 
          : "False Positive! This was a SAFE (Ham) email." 
      });
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentIndex + 1 >= emails.length) {
        handleGameOver(newScore);
      } else {
        setCurrentIndex(prev => prev + 1);
      }
    }, 5000); // Hang for 5 seconds
  };

  if (loading) {
     return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="cyber-font text-xl">Accessing Mail Server...</p>
      </div>
    );
  }

  const email = emails[currentIndex];

  return (
    <div className="max-w-3xl mx-auto bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-green-500/30 flex flex-col h-[650px]">
      {/* Header */}
      <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-2 text-white font-bold">
          <Inbox className="text-blue-400" />
          <span>Palm Island Corporate Mail</span>
        </div>
        <div className="flex items-center gap-4">
           <div className={`flex items-center gap-2 font-mono ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-blue-300'}`}>
              <Clock size={16} />
              {timeLeft}s
           </div>
           <div className="text-sm font-mono text-green-400">
             SCORE: {score}
           </div>
           <div className="text-sm font-mono text-slate-400">
            {currentIndex + 1} / {emails.length}
           </div>
        </div>
      </div>

      <div className="bg-slate-800/50 p-2 text-center border-b border-slate-700">
         <p className="text-xs text-slate-300">INSTRUCTION: Analyze the email below. Decide if it is <strong className="text-red-400">PHISHING (SPAM)</strong> or <strong className="text-green-400">SAFE (HAM)</strong>.</p>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 relative bg-slate-100">
         {feedback && (
            <div className={`absolute inset-0 flex items-center justify-center bg-opacity-95 z-20 backdrop-blur-sm ${feedback.correct ? 'bg-slate-900/95' : 'bg-red-900/95'}`}>
              <div className="text-center p-6 bg-slate-800 rounded-xl border border-slate-600 shadow-xl max-w-sm">
                {feedback.correct ? <ShieldCheck size={64} className="mx-auto mb-4 text-green-400"/> : <ShieldAlert size={64} className="mx-auto mb-4 text-red-400"/>}
                <h3 className={`text-xl font-bold mb-2 ${feedback.correct ? 'text-green-400' : 'text-red-400'}`}>
                  {feedback.correct ? "SECURE" : "BREACH DETECTED"}
                </h3>
                <p className="text-white mb-4">{feedback.msg}</p>
                <p className="text-slate-400 text-xs">Analysis in progress... 5s</p>
              </div>
            </div>
          )}

        <div className="bg-white text-slate-900 rounded-lg shadow-xl h-full flex flex-col border border-slate-200">
          {/* Email Header */}
          <div className="p-6 border-b border-slate-100 bg-slate-50 rounded-t-lg">
            <h2 className="text-xl font-bold mb-4 text-slate-800 leading-tight">{email.subject}</h2>
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                 {email.sender[0].toUpperCase()}
               </div>
               <div>
                  <div className="text-sm font-bold text-slate-700">{email.sender.split('@')[0]}</div>
                  <div className="text-xs text-slate-500 font-mono">{email.sender}</div>
               </div>
            </div>
          </div>
          
          {/* Email Body */}
          <div className="p-8 flex-1 overflow-y-auto">
            <p className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-slate-700">{email.body}</p>
            
            {/* Fake Link Preview */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3 mb-1">
                 <div className="p-2 bg-blue-200 rounded text-blue-700">
                   <Mail size={16} />
                 </div>
                 <span className="text-xs font-bold text-blue-800 uppercase">Action Required</span>
              </div>
              <p className="text-blue-700 font-medium text-sm group-hover:underline">Click here to view details</p>
              <div className="text-[10px] text-slate-400 font-mono mt-1 break-all">
                Destination: {email.linkUrl}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="bg-slate-800 p-6 border-t border-slate-700 grid grid-cols-2 gap-6">
        <button
          onClick={() => handleDecision(true)}
          className="bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 py-4 rounded-xl flex flex-col items-center justify-center gap-1 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!!feedback}
        >
          <AlertOctagon size={28} />
          <span className="font-bold text-lg">PHISHING (SPAM)</span>
          <span className="text-xs opacity-80 font-mono">Malicious Intent</span>
        </button>
        
        <button
          onClick={() => handleDecision(false)}
          className="bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20 py-4 rounded-xl flex flex-col items-center justify-center gap-1 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!!feedback}
        >
          <Check size={28} />
          <span className="font-bold text-lg">SAFE (HAM)</span>
          <span className="text-xs opacity-80 font-mono">Legitimate Email</span>
        </button>
      </div>
    </div>
  );
};