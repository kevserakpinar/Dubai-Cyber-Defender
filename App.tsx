import React, { useState, useEffect, useRef } from 'react';
import { Building, BuildingId, GameResult } from './types';
import { arduinoService } from './services/arduinoService';
import { SocialGame } from './components/SocialGame';
import { PhishingGame } from './components/PhishingGame';
import { Shield, AlertTriangle, Key, Terminal, RefreshCw, Cpu, Lock } from 'lucide-react';

const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'burj',
    name: "Burj Khalifa",
    // Matches the sunset/sunrise aesthetic with fountain
    image: "https://lh3.googleusercontent.com/gps-cs-s/AG0ilSwo2Zz7Ih232PgUJ6qY-dlG5Pn5N0wkGH20nSi5rGo3nzu2W01o6Ulq1u6E5IOvkFADx0Kd3PJ63JyQhQG_eAgDbyYj8u0agyr095h4M2nQNgYrbljf85STVLz5WKDwjNTgkKQ=s1360-w1360-h1020-rw",
    status: 'neutral',
    flag: "SHIELD_BUR_99",
    gameType: 'phishing'
  },
  {
    id: 'frame',
    name: "Dubai Frame",
    // Matches the Zabeel Park view with clouds and greenery
    image: "https://images.adsttc.com/media/images/5a4b/bce6/b22e/38b5/fa00/0067/newsletter/Screen_Shot_2018-01-02_at_12.05.08_PM.jpg?1514912994",
    status: 'neutral',
    flag: "SECURE_FRA_2025",
    gameType: 'social'
  },
  {
    id: 'palm',
    name: "Palm Jumeirah",
    // Matches the symmetrical aerial view of Atlantis
    image: "https://luxfoliorealestate.ae/wp-content/uploads/2025/04/Palm-1.webp",
    status: 'neutral',
    flag: "SHIELD_PAL_99",
    gameType: 'phishing'
  },
  {
    id: 'museum',
    name: "Museum of Future",
    // Matches the view with the silver hand sculpture
    image: "https://whitesky.travel/wp-content/uploads/2025/06/museum-of-the-future-tickets-price.webp",
    status: 'neutral',
    flag: "SECURE_MUS_2025",
    gameType: 'social'
  }
];

interface BuildingCardProps {
  building: Building;
  isRaffling: boolean;
  isHighlighted: boolean;
  onEnterGame: (id: BuildingId) => void;
  onFlagSubmit: (id: BuildingId, flag: string) => void;
}

