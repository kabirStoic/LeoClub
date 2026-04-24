import { ShoppingBag, Menu, X, User, ChevronDown, Sun, Snowflake, Leaf, Flower2, Layers, Zap, Globe } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import { useAuth } from '../lib/useAuth';
import { cn } from '../lib/utils';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const CLOTHING_CATEGORIES = [
  "All Units", "Jackets", "Shirts", "T-shirts", "Jeans", "Trousers", "Cargo Pants", "Shoes", "Overshirt"
];

const COLLECTIONS = [
  {
    label: 'Seasonal',
    icon: <Sun size={14} />,
    color: 'bg-[#D4FF00]',
    items: [
      { name: 'Summer Collection', icon: <Sun size={12} />, tag: 'SS26', desc: 'Lightweight & breathable' },
      { name: 'Autumn Drops', icon: <Leaf size={12} />, tag: 'AW25', desc: 'Earthy tones & textures' },
      { name: 'Winter Capsule', icon: <Snowflake size={12} />, tag: 'WN25', desc: 'Heavy layers & warmth' },
      { name: 'Spring Essentials', icon: <Flower2 size={12} />, tag: 'SP26', desc: 'Fresh cuts & pastels' },
    ],
  },
  {
    label: 'Drops',
    icon: <Zap size={14} />,
    color: 'bg-[#FFB5A7]',
    items: [
      { name: 'Atelier Edition', icon: <Layers size={12} />, tag: 'EXCLUSIVE', desc: 'Limited to 100 units' },
      { name: 'Collab Series', icon: <Globe size={12} />, tag: 'NEW', desc: 'Special collabs' },
    ],
  },
];

