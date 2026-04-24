import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS } from '../constants';
import { useStore } from '../store/useStore';
import { ShoppingBag, SlidersHorizontal, X, Heart } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';

const CATEGORIES = [
  'All Units', 'Jackets', 'Shirts', 'T-shirts', 'Jeans',
  'Trousers', 'Cargo Pants', 'Shoes', 'Overshirt'
];

export default function Shop() {
  const { user } = useAuth();
  const { addItem } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All Units');
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedMaterial, setSelectedMaterial] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlistIds(new Set());
      return;
    }
    const { data } = await supabase
      .from('wishlist')
      .select('product_id')
      .eq('user_id', user.id);
    
    if (data) {
      setWishlistIds(new Set(data.map(item => item.product_id)));
    }
  }, [user]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) {
      const normalized = cat.replace(/_/g, ' ');
      setActiveCategory(normalized);
    } else {
      setActiveCategory('All Units');
    }
    setSelectedColor('All');
    setSelectedMaterial('All');
    
    fetchWishlist();
  }, [location.search, fetchWishlist]);

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const isWishlisted = wishlistIds.has(productId);
    
    if (isWishlisted) {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
      
      if (!error) {
        const next = new Set(wishlistIds);
        next.delete(productId);
        setWishlistIds(next);
      }
    } else {
      const { error } = await supabase
        .from('wishlist')
        .insert({ user_id: user.id, product_id: productId });
      
      if (!error) {
        const next = new Set(wishlistIds);
        next.add(productId);
        setWishlistIds(next);
      }
    }
  };

  const categoryProducts = PRODUCTS.filter(p => {
    if (activeCategory === 'All Units') return true;
    return p.category === activeCategory;
  });

  const availableColors = ['All', ...Array.from(new Set(categoryProducts.map(p => p.color)))];
  const availableMaterials = ['All', ...Array.from(new Set(categoryProducts.map(p => p.material)))];

  const filteredProducts = categoryProducts.filter(p => {
    const matchesColor = selectedColor === 'All' || p.color === selectedColor;
    const matchesMaterial = selectedMaterial === 'All' || p.material === selectedMaterial;
    return matchesColor && matchesMaterial;
  });

  const handleAddItem = (product: typeof PRODUCTS[0]) => {
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const displayTitle = activeCategory === 'All Units' ? 'All Collection' : activeCategory;

  return (
    <div className="w-full bg-[#F5F5F5] min-h-screen">
      <div className="bg-white border-b-4 border-black px-4 md:px-10 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-black/30 mb-3">
            <button onClick={() => navigate('/shop')} className="hover:text-black transition-colors">Shop</button>
            {activeCategory !== 'All Units' && (
              <>
                <span>/</span>
                <span className="text-black">{activeCategory}</span>
              </>
            )}
          </div>

          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-5xl md:text-7xl font-display font-black uppercase tracking-tighter leading-none text-black">
                {displayTitle}
              </h1>
              <p className="text-xs font-bold tracking-[0.3em] text-black/30 mt-2 uppercase">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Item' : 'Items'}
              </p>
            </div>

            <button
              onClick={() => setShowFilters(v => !v)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 border-2 border-black font-display font-black text-xs uppercase tracking-widest transition-all",
                showFilters ? "bg-black text-[#D4FF00]" : "bg-white text-black hover:bg-[#D4FF00]"
              )}
            >
              {showFilters ? <X size={14} /> : <SlidersHorizontal size={14} />}
              {showFilters ? 'Close' : 'Filter'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => navigate(`/shop?category=${cat.replace(' ', '_')}`)}
                className={cn(
                  "px-4 py-2 text-xs font-display font-black uppercase tracking-wider border-2 transition-all",
                  activeCategory === cat
                    ? "bg-black text-[#D4FF00] border-black"
                    : "bg-white text-black border-black/20 hover:border-black hover:bg-[#D4FF00]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-5 mt-5 border-t-2 border-black/10 flex flex-wrap gap-10">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-black/40 mb-2">Color</p>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map(color => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            "px-3 py-1.5 text-[10px] font-black tracking-wider border-2 transition-all uppercase",
                            selectedColor === color
                              ? "bg-black text-white border-black"
                              : "bg-white text-black/50 border-black/10 hover:border-black hover:text-black"
                          )}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-black/40 mb-2">Material</p>
                    <div className="flex flex-wrap gap-2">
                      {availableMaterials.map(mat => (
                        <button
                          key={mat}
                          onClick={() => setSelectedMaterial(mat)}
                          className={cn(
                            "px-3 py-1.5 text-[10px] font-black tracking-wider border-2 transition-all uppercase",
                            selectedMaterial === mat
                              ? "bg-black text-white border-black"
                              : "bg-white text-black/50 border-black/10 hover:border-black hover:text-black"
                          )}
                        >
                          {mat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-10 py-8">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <ShoppingBag size={64} strokeWidth={0.5} className="opacity-10 mb-4" />
            <p className="font-display font-black text-2xl uppercase tracking-widest opacity-20">No items found</p>
            <button
              onClick={() => { setSelectedColor('All'); setSelectedMaterial('All'); }}
              className="mt-6 btn-neo bg-black text-[#D4FF00] px-6 py-3 text-sm font-display font-black uppercase tracking-widest"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {filteredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className="group bg-white border-2 border-black flex flex-col hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-200"
              >
                <div className="relative aspect-square bg-[#F9F9F9] overflow-hidden border-b-2 border-black">
                  <span className="absolute top-3 left-3 z-10 bg-white border border-black/10 text-[9px] font-black uppercase tracking-widest px-2 py-1 text-black/40">
                    {product.category}
                  </span>

                  <button 
                    onClick={() => toggleWishlist(product.id)}
                    className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur-sm border-2 border-black hover:bg-[#D4FF00] transition-colors"
                  >
                    <Heart 
                      size={14} 
                      className={cn(wishlistIds.has(product.id) ? "fill-[#FF5722] text-[#FF5722]" : "text-black")} 
                    />
                  </button>

                  <Link to={`/product/${product.id}`} className="block w-full h-full">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex-1">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-display font-black text-sm uppercase tracking-tight leading-tight mb-1 hover:text-[#FF5722] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-[10px] font-bold text-black/40 uppercase tracking-widest">
                      {product.color} · {product.material}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t-2 border-black/5">
                    <span className="text-xl font-display font-black">
                      ${product.price}
                    </span>

                    <button
                      onClick={() => handleAddItem(product)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-2 border-2 border-black text-[10px] font-display font-black uppercase tracking-wider transition-all",
                        addedId === product.id
                          ? "bg-[#D4FF00] text-black scale-95"
                          : "bg-black text-white hover:bg-[#D4FF00] hover:text-black"
                      )}
                    >
                      <ShoppingBag size={11} />
                      {addedId === product.id ? 'Added!' : 'Add'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

