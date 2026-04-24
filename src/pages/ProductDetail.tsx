import { useParams, Link, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../constants';
import { ThreeViewer } from '../components/ThreeViewer';
import { useStore } from '../store/useStore';
import { ShoppingBag, ArrowLeft, RefreshCw, Box, Minus, Plus, Heart } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../lib/useAuth';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS.find((p) => p.id === id);
  const { user } = useAuth();
  const { addItem } = useStore();
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user || !id) return;
    const { data } = await supabase
      .from('wishlist')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', id)
      .single();
    
    setIsWishlisted(!!data);
  }, [user, id]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isWishlisted) {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', id);
      
      if (!error) setIsWishlisted(false);
    } else {
      const { error } = await supabase
        .from('wishlist')
        .insert({ user_id: user.id, product_id: id });
      
      if (!error) setIsWishlisted(true);
    }
  };

  if (!product) return <div className="text-center py-40">Product not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <Link to="/shop" className="flex items-center space-x-3 text-luxury-ink/40 mb-16 hover:text-luxury-ink transition-colors text-[10px] font-bold tracking-[0.3em]">
        <ArrowLeft size={12} strokeWidth={3} />
        <span>BACK TO ARCHIVE</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 xl:gap-32">
        {/* Visual Frame */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/5] bg-[#F9F9F9] rounded-[40px] overflow-hidden relative group border border-black/5 p-8 lg:p-12">
             <div className="w-full h-full bg-white rounded-[32px] overflow-hidden shadow-[inset_0_0_60px_rgba(0,0,0,0.02)] relative">
               <ThreeViewer modelUrl={product.modelUrl} />
               
               {/* Interaction Controls */}
               <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-4 bg-white/80 backdrop-blur-2xl rounded-full border border-black/5 shadow-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 z-10">
                  <div className="flex items-center gap-2 pr-4 border-r border-black/10">
                     <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                     <span className="text-[10px] font-bold tracking-widest opacity-40">3D_ACTIVE</span>
                  </div>
                  <div className="flex gap-4">
                    <RefreshCw size={14} className="opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
                    <Box size={14} className="opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
                  </div>
               </div>

               {/* Secondary Focus Detail */}
               <div className="absolute top-10 right-10 w-32 aspect-square rounded-2xl overflow-hidden border-2 border-white shadow-2xl scale-0 group-hover:scale-100 transition-transform duration-700 bg-white p-1 z-10">
                  <img src={product.image} className="w-full h-full object-contain rounded-xl" alt="Detail" />
               </div>
             </div>
          </div>
        </div>

        {/* Info Frame */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="space-y-12">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-luxury-accent text-black text-[9px] font-black tracking-widest rounded-sm">NEW_ARRIVALS</span>
                  <span className="text-[10px] font-bold tracking-[0.4em] opacity-30 uppercase">{product.category} / ATELIER_02</span>
                </div>
                <button 
                  onClick={toggleWishlist}
                  className="p-3 bg-white border border-black/5 rounded-full shadow-lg hover:bg-[#D4FF00] transition-colors group"
                >
                  <Heart 
                    size={20} 
                    className={cn(isWishlisted ? "fill-[#FF5722] text-[#FF5722]" : "text-black/20 group-hover:text-black")} 
                  />
                </button>
              </div>
              
              <div className="space-y-2">
                <h1 className="text-7xl font-bold tracking-tighter leading-[0.9] text-luxury-ink">
                  {product.name}
                </h1>
                <div className="flex items-center gap-4 pt-2">
                  <p className="text-4xl font-serif italic text-luxury-ink/80">${product.price}.00</p>
                  <span className="text-[10px] font-bold tracking-widest opacity-20 uppercase">Tax included</span>
                </div>
              </div>
            </div>

            <p className="text-lg text-luxury-ink/80 font-medium leading-relaxed">
              {product.description}
            </p>
            <p className="text-sm text-luxury-ink/50 font-light leading-relaxed">
              A sculptural synthesis of high-performance materials and vibrant aesthetics. Designed to adapt to the kinetic rhythm of the modern user.
            </p>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold tracking-[0.3em] uppercase opacity-40">Select Identity / Size</h4>
                  <button className="text-[9px] font-bold tracking-widest underline opacity-30 uppercase hover:opacity-100 transition-opacity">Size Guide</button>
                </div>
                <div className="flex gap-3">
                  {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <button 
                      key={s} 
                      onClick={() => setSize(s)}
                      className={`flex-1 h-14 rounded-2xl border text-[11px] font-bold transition-all flex items-center justify-center ${size === s ? 'bg-gradient-to-r from-luxury-accent to-pink-500 text-white border-transparent shadow-lg shadow-luxury-accent/30' : 'border-black/10 hover:border-luxury-accent hover:text-luxury-accent'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-bold tracking-[0.3em] uppercase opacity-40">Quantity</h4>
                <div className="flex items-center gap-6 p-2 rounded-3xl border border-black/10 w-max glass hover:border-luxury-accent/30 transition-colors">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 hover:bg-black/5 rounded-full transition-colors"><Minus size={16} /></button>
                  <span className="w-8 text-center font-bold text-lg">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="p-3 hover:bg-black/5 rounded-full transition-colors"><Plus size={16} /></button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={() => addItem(product, quantity)}
                  className="flex-1 bg-black/5 text-luxury-ink border border-black/10 h-16 rounded-3xl font-bold tracking-[0.15em] text-xs hover:bg-black/10 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={16} /> ADD TO CART
                </button>
                <button 
                  onClick={() => { 
                    addItem(product, quantity); 
                    window.dispatchEvent(new CustomEvent('open-cart')); 
                  }}
                  className="flex-1 bg-gradient-to-r from-luxury-accent via-pink-500 to-purple-600 text-white shadow-xl shadow-luxury-accent/20 h-16 rounded-3xl font-bold tracking-[0.15em] text-xs hover:opacity-90 transition-all active:scale-[0.98]"
                >
                  BUY NOW
                </button>
              </div>
            </div>

            {/* Technical Metadata */}
            <div className="grid grid-cols-2 gap-12 pt-16 border-t border-black/5">
              <div className="space-y-2">
                <h5 className="text-[10px] font-bold tracking-widest uppercase text-luxury-ink/30">Architecture</h5>
                <p className="text-[11px] font-bold text-luxury-ink/60 uppercase tracking-tight">85% Bio-Tech Fiber / Poly-Mesh</p>
              </div>
              <div className="space-y-2">
                <h5 className="text-[10px] font-bold tracking-widest uppercase text-luxury-ink/30">Logistics</h5>
                <p className="text-[11px] font-bold text-luxury-ink/60 uppercase tracking-tight">Ships with Express Atelier ID</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