export function Navbar() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useStore();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const currentCategory = queryParams.get('category')?.replace('_', ' ') || 'All Units';
  const collectionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpenCart = () => setIsCartOpen(true);
    window.addEventListener('open-cart', handleOpenCart);
    return () => window.removeEventListener('open-cart', handleOpenCart);
  }, []);

  // Close collections dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (collectionsRef.current && !collectionsRef.current.contains(e.target as Node)) {
        setIsCollectionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleCheckout = async () => {
    if (!user) {
      setIsCartOpen(false);
      navigate('/login');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total: totalPrice(),
          items: items,
          status: 'Processing',
        })
        .select()
        .single();

      if (error) throw error;

      // Clear cart and close
      clearCart();
      setIsCartOpen(false);
      navigate('/profile?tab=orders');
      
      // Show custom success notification or alert
      alert(`Order Placed Successfully! Order ID: ${data.id.slice(0, 8).toUpperCase()}`);
    } catch (err: any) {
      console.error(err);
      alert(`Checkout failed: ${err.message}`);
    }
  };

  const userInitials = user
    ? (user.user_metadata?.full_name || user.email?.split('@')[0] || 'U')
        .split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : null;

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-white border-b-4 border-black">
        {/* Top Utility Bar */}
        <div className="w-full border-b border-black/5 px-8 py-2 flex items-center justify-between text-[10px] bg-white">
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-widest opacity-80">Enter Pincode</span>
            <span className="opacity-30">-</span>
            <span className="underline cursor-pointer opacity-50 hover:opacity-100 transition-opacity">to check delivery</span>
          </div>
          <div className="hidden md:flex items-center gap-6 opacity-40 font-bold uppercase tracking-widest">
            <Link to="#" className="hover:opacity-100 transition-opacity">Track Order</Link>
            <Link to="#" className="hover:opacity-100 transition-opacity">Support</Link>
          </div>
        </div>

        {/* Main Branding Bar */}
        <div className="w-full flex items-center justify-between px-6 md:px-10 py-3 md:py-4 border-b border-black/5">
          {/* Left: Hamburger (Collections) + Mobile Menu */}
          <div className="flex-1 flex items-center gap-3">
            {/* Hamburger menu for mobile */}
            <button
              id="mobile-menu-btn"
              className="md:hidden cursor-pointer p-1 hover:bg-[#D4FF00] transition-colors border-2 border-transparent hover:border-black"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            {/* Collections 3-line button — desktop */}
            <div className="hidden md:block relative" ref={collectionsRef}>
              <button
                id="collections-btn"
                onClick={() => setIsCollectionsOpen(!isCollectionsOpen)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 font-display font-black text-[10px] uppercase tracking-widest border-2 border-black transition-all",
                  isCollectionsOpen
                    ? "bg-black text-[#D4FF00]"
                    : "bg-white text-black hover:bg-[#D4FF00]"
                )}
              >
                {/* Three line icon */}
                <div className="flex flex-col gap-[3px]">
                  <span className="block w-4 h-[2px] bg-current" />
                  <span className="block w-3 h-[2px] bg-current" />
                  <span className="block w-4 h-[2px] bg-current" />
                </div>
                Collections
                <ChevronDown
                  size={12}
                  className={cn("transition-transform", isCollectionsOpen ? "rotate-180" : "")}
                />
              </button>

              {/* Collections Dropdown */}
              <AnimatePresence>
                {isCollectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 w-72 bg-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-50 overflow-hidden"
                  >
                    {COLLECTIONS.map((group) => (
                      <div key={group.label}>
                        <div className={`${group.color} px-4 py-2 border-b-2 border-black flex items-center gap-2`}>
                          {group.icon}
                          <span className="font-display font-black text-[11px] uppercase tracking-widest">{group.label}</span>
                        </div>
                        {group.items.map((item) => (
                          <Link
                            key={item.name}
                            to={`/shop?collection=${encodeURIComponent(item.name)}`}
                            onClick={() => setIsCollectionsOpen(false)}
                            className="flex items-center justify-between px-4 py-3 border-b border-black/5 hover:bg-[#F5F5F5] transition-colors group/item"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-black/40 group-hover/item:text-black transition-colors">{item.icon}</span>
                              <div>
                                <p className="font-bold text-xs tracking-tight">{item.name}</p>
                                <p className="text-[10px] text-black/40">{item.desc}</p>
                              </div>
                            </div>
                            <span className="text-[9px] font-black bg-black text-white px-1.5 py-0.5 tracking-wider">
                              {item.tag}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Center: Logo */}
          <Link to="/" className="flex-1 flex justify-center">
            <h1
              className="text-4xl font-display font-black tracking-tighter uppercase text-black hover:text-[#D4FF00] transition-colors"
              style={{ WebkitTextStroke: '1px black' }}
            >
              LEO
            </h1>
          </Link>

          {/* Right: User + Cart */}
          <div className="flex-1 flex items-center justify-end space-x-4 md:space-x-8">
            {/* Auth-aware user icon */}
            {user ? (
              <Link
                to="/profile"
                id="profile-link"
                className="hidden md:flex items-center gap-2 group"
                title="My Profile"
              >
                <div className="w-8 h-8 bg-[#D4FF00] border-2 border-black flex items-center justify-center font-display font-black text-[11px] group-hover:bg-black group-hover:text-[#D4FF00] transition-all">
                  {userInitials}
                </div>
              </Link>
            ) : (
              <Link to="/login" id="login-link" className="hidden md:block hover:text-[#D4FF00] transition-colors">
                <User size={18} strokeWidth={3} className="cursor-pointer" />
              </Link>
            )}

            {/* Cart */}
            <button
              id="cart-btn"
              onClick={() => setIsCartOpen(true)}
              className="group/cart flex items-center gap-4"
            >
              <div className="relative">
                <ShoppingBag size={20} strokeWidth={1.5} className="opacity-60 group-hover/cart:opacity-100 transition-opacity" />
                {items.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-luxury-accent text-black text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {totalItems()}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="w-full bg-[#FFB5A7] border-b-4 border-black overflow-x-auto no-scrollbar hidden md:block">
          <div className="max-w-screen-xl mx-auto flex items-center justify-start md:justify-center px-8">
            {CLOTHING_CATEGORIES.map((cat) => (
                <div className="relative h-full flex items-center">
                  <Link
                    key={cat}
                    to={`/shop?category=${cat.replace(' ', '_')}`}
                    className={cn(
                      "px-6 py-4 text-[10px] font-display font-black uppercase tracking-wider transition-all relative group/link whitespace-nowrap z-10",
                      currentCategory === cat ? "text-[#FF5722]" : "text-black hover:text-[#FF5722]"
                    )}
                  >
                    {cat}
                  </Link>
                  {currentCategory === cat && (
                    <motion.div 
                      layoutId="nav-active"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF5722] z-20"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </div>
            ))}
          </div>
        </div>
      </header>

      {/* ── Mobile Full-Screen Menu ────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 left-0 h-full w-80 bg-white border-r-8 border-black z-[210] flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between px-6 py-5 bg-black border-b-4 border-black">
                <span className="text-2xl font-display font-black text-[#D4FF00] uppercase">LEO Menu</span>
                <button onClick={() => setIsMobileMenuOpen(false)}>
                  <X size={24} className="text-white" />
                </button>
              </div>

              {/* User block */}
              {user ? (
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-4 px-6 py-5 bg-[#D4FF00] border-b-4 border-black"
                >
                  <div className="w-10 h-10 bg-black flex items-center justify-center font-display font-black text-[#D4FF00] text-sm">
                    {userInitials}
                  </div>
                  <div>
                    <p className="font-display font-black text-sm uppercase">My Profile</p>
                    <p className="text-[10px] font-bold text-black/60">{user.email}</p>
                  </div>
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-4 px-6 py-5 bg-[#D4FF00] border-b-4 border-black"
                >
                  <User size={20} />
                  <span className="font-display font-black text-sm uppercase">Sign In / Sign Up</span>
                </Link>
              )}

              {/* Clothing categories */}
              <div className="px-6 py-4 border-b-4 border-black/10">
                <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-3">Shop by Category</p>
                {CLOTHING_CATEGORIES.map((cat) => (
                  <Link
                    key={cat}
                    to={`/shop?category=${cat.replace(' ', '_')}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 border-b border-black/5 font-bold text-sm hover:text-[#FF5722] transition-colors"
                  >
                    {cat}
                    <ChevronDown size={14} className="-rotate-90 opacity-30" />
                  </Link>
                ))}
              </div>

              {/* Seasonal Collections */}
              <div className="px-6 py-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-3">Collections</p>
                {COLLECTIONS.flatMap((g) => g.items).map((item) => (
                  <Link
                    key={item.name}
                    to={`/shop?collection=${encodeURIComponent(item.name)}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3 border-b border-black/5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-black/40">{item.icon}</span>
                      <span className="font-bold text-sm">{item.name}</span>
                    </div>
                    <span className="text-[9px] font-black bg-black text-white px-1.5 py-0.5">{item.tag}</span>
                  </Link>
                ))}
              </div>

              {/* Sign out */}
              {user && (
                <div className="mt-auto px-6 py-6 border-t-4 border-black">
                  <button
                    onClick={async () => { await signOut(); setIsMobileMenuOpen(false); navigate('/'); }}
                    className="w-full btn-neo bg-[#FF5722] text-white py-3 font-display font-black uppercase tracking-widest text-sm"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Cart Sidebar ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-[#F5F5F5] border-l-8 border-black z-[110] p-8 flex flex-col shadow-neo"
            >
              <div className="flex items-center justify-between mb-12 border-b-4 border-black pb-6">
                <div className="space-y-1">
                  <h2 className="text-4xl font-display font-black uppercase tracking-tighter">BAG</h2>
                  <p className="text-[10px] font-bold opacity-30 tracking-[0.2em]">{totalItems()} UNITS LOADED</p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-12 h-12 rounded-full border border-black/10 flex items-center justify-center hover:bg-black hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-8 pr-2">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-10 space-y-4">
                    <ShoppingBag size={80} strokeWidth={0.5} />
                    <p className="font-serif italic text-lg">Empty Inventory</p>
                  </div>
                ) : (
                  items.map(item => (
                    <div key={item.id} className="flex space-x-6">
                      <div className="w-24 h-32 bg-white rounded-none overflow-hidden shrink-0 border-4 border-black p-1 shadow-neo-sm">
                        <img src={item.image} className="w-full h-full object-cover grayscale" alt={item.name} />
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div className="space-y-1">
                          <h3 className="font-bold text-sm tracking-tight">{item.name}</h3>
                          <p className="text-[10px] font-bold tracking-widest text-luxury-accent">ATELIER_02</p>
                          <p className="text-lg font-serif italic text-luxury-ink/80">${item.price}</p>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center space-x-4 h-10 border border-black/5 px-3 rounded-full">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="text-lg font-bold opacity-30 hover:opacity-100"
                            >-</button>
                            <span className="text-[11px] font-bold w-4 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="text-lg font-bold opacity-30 hover:opacity-100"
                            >+</button>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-[10px] font-bold tracking-widest opacity-30 hover:opacity-100 hover:text-red-500 underline underline-offset-4"
                          >REMOVE</button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="mt-12 space-y-6 bg-[#D4FF00] p-8 rounded-none border-4 border-black shadow-neo">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-display font-black tracking-widest uppercase text-black">TOTAL_RECAP</span>
                    <span className="text-4xl font-display font-black">${totalPrice()}</span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full btn-neo bg-black text-white h-16 font-display font-black uppercase tracking-wider text-xl hover:bg-[#FF5722]"
                  >
                    CONTINUE TO CHECKOUT
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