const BuildingCard: React.FC<BuildingCardProps> = ({ 
  building, 
  isRaffling, 
  isHighlighted, 
  onEnterGame, 
  onFlagSubmit
}) => {
  const [input, setInput] = useState('');
  const isAttacked = building.status === 'attacked';
  const isSecure = building.status === 'secure';

  let statusColor = "border-slate-700 bg-slate-800";
  if (isAttacked) statusColor = "border-red-500 bg-red-900/20 shadow-[0_0_15px_rgba(239,68,68,0.5)]";
  if (isSecure) statusColor = "border-green-500 bg-green-900/20 shadow-[0_0_15px_rgba(34,197,94,0.5)]";
  if (isHighlighted) {
    statusColor = "border-yellow-400 bg-yellow-900/40 shadow-[0_0_20px_rgba(250,204,21,0.6)] scale-105 transition-transform";
  }

  return (
    <div className={`relative rounded-xl border-2 p-4 transition-all duration-300 ${statusColor} flex flex-col h-full`}>
      {isAttacked && (
        <div className="absolute -top-3 -right-3 bg-red-600 text-white p-2 rounded-full animate-pulse shadow-lg z-10">
          <AlertTriangle size={24} />
        </div>
      )}
      
      <div className="relative h-40 mb-4 overflow-hidden rounded-lg group bg-slate-900">
        <img 
          src={building.image} 
          alt={building.name} 
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-700 ${isAttacked ? 'grayscale contrast-125' : 'group-hover:scale-110'}`} 
          onError={(e) => {
            // Fallback if image fails to load
            e.currentTarget.src = `https://placehold.co/600x400/1e293b/475569?text=${encodeURIComponent(building.name)}`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent opacity-80 pointer-events-none"></div>
        
        <h3 className="absolute bottom-2 left-2 text-xl font-bold text-white cyber-font z-10">{building.name}</h3>
      </div>

      <div className="flex-1 flex flex-col gap-3">
        <div className="flex justify-between items-center text-sm font-mono">
          <span className="text-slate-400">STATUS:</span>
          <span className={`font-bold uppercase ${isAttacked ? 'text-red-500 animate-pulse' : isSecure ? 'text-green-400' : 'text-slate-300'}`}>
            {building.status}
          </span>
        </div>

        {isAttacked && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => onEnterGame(building.id)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded mb-3 flex items-center justify-center gap-2"
            >
              <Terminal size={16} />
              INITIATE DEFENSE
            </button>
            
            <div className="relative">
              <input 
                type="text" 
                placeholder="Enter Patch Flag" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded p-2 pl-8 text-sm focus:border-blue-500 focus:outline-none"
              />
              <Key size={14} className="absolute left-2.5 top-3 text-slate-500" />
              <button 
                onClick={() => onFlagSubmit(building.id, input)}
                className="absolute right-1 top-1 bottom-1 bg-blue-600 hover:bg-blue-700 text-white px-3 rounded text-xs font-bold"
              >
                PATCH
              </button>
            </div>
          </div>
        )}

        {isSecure && (
          <div className="mt-auto flex items-center justify-center gap-2 text-green-400 bg-green-900/20 p-2 rounded border border-green-800">
            <Shield size={16} />
            <span className="font-bold text-sm">SECURE</span>
          </div>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
  const [currentView, setCurrentView] = useState<'home' | 'game'>('home');
  const [activeBuildingId, setActiveBuildingId] = useState<BuildingId | null>(null);
  const [isRaffling, setIsRaffling] = useState(false);
  const [raffleHighlightIndex, setRaffleHighlightIndex] = useState<number | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [arduinoConnected, setArduinoConnected] = useState(false);

  // Scroll to notification when it appears
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (notification && notificationRef.current) {
      notificationRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [notification]);

  const connectArduino = async () => {
    const success = await arduinoService.connect();
    setArduinoConnected(success);
    if (success) {
      setNotification("SYSTEM: Hardware uplink established.");
    }
  };

  const startRaffle = () => {
    if (isRaffling) return;
    
    // Check if any building is already under attack
    const attacked = buildings.find(b => b.status === 'attacked');
    if (attacked) {
      setNotification(`WARNING: ${attacked.name} is already under attack! Resolve the active threat first.`);
      return;
    }

    setIsRaffling(true);
    let spins = 0;
    const maxSpins = 20;
    const interval = setInterval(() => {
      setRaffleHighlightIndex(spins % buildings.length);
      spins++;
      
      if (spins >= maxSpins) {
        clearInterval(interval);
        const victimIndex = Math.floor(Math.random() * buildings.length);
        const victim = buildings[victimIndex];
        setRaffleHighlightIndex(victimIndex);
        triggerAttack(victim.id);
        setIsRaffling(false);
      }
    }, 100);
  };

  const triggerAttack = (id: BuildingId) => {
    setBuildings(prev => prev.map(b => 
      b.id === id ? { ...b, status: 'attacked' } : b
    ));
    arduinoService.sendSignal('1');
    setNotification(`ALERT: Cyber Attack detected targeting ${INITIAL_BUILDINGS.find(b => b.id === id)?.name}!`);
  };

  const enterGame = (id: BuildingId) => {
    setActiveBuildingId(id);
    setCurrentView('game');
  };

  const handleGameComplete = (result: GameResult) => {
    if (result.success && result.flag) {
      setNotification(`MISSION SUCCESS: You retrieved the flag: ${result.flag}. Return to base to patch the vulnerability.`);
    } else {
      setNotification("MISSION FAILED: Security breach not contained. Try again.");
    }
    setCurrentView('home');
  };

  const handleFlagSubmit = (id: BuildingId, inputFlag: string) => {
    const building = buildings.find(b => b.id === id);
    if (!building) return;

    if (inputFlag.trim() === building.flag) {
      setBuildings(prev => prev.map(b => 
        b.id === id ? { ...b, status: 'secure' } : b
      ));
      arduinoService.sendSignal('0');
      setNotification(`SYSTEM RESTORED: ${building.name} is now secure.`);
    } else {
      setNotification("ERROR: Invalid Protocol Flag. Access Denied.");
    }
  };

  // --- Main Render ---

  if (currentView === 'game' && activeBuildingId) {
    const building = buildings.find(b => b.id === activeBuildingId);
    return (
      <div className="min-h-screen bg-slate-950 text-white p-4">
        <header className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setCurrentView('home')} 
              className="text-slate-400 hover:text-white transition-colors"
            >
              &larr; ABORT
            </button>
            <h1 className="cyber-font text-2xl text-blue-400">{building?.name} Defense Protocol</h1>
          </div>
        </header>
        
        {building?.gameType === 'social' && <SocialGame buildingName={building.name} onComplete={handleGameComplete} />}
        {building?.gameType === 'phishing' && <PhishingGame buildingName={building.name} onComplete={handleGameComplete} />}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500 selection:text-white pb-20">
      
      {/* Hero / Header */}
      <header className="relative bg-gradient-to-r from-blue-900 to-slate-900 border-b border-slate-700 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 cyber-font mb-2">
                DUBAI CYBER DEFENDER
              </h1>
              <p className="text-xl text-slate-300 font-light tracking-wide italic">
                "Save the city, learn cybersecurity"
              </p>
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={connectArduino}
                className={`flex items-center gap-2 px-4 py-2 rounded font-mono text-sm border transition-all ${arduinoConnected ? 'bg-green-900/50 border-green-500 text-green-400' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
              >
                <Cpu size={16} />
                {arduinoConnected ? "HARDWARE ONLINE" : "CONNECT HARDWARE"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        
        {/* Notification Banner */}
        {notification && (
          <div ref={notificationRef} className="mb-8 p-4 bg-slate-800 border-l-4 border-yellow-500 rounded shadow-lg animate-in slide-in-from-top-4 flex items-start gap-3">
            <AlertTriangle className="text-yellow-500 shrink-0 mt-1" />
            <p className="font-mono text-sm md:text-base">{notification}</p>
            <button onClick={() => setNotification(null)} className="ml-auto text-slate-500 hover:text-white">&times;</button>
          </div>
        )}

        {/* Action Center */}
        <div className="flex justify-center mb-12">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-blue-600 rounded-lg blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <button
              onClick={startRaffle}
              disabled={isRaffling}
              className="relative px-8 py-4 bg-slate-900 ring-1 ring-slate-100/10 rounded-lg leading-none flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`text-blue-400 ${isRaffling ? 'animate-spin' : ''}`} />
              <span className="text-2xl font-bold text-slate-100 cyber-font">
                {isRaffling ? "SCANNING SECTORS..." : "SCAN FOR THREATS"}
              </span>
            </button>
          </div>
        </div>

        {/* Building Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {buildings.map((b) => (
            <BuildingCard 
              key={b.id} 
              building={b}
              isRaffling={isRaffling}
              isHighlighted={isRaffling && buildings[raffleHighlightIndex || 0].id === b.id}
              onEnterGame={enterGame}
              onFlagSubmit={handleFlagSubmit}
            />
          ))}
        </div>

        {/* Instructions */}
        <div className="mt-16 border-t border-slate-800 pt-8 text-center text-slate-500">
          <h3 className="text-lg font-bold text-slate-400 mb-4 flex items-center justify-center gap-2">
            <Lock size={16} /> HOW TO PLAY
          </h3>
          <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
            <div>
              <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-2 text-blue-400 font-bold">1</div>
              <p>Click "Scan for Threats" to identify a target under attack.</p>
            </div>
            <div>
              <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-2 text-blue-400 font-bold">2</div>
              <p>Enter the Defense Protocol (Game) and achieve a high score to reveal the Patch Flag.</p>
            </div>
            <div>
              <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-2 text-blue-400 font-bold">3</div>
              <p>Enter the Flag on the home dashboard to secure the building and turn the city green.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;