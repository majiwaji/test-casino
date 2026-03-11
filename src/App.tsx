import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Coins, 
  ExternalLink, 
  Dice5, 
  RotateCcw, 
  TrendingUp, 
  TrendingDown, 
  Image as ImageIcon, 
  Sparkles, 
  Twitter, 
  MessageCircle,
  Heart,
  Zap,
  Gamepad2,
  Volume2,
  VolumeX,
  X,
  Trophy
} from 'lucide-react';

// --- Sound Utility ---
const playCasinoSound = (type: 'spin' | 'win' | 'loss', muted: boolean) => {
  if (muted) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'spin') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'win') {
      // Arpeggio for win
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.4); // C6
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === 'loss') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.3);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (e) {
    console.error("Audio error", e);
  }
};

// --- Types ---
interface GameProps {
  balance: number;
  setBalance: React.Dispatch<React.SetStateAction<number>>;
  isMuted: boolean;
  onClose: () => void;
}

// --- Components ---

const GameModal = ({ isOpen, onClose, children, title, colorClass }: { isOpen: boolean; onClose: () => void; children: React.ReactNode; title: string; colorClass: string }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative w-full max-w-lg glass-card p-8 border-2 ${colorClass} flex flex-col items-center gap-6`}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-all text-zinc-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
        <h2 className={`text-3xl font-black uppercase tracking-tighter ${colorClass.replace('border-', 'neon-text-')}`}>
          {title}
        </h2>
        <div className="w-full">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

const WheelSpin = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const STAKE = 20;

  const outcomes = [
    { label: 'DOUBLE DEBT', multiplier: -2, color: 'bg-red-600' },
    { label: 'FREE PASS', multiplier: 0, color: 'bg-zinc-800' },
    { label: 'DRAIN £50', multiplier: -2.5, color: 'bg-red-800' },
    { label: 'LUCKY £10', multiplier: 0.5, color: 'bg-pink-600' },
    { label: 'TRIPLE LOSS', multiplier: -3, color: 'bg-black' },
    { label: 'REFUND £5', multiplier: 0.25, color: 'bg-zinc-700' },
  ];

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    const extraSpins = 5 + Math.random() * 5;
    const newRotation = rotation + extraSpins * 360;
    setRotation(newRotation);

    setTimeout(() => {
      setSpinning(false);
      const normalizedRotation = (newRotation % 360);
      const index = Math.floor(((360 - (normalizedRotation % 360)) % 360) / (360 / outcomes.length));
      const outcome = outcomes[index];
      setResult(outcome.label);
      
      if (outcome.multiplier < 0) {
        setBalance(prev => prev + (STAKE * outcome.multiplier));
        playCasinoSound('loss', isMuted);
      } else if (outcome.multiplier > 0) {
        setBalance(prev => prev + (STAKE * outcome.multiplier));
        playCasinoSound('win', isMuted);
      }
    }, 3000);
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative w-64 h-64">
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "easeOut" }}
          className="w-full h-full rounded-full border-8 border-zinc-800 overflow-hidden relative"
          style={{ background: 'conic-gradient(from 0deg, #dc2626 0deg 60deg, #27272a 60deg 120deg, #991b1b 120deg 180deg, #db2777 180deg 240deg, #000 240deg 300deg, #3f3f46 300deg 360deg)' }}
        >
          {outcomes.map((o, i) => (
            <div 
              key={i}
              className="absolute top-0 left-1/2 -ml-px w-px h-1/2 origin-bottom"
              style={{ transform: `rotate(${i * 60 + 30}deg)` }}
            >
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 text-[8px] font-black text-white whitespace-nowrap uppercase">
                {o.label}
              </span>
            </div>
          ))}
        </motion.div>
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-8 bg-white clip-path-triangle z-10 shadow-lg" />
      </div>

      <div className="text-center">
        {result && !spinning && (
          <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-xl font-black neon-text-red mb-4 uppercase">
            {result}
          </motion.p>
        )}
        <button
          onClick={spin}
          disabled={spinning}
          className="px-12 py-4 bg-neon-red text-white font-black rounded-full hover:scale-105 disabled:opacity-50 transition-all uppercase tracking-widest shadow-[0_0_20px_rgba(255,49,49,0.4)]"
        >
          {spinning ? 'DRAINING...' : `SPIN (£${STAKE})`}
        </button>
      </div>
      <p className="text-xs text-zinc-500 italic">High stakes, Goddess Kimi's favorite.</p>
    </div>
  );
};

const SparkleBackground = () => {
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; duration: string }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSparkles(prev => [
        ...prev.slice(-20),
        {
          id: Date.now(),
          x: Math.random() * 100,
          y: Math.random() * 100,
          duration: `${Math.random() * 2 + 1}s`
        }
      ]);
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {sparkles.map(s => (
        <div
          key={s.id}
          className="sparkle"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            '--duration': s.duration
          } as any}
        />
      ))}
    </div>
  );
};

const SlotMachine = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [reels, setReels] = useState(['🍒', '🍋', '💎']);
  const [spinning, setSpinning] = useState(false);
  const symbols = ['🍒', '🍋', '💎', '🔔', '7️⃣', '🍀'];
  const STAKE = 2;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    let count = 0;
    const interval = setInterval(() => {
      setReels([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)]
      ]);
      count++;
      if (count > 15) {
        clearInterval(interval);
        const finalReels = [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)]
        ];
        setReels(finalReels);
        setSpinning(false);

        if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
          setBalance(prev => prev + 20);
          playCasinoSound('win', isMuted);
        } else if (finalReels[0] === finalReels[1] || finalReels[1] === finalReels[2] || finalReels[0] === finalReels[2]) {
          setBalance(prev => prev + 4);
          playCasinoSound('win', isMuted);
        } else {
          playCasinoSound('loss', isMuted);
        }
      }
    }, 100);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-4 bg-black/40 p-4 rounded-xl border border-pink-500/30">
        {reels.map((symbol, i) => (
          <motion.div
            key={i}
            animate={spinning ? { y: [0, -20, 0] } : {}}
            transition={{ repeat: spinning ? Infinity : 0, duration: 0.1 }}
            className="text-4xl w-16 h-16 flex items-center justify-center bg-zinc-900 rounded-lg border border-pink-500/20"
          >
            {symbol}
          </motion.div>
        ))}
      </div>
      <button
        onClick={spin}
        disabled={spinning}
        className="w-full py-4 bg-neon-pink text-black font-black rounded-lg hover:opacity-80 disabled:opacity-50 transition-all active:scale-95 uppercase tracking-widest"
      >
        {spinning ? 'SPINNING...' : `SPIN (£${STAKE})`}
      </button>
      <p className="text-xs text-zinc-400">Match 3 for £20, Match 2 for £4</p>
    </div>
  );
};

const DiceGame = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [dice, setDice] = useState(1);
  const [rolling, setRolling] = useState(false);
  const STAKE = 5;

  const roll = (guess: 'high' | 'low') => {
    if (rolling) return;
    setRolling(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    setTimeout(() => {
      const result = Math.floor(Math.random() * 6) + 1;
      setDice(result);
      setRolling(false);

      if ((guess === 'high' && result > 3) || (guess === 'low' && result <= 3)) {
        setBalance(prev => prev + 10);
        playCasinoSound('win', isMuted);
      } else {
        playCasinoSound('loss', isMuted);
      }
    }, 800);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <motion.div
        animate={rolling ? { rotate: [0, 90, 180, 270, 360], scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.5, repeat: rolling ? Infinity : 0 }}
        className="text-8xl p-8 bg-zinc-900 rounded-3xl border border-red-500/30 shadow-[0_0_30px_rgba(255,49,49,0.2)]"
      >
        {['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][dice - 1]}
      </motion.div>
      <div className="flex gap-4 w-full">
        <button
          onClick={() => roll('low')}
          disabled={rolling}
          className="flex-1 py-4 bg-neon-red text-white font-black rounded-lg hover:opacity-80 disabled:opacity-50 transition-all uppercase"
        >
          LOW (1-3)
        </button>
        <button
          onClick={() => roll('high')}
          disabled={rolling}
          className="flex-1 py-4 bg-neon-red text-white font-black rounded-lg hover:opacity-80 disabled:opacity-50 transition-all uppercase"
        >
          HIGH (4-6)
        </button>
      </div>
      <p className="text-xs text-zinc-400">Bet £{STAKE} to win £{STAKE * 2}</p>
    </div>
  );
};

const CoinFlip = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [side, setSide] = useState<'HEADS' | 'TAILS'>('HEADS');
  const [flipping, setFlipping] = useState(false);
  const STAKE = 10;

  const flip = (guess: 'HEADS' | 'TAILS') => {
    if (flipping) return;
    setFlipping(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    setTimeout(() => {
      const result = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
      setSide(result);
      setFlipping(false);

      if (guess === result) {
        setBalance(prev => prev + 20);
        playCasinoSound('win', isMuted);
      } else {
        playCasinoSound('loss', isMuted);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <motion.div
        animate={flipping ? { rotateY: [0, 180, 360, 540, 720] } : {}}
        transition={{ duration: 1 }}
        className="w-32 h-32 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-black text-xl border-4 border-white/20 shadow-[0_0_30px_rgba(255,0,255,0.5)]"
      >
        {side}
      </motion.div>
      <div className="flex gap-4 w-full">
        <button
          onClick={() => flip('HEADS')}
          disabled={flipping}
          className="flex-1 py-4 border-2 border-neon-pink text-neon-pink font-black rounded-lg hover:bg-neon-pink hover:text-black disabled:opacity-50 transition-all uppercase"
        >
          HEADS
        </button>
        <button
          onClick={() => flip('TAILS')}
          disabled={flipping}
          className="flex-1 py-4 border-2 border-neon-pink text-neon-pink font-black rounded-lg hover:bg-neon-pink hover:text-black disabled:opacity-50 transition-all uppercase"
        >
          TAILS
        </button>
      </div>
      <p className="text-xs text-zinc-400">Bet £{STAKE} to win £{STAKE * 2}</p>
    </div>
  );
};

const SimpRoulette = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const STAKE = 5;

  const spin = (type: 'red' | 'black') => {
    if (spinning) return;
    setSpinning(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    setTimeout(() => {
      const num = Math.floor(Math.random() * 37);
      setResult(num);
      setSpinning(false);

      const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
      if ((type === 'red' && isRed) || (type === 'black' && !isRed && num !== 0)) {
        setBalance(prev => prev + 10);
        playCasinoSound('win', isMuted);
      } else {
        playCasinoSound('loss', isMuted);
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <motion.div
        animate={spinning ? { rotate: 360 } : {}}
        transition={{ duration: 1, repeat: spinning ? Infinity : 0, ease: "linear" }}
        className="w-32 h-32 rounded-full border-8 border-zinc-800 flex items-center justify-center bg-zinc-900 shadow-[0_0_25px_rgba(255,49,49,0.4)]"
      >
        <span className="text-4xl font-black">{result !== null ? result : '?'}</span>
      </motion.div>
      <div className="flex gap-4 w-full">
        <button
          onClick={() => spin('red')}
          disabled={spinning}
          className="flex-1 py-4 bg-red-600 text-white font-black rounded-lg hover:bg-red-500 transition-all uppercase"
        >
          RED
        </button>
        <button
          onClick={() => spin('black')}
          disabled={spinning}
          className="flex-1 py-4 bg-zinc-950 text-white font-black rounded-lg hover:bg-zinc-800 border-2 border-white/10 transition-all uppercase"
        >
          BLACK
        </button>
      </div>
      <p className="text-xs text-zinc-400">Bet £{STAKE} to win £10</p>
    </div>
  );
};

const CardDraw = ({ balance, setBalance, isMuted, onClose }: GameProps) => {
  const [card, setCard] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);
  const STAKE = 8;
  const suits = ['♥', '♦', '♣', '♠'];
  const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  const draw = () => {
    if (drawing) return;
    setDrawing(true);
    setBalance(prev => prev - STAKE);
    playCasinoSound('spin', isMuted);

    setTimeout(() => {
      const v = values[Math.floor(Math.random() * values.length)];
      const s = suits[Math.floor(Math.random() * suits.length)];
      setCard(`${v}${s}`);
      setDrawing(false);

      if (['J', 'Q', 'K', 'A'].includes(v)) {
        setBalance(prev => prev + 25);
        playCasinoSound('win', isMuted);
      } else {
        playCasinoSound('loss', isMuted);
      }
    }, 600);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <motion.div
        animate={drawing ? { x: [0, -5, 5, -5, 5, 0] } : {}}
        className="w-24 h-36 bg-white rounded-xl flex items-center justify-center text-black text-5xl font-black shadow-[0_0_30px_rgba(255,255,255,0.3)]"
      >
        {card || '?'}
      </motion.div>
      <button
        onClick={draw}
        disabled={drawing}
        className="w-full py-4 bg-white text-black font-black rounded-lg hover:bg-zinc-200 transition-all uppercase tracking-widest"
      >
        DRAW CARD (£{STAKE})
      </button>
      <p className="text-xs text-zinc-400">Face card wins £25</p>
    </div>
  );
};

export default function App() {
  const [balance, setBalance] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [activeGame, setActiveGame] = useState<string | null>(null);

  const games = [
    { id: 'wheel', title: 'Goddess Wheel', icon: <Trophy />, color: 'neon-border-red', component: WheelSpin },
    { id: 'slots', title: 'Simp Slots', icon: <RotateCcw />, color: 'neon-border-pink', component: SlotMachine },
    { id: 'dice', title: 'Simp Dice', icon: <Dice5 />, color: 'neon-border-red', component: DiceGame },
    { id: 'flip', title: 'Simp Flip', icon: <Coins />, color: 'neon-border-pink', component: CoinFlip },
    { id: 'roulette', title: 'Simp Roulette', icon: <Zap />, color: 'neon-border-red', component: SimpRoulette },
    { id: 'cards', title: 'Simp Cards', icon: <Heart />, color: 'neon-border-pink', component: CardDraw },
  ];

  const socialLinks = [
    { name: 'Discord', url: 'https://discord.com', icon: <MessageCircle className="w-4 h-4" />, color: 'hover:bg-[#5865F2]' },
    { name: 'Twitter', url: 'https://twitter.com', icon: <Twitter className="w-4 h-4" />, color: 'hover:bg-[#1DA1F2]' },
    { name: 'Tribute', url: '#', icon: <Heart className="w-4 h-4" />, color: 'bg-neon-pink hover:bg-pink-500 text-white border-none' },
  ];

  return (
    <div className="relative min-h-screen pb-20">
      <SparkleBackground />

      {/* Thin Checkered Banner */}
      <div 
        className="w-full h-8 border-b border-white/10"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #1a1a1a 25%, transparent 25%), 
            linear-gradient(-45deg, #1a1a1a 25%, transparent 25%), 
            linear-gradient(45deg, transparent 75%, #1a1a1a 75%), 
            linear-gradient(-45deg, transparent 75%, #1a1a1a 75%)
          `,
          backgroundSize: '20px 20px',
          backgroundColor: '#0a0a0a',
        }}
      />

      {/* Top Section */}
      <header className="relative z-10 border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="max-w-[1280px] mx-auto px-4 py-4 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-neon-red rounded-full flex items-center justify-center shadow-[0_0_15px_#ff3131]">
                <Gamepad2 className="text-white w-6 h-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tighter neon-text-red italic uppercase">Kimi's Simp Trap</h1>
            </div>
            
            <nav className="flex gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-zinc-400 hover:text-white"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              {socialLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 transition-all text-sm font-medium hover:text-white hover:border-transparent ${link.color}`}
                >
                  {link.icon}
                  {link.name}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Game Modals */}
      {games.map(game => (
        <div key={game.id}>
          <GameModal 
            isOpen={activeGame === game.id}
            onClose={() => setActiveGame(null)}
            title={game.title}
            colorClass={game.color}
          >
            <game.component 
              balance={balance} 
              setBalance={setBalance} 
              isMuted={isMuted} 
              onClose={() => setActiveGame(null)} 
            />
          </GameModal>
        </div>
      ))}

      {/* Main Content */}
      <main className="relative z-10 max-w-[1280px] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {games.map(game => (
            <motion.button
              key={game.id}
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveGame(game.id)}
              className={`glass-card p-8 flex flex-col items-center gap-6 border-2 ${game.color} group transition-all`}
            >
              <div className={`w-20 h-20 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-4xl transition-all group-hover:scale-110 ${game.color.replace('border-', 'neon-text-')}`}>
                {game.icon}
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-1">{game.title}</h3>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Enter the Trap</p>
              </div>
            </motion.button>
          ))}
          
          <div className="glass-card p-6 flex flex-col gap-4 neon-border-red">
            <h3 className="text-xl font-bold neon-text-red flex items-center gap-2 uppercase tracking-tighter">
              <TrendingDown className="w-5 h-5" /> Top Debtors
            </h3>
            <div className="space-y-3">
              {[
                { name: 'BetaUser_01', debt: '£15,420' },
                { name: 'WalletDrainer', debt: '£12,100' },
                { name: 'KimisPet', debt: '£9,850' },
              ].map((simp, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-sm font-bold text-zinc-300">{i + 1}. {simp.name}</span>
                  <span className="text-sm font-black neon-text-red">{simp.debt}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-center text-zinc-500 italic mt-2">Will you be Kimi's biggest loser?</p>
          </div>
        </div>

        <div className="mt-12 glass-card p-8 neon-border-red text-center">
          <h2 className="text-3xl font-black neon-text-red mb-4 uppercase">KIMI ALWAYS WINS</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto font-medium italic">
            Drain your wallet for Kimi. Every spin, every bet, every loss belongs to Her. 
            Your bank account is Her playground.
          </p>
          <div className="mt-6">
            <button className="px-8 py-3 bg-neon-red text-white font-black rounded-full shadow-[0_0_20px_rgba(255,49,49,0.4)] hover:scale-105 transition-transform uppercase tracking-widest">
              Surrender Your Funds
            </button>
          </div>
        </div>
      </main>

      {/* Balance/Debt Display */}
      <div className="fixed bottom-8 right-8 z-50">
        <motion.div
          key={balance}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`glass-card p-6 min-w-[200px] border-2 ${balance >= 0 ? 'neon-border-pink' : 'neon-border-red'}`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
              {balance >= 0 ? 'Current Balance' : 'Total Debt Owed'}
            </span>
            {balance >= 0 ? <TrendingUp className="w-4 h-4 text-neon-pink" /> : <TrendingDown className="w-4 h-4 text-neon-red" />}
          </div>
          <div className={`text-4xl font-black ${balance >= 0 ? 'neon-text-pink' : 'neon-text-red'}`}>
            £{Math.abs(balance).toLocaleString()}
          </div>
          {balance < 0 && (
            <p className="text-[10px] text-neon-red mt-2 font-bold animate-pulse">
              KIMI IS WAITING FOR HER MONEY
            </p>
          )}
        </motion.div>
      </div>

      {/* Reset Button */}
      <button
        onClick={() => setBalance(0)}
        className="fixed bottom-8 left-8 z-50 p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
        title="Reset Debt"
      >
        <RotateCcw className="w-6 h-6 text-zinc-400 group-hover:text-white" />
      </button>
    </div>
  );
}
