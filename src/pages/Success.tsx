import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Success() {
  const { clearCart } = useStore();

  useEffect(() => {
    clearCart();
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00ffcc', '#ffffff', '#1a1a1a']
    });
  }, []);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <div className="w-24 h-24 bg-luxury-accent/10 rounded-full flex items-center justify-center mb-10 border border-luxury-accent/30">
        <CheckCircle className="text-luxury-accent" size={48} />
      </div>
      <h1 className="text-6xl font-bold tracking-tighter mb-4">ORDER CONFIRMED</h1>
      <p className="text-luxury-white/60 max-w-md mx-auto mb-12 text-lg font-light leading-relaxed">
        Your transmission has been received. Your LEO garments are being synthesized and will ship shortly.
      </p>
      <Link 
        to="/shop" 
        className="flex items-center space-x-4 bg-luxury-white text-luxury-black px-10 py-5 font-bold tracking-widest hover:bg-luxury-accent transition-colors"
      >
        <span>BACK TO ARCHIVE</span>
        <ArrowRight size={18} />
      </Link>
    </div>
  );
}
