import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS } from '../constants';
import { useStore } from '../store/useStore';
import { ShoppingBag, Heart } from 'lucide-react';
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
    <div className="w-full bg-white min-h-screen pt-0">
      <div className="max-w-7xl mx-auto px-4 md:px-10">
        <div className="flex flex-col items-center justify-center mb-16">
          <h1 className="text-5xl md:text-8xl font-display font-black uppercase tracking-tighter leading-none text-black mb-6">
            {displayTitle}
          </h1>
          <div className="flex items-center gap-8 w-full max-w-lg">
            <div className="h-[2px] flex-1 bg-black/10" />
            <div className="relative group">
              <div className="absolute inset-0 bg-black translate-x-[6px] translate-y-[6px]" />
              <div className="relative bg-white border-4 border-black px-8 py-3">
                <span className="text-xs font-black tracking-[0.4em] text-[#FF5722] uppercase">
                  PIECES // {filteredProducts.length}
                </span>
              </div>
            </div>
            <div className="h-[2px] flex-1 bg-black/10" />
          </div>
        </div>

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 pb-32">
            {filteredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className="group relative flex flex-col transition-all duration-200"
              >
                {/* Image Container */}
                <div className="relative aspect-[3/4] bg-[#F9F9F9] overflow-hidden border-4 border-black">
                  {/* Wishlist Button - Only functional icon on image */}
                  <div className="absolute top-6 right-6 z-20">
                    <button 
                      onClick={() => toggleWishlist(product.id)}
                      className="relative w-12 h-12 bg-white border-4 border-black flex items-center justify-center shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                    >
                      <Heart 
                        size={20} 
                        className={cn(wishlistIds.has(product.id) ? "fill-[#FF5722] text-[#FF5722]" : "text-black")} 
                      />
                    </button>
                  </div>

                  <Link to={`/product/${product.id}`} className="block w-full h-full">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    />
                  </Link>
                </div>

                {/* Info Container - No Name, Just Price and Bag */}
                <div className="py-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between mt-auto pt-4 border-t-2 border-black">
                    <span className="text-2xl font-display font-black">
                      ${product.price}
                    </span>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAddItem(product)}
                      className={cn(
                        "relative flex items-center gap-2 px-5 py-3 border-4 border-black text-[11px] font-display font-black uppercase tracking-wider transition-all overflow-hidden",
                        addedId === product.id
                          ? "bg-[#D4FF00] text-black"
                          : "bg-black text-white hover:bg-[#D4FF00] hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
                      )}
                    >
                      <AnimatePresence mode="wait">
                        {addedId === product.id ? (
                          <motion.div
                            key="added"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", damping: 10, stiffness: 200 }}
                            >
                              ✓
                            </motion.span>
                            ADDED
                          </motion.div>
                        ) : (
                          <motion.div
                            key="add"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <ShoppingBag size={14} />
                            ADD TO BAG
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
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

