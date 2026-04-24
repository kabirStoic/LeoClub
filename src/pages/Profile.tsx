import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  User, ShoppingBag, Heart, Package, Settings,
  LogOut, ChevronRight, Edit3, Star, MapPin, Bell, Shield, Save
} from 'lucide-react';
import { useAuth } from '../lib/useAuth';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';

type Tab = 'overview' | 'cart' | 'orders' | 'wishlist' | 'settings';

interface Order {
  id: string;
  created_at: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  total: number;
  items: any[];
}

const statusColors: Record<string, string> = {
  Delivered: 'bg-[#D4FF00] text-black',
  Processing: 'bg-[#FFB5A7] text-black',
  Shipped: 'bg-[#FF5722] text-white',
  Cancelled: 'bg-black text-white',
};

export default function Profile() {
  const { user, profile, loading, signOut, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { items: cartItems, totalItems, totalPrice, removeItem, updateQuantity } = useStore();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '' });

  const fetchData = useCallback(async () => {
    if (!user) return;

    // Fetch Orders
    const { data: ordersData } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (ordersData) setOrders(ordersData);

    // Fetch Wishlist
    const { data: wishlistData } = await supabase
      .from('wishlist')
      .select('*')
      .eq('user_id', user.id);
    
    if (wishlistData) setWishlist(wishlistData);
  }, [user]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as Tab;
    if (tab && ['overview', 'cart', 'orders', 'wishlist', 'settings'].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    } else if (user) {
      fetchData();
      if (profile) {
        setEditData({ name: profile.name || '', phone: profile.phone || '' });
      }
    }
  }, [user, loading, navigate, fetchData, profile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-8 border-black border-t-[#D4FF00] rounded-full animate-spin mx-auto" />
          <p className="font-display font-black text-xl uppercase tracking-widest">Loading Profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const displayName = profile?.name || user.email?.split('@')[0] || 'LEO Member';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleUpdateProfile = async () => {
    const { error } = await updateProfile(editData);
    if (!error) {
      setIsEditing(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'overview', label: 'Overview', icon: <User size={16} /> },
    { key: 'cart', label: 'My Bag', icon: <ShoppingBag size={16} />, count: totalItems() },
    { key: 'orders', label: 'Orders', icon: <Package size={16} />, count: orders.length },
    { key: 'wishlist', label: 'Wishlist', icon: <Heart size={16} />, count: wishlist.length },
    { key: 'settings', label: 'Settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] w-full">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black border-4 border-black shadow-[8px_8px_0px_0px_rgba(212,255,0,1)] mb-6 overflow-hidden"
        >
          <div className="relative p-8 md:p-12">
            <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGw0MCA0ME00MCAwbC00MCA0MCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+')]" />

            <div className="relative flex flex-col md:flex-row items-start md:items-center gap-8">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-[#D4FF00] border-4 border-white flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)]">
                  <span className="text-3xl md:text-4xl font-display font-black text-black">{initials}</span>
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tight text-[#D4FF00]">
                    {displayName}
                  </h1>
                  <span className="bg-[#D4FF00] text-black text-[9px] font-black px-2 py-1 border border-white/30 uppercase tracking-widest">
                    LEO Member
                  </span>
                </div>
                <p className="text-white/60 font-bold mb-1">{user.email}</p>
                <div className="flex flex-wrap gap-6 mt-4">
                  <div className="flex items-center gap-2 text-white/40 text-xs font-bold tracking-widest uppercase">
                    <Star size={12} className="text-[#D4FF00]" />
                    <span>Member since {joinDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/40 text-xs font-bold tracking-widest uppercase">
                    <Package size={12} className="text-[#FFB5A7]" />
                    <span>{orders.length} Orders</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/40 text-xs font-bold tracking-widest uppercase">
                    <ShoppingBag size={12} className="text-[#FF5722]" />
                    <span>{totalItems()} items in bag</span>
                  </div>
                </div>
              </div>

              {/* Sign Out */}
              <button
                onClick={async () => { await signOut(); navigate('/'); }}
                className="flex items-center gap-2 border-2 border-white/20 px-4 py-2 text-white/60 hover:border-[#FF5722] hover:text-[#FF5722] transition-all text-xs font-display font-black uppercase tracking-widest"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Tabs */}
          <div className="lg:col-span-1">
            <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              {tabs.map((tab, idx) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center justify-between px-6 py-4 text-left transition-all group ${
                    idx < tabs.length - 1 ? 'border-b-2 border-black/10' : ''
                  } ${
                    activeTab === tab.key
                      ? 'bg-black text-[#D4FF00]'
                      : 'hover:bg-[#F5F5F5] text-black'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeTab === tab.key ? 'text-[#D4FF00]' : 'text-black/40 group-hover:text-black'}>
                      {tab.icon}
                    </span>
                    <span className="font-display font-black text-sm uppercase tracking-wider">{tab.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-sm ${
                        activeTab === tab.key ? 'bg-[#D4FF00] text-black' : 'bg-black text-white'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                    <ChevronRight size={14} className={activeTab === tab.key ? 'text-[#D4FF00]' : 'opacity-30'} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Orders', value: orders.length, color: 'bg-[#D4FF00]', icon: <Package size={20} /> },
                        { label: 'In Bag', value: totalItems(), color: 'bg-[#FFB5A7]', icon: <ShoppingBag size={20} /> },
                        { label: 'Wishlist', value: wishlist.length, color: 'bg-[#FF5722]', icon: <Heart size={20} /> },
                        { label: 'Points', value: 750, color: 'bg-white', icon: <Star size={20} /> },
                      ].map((stat) => (
                        <div key={stat.label} className={`${stat.color} border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6`}>
                          <div className="mb-2">{stat.icon}</div>
                          <div className="text-3xl font-display font-black">{stat.value}</div>
                          <div className="text-xs font-black uppercase tracking-widest opacity-70">{stat.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Account Details */}
                    <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                      <div className="bg-black p-4 border-b-4 border-black flex items-center justify-between">
                        <h2 className="font-display font-black text-lg uppercase tracking-widest text-[#D4FF00]">Personal Information</h2>
                        <button 
                          onClick={() => isEditing ? handleUpdateProfile() : setIsEditing(true)}
                          className="flex items-center gap-2 text-white/60 hover:text-[#D4FF00] transition-colors"
                        >
                          {isEditing ? <Save size={16} /> : <Edit3 size={16} />}
                          <span className="text-xs font-black uppercase tracking-widest">{isEditing ? 'Save' : 'Edit'}</span>
                        </button>
                      </div>
                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-black/5 pb-4">
                          <div className="flex items-center gap-3">
                            <User size={14} className="text-black/30" />
                            <span className="text-xs font-display font-black uppercase tracking-widest text-black/50">Full Name</span>
                          </div>
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editData.name} 
                              onChange={(e) => setEditData({...editData, name: e.target.value})}
                              className="border-2 border-black px-2 py-1 text-sm font-bold bg-[#F5F5F5] outline-none focus:bg-white"
                            />
                          ) : (
                            <span className="font-bold text-sm text-black">{displayName}</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between border-b border-black/5 pb-4">
                          <div className="flex items-center gap-3">
                            <Shield size={14} className="text-black/30" />
                            <span className="text-xs font-display font-black uppercase tracking-widest text-black/50">Email Address</span>
                          </div>
                          <span className="font-bold text-sm text-black/40">{user.email}</span>
                        </div>
                        <div className="flex items-center justify-between border-b border-black/5 pb-4">
                          <div className="flex items-center gap-3">
                            <Bell size={14} className="text-black/30" />
                            <span className="text-xs font-display font-black uppercase tracking-widest text-black/50">Phone Number</span>
                          </div>
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editData.phone} 
                              onChange={(e) => setEditData({...editData, phone: e.target.value})}
                              className="border-2 border-black px-2 py-1 text-sm font-bold bg-[#F5F5F5] outline-none focus:bg-white"
                            />
                          ) : (
                            <span className="font-bold text-sm text-black">{profile?.phone || 'Not set'}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Recent Order */}
                    {orders.length > 0 && (
                      <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                        <div className="bg-black p-4 border-b-4 border-black flex items-center justify-between">
                          <h2 className="font-display font-black text-lg uppercase tracking-widest text-[#D4FF00]">Recent Order</h2>
                          <button onClick={() => setActiveTab('orders')} className="text-white/40 hover:text-[#D4FF00] text-xs font-black uppercase tracking-widest">
                            View All →
                          </button>
                        </div>
                        <div className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-display font-black text-base">{orders[0].id.slice(0, 8).toUpperCase()}</p>
                              <p className="text-xs font-bold text-black/30 mt-1">{new Date(orders[0].created_at).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block text-[10px] font-black px-2 py-1 border-2 border-black uppercase tracking-wider ${statusColors[orders[0].status]}`}>
                                {orders[0].status}
                              </span>
                              <p className="text-2xl font-display font-black mt-2">${orders[0].total}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* CART TAB */}
                {activeTab === 'cart' && (
                  <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                    <div className="bg-black p-4 border-b-4 border-black flex items-center justify-between">
                      <h2 className="font-display font-black text-lg uppercase tracking-widest text-[#D4FF00]">My Bag</h2>
                      <span className="text-white/40 text-xs font-bold">{totalItems()} items</span>
                    </div>
                    {cartItems.length === 0 ? (
                      <div className="p-16 flex flex-col items-center justify-center text-center space-y-4">
                        <ShoppingBag size={64} strokeWidth={0.5} className="opacity-20" />
                        <p className="font-display font-black text-xl uppercase tracking-widest opacity-20">Empty Bag</p>
                        <Link
                          to="/shop"
                          className="btn-neo bg-black text-[#D4FF00] px-8 py-3 font-display font-black uppercase tracking-widest text-sm"
                        >
                          Shop Now
                        </Link>
                      </div>
                    ) : (
                      <div>
                        <div className="divide-y-2 divide-black/5">
                          {cartItems.map((item) => (
                            <div key={item.id} className="flex gap-6 p-6">
                              <div className="w-24 h-28 border-4 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] overflow-hidden shrink-0">
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale" />
                              </div>
                              <div className="flex-1 flex flex-col justify-between">
                                <div>
                                  <h3 className="font-display font-black text-base uppercase tracking-tight">{item.name}</h3>
                                  <p className="text-xs font-bold text-black/40 mt-1">{item.category}</p>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                  <div className="flex items-center gap-4 border-2 border-black px-3 py-1">
                                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="font-black text-lg leading-none">−</button>
                                    <span className="font-black text-sm w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="font-black text-lg leading-none">+</button>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <span className="text-xl font-display font-black">${item.price * item.quantity}</span>
                                    <button
                                      onClick={() => removeItem(item.id)}
                                      className="text-[10px] font-black uppercase tracking-widest text-black/30 hover:text-[#FF5722] underline"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="m-6 bg-[#D4FF00] border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-black uppercase tracking-widest">Total</p>
                            <p className="text-4xl font-display font-black">${totalPrice()}</p>
                          </div>
                          <button
                            onClick={() => window.dispatchEvent(new Event('open-cart'))}
                            className="btn-neo bg-black text-white px-8 py-3 font-display font-black uppercase tracking-widest hover:bg-[#FF5722]"
                          >
                            Checkout
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                  <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                    <div className="bg-black p-4 border-b-4 border-black">
                      <h2 className="font-display font-black text-lg uppercase tracking-widest text-[#D4FF00]">Order History</h2>
                    </div>
                    {orders.length === 0 ? (
                      <div className="p-16 flex flex-col items-center justify-center text-center space-y-4">
                        <Package size={64} strokeWidth={0.5} className="opacity-20" />
                        <p className="font-display font-black text-xl uppercase tracking-widest opacity-20">No Orders Yet</p>
                        <Link to="/shop" className="btn-neo bg-black text-[#D4FF00] px-8 py-3 font-display font-black uppercase tracking-widest text-sm">
                          Start Shopping
                        </Link>
                      </div>
                    ) : (
                      <div className="divide-y-2 divide-black/5">
                        {orders.map((order) => (
                          <div key={order.id} className="p-6 flex items-center justify-between group hover:bg-[#F5F5F5] transition-colors">
                            <div className="flex items-center gap-6">
                              <div className="w-12 h-12 bg-[#D4FF00] border-2 border-black flex items-center justify-center">
                                <Package size={20} />
                              </div>
                              <div>
                                <p className="font-display font-black text-base">{order.id.slice(0, 8).toUpperCase()}</p>
                                <p className="text-[10px] font-bold text-black/30 mt-0.5">{new Date(order.created_at).toLocaleString()}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block text-[10px] font-black px-2 py-1 border-2 border-black uppercase tracking-wider ${statusColors[order.status]}`}>
                                {order.status}
                              </span>
                              <p className="text-2xl font-display font-black mt-2">${order.total}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* WISHLIST TAB */}
                {activeTab === 'wishlist' && (
                  <div className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                    <div className="bg-black p-4 border-b-4 border-black">
                      <h2 className="font-display font-black text-lg uppercase tracking-widest text-[#D4FF00]">Wishlist</h2>
                    </div>
                    {wishlist.length === 0 ? (
                      <div className="p-16 flex flex-col items-center justify-center text-center space-y-4">
                        <Heart size={64} strokeWidth={0.5} className="opacity-20" />
                        <p className="font-display font-black text-xl uppercase tracking-widest opacity-20">No Saved Items</p>
                        <p className="text-sm font-bold text-black/40">Save items you love to find them later.</p>
                        <Link to="/shop" className="btn-neo bg-black text-[#D4FF00] px-8 py-3 font-display font-black uppercase tracking-widest text-sm">
                          Browse Collection
                        </Link>
                      </div>
                    ) : (
                      <div className="divide-y-2 divide-black/5">
                        {wishlist.map((item) => {
                          const product = PRODUCTS.find(p => p.id === item.product_id);
                          if (!product) return null;
                          return (
                            <div key={item.id} className="flex gap-6 p-6 group hover:bg-[#F5F5F5] transition-colors">
                              <Link to={`/product/${product.id}`} className="w-24 h-28 border-4 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] overflow-hidden shrink-0">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                              </Link>
                              <div className="flex-1 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between">
                                    <h3 className="font-display font-black text-base uppercase tracking-tight">{product.name}</h3>
                                    <span className="text-xl font-display font-black">${product.price}</span>
                                  </div>
                                  <p className="text-xs font-bold text-black/40 mt-1">{product.category}</p>
                                </div>
                                <div className="flex items-center gap-4 mt-4">
                                  <button
                                    onClick={() => addItem(product)}
                                    className="btn-neo bg-black text-white px-4 py-2 text-[10px] font-display font-black uppercase tracking-widest hover:bg-[#D4FF00] hover:text-black"
                                  >
                                    Add to Bag
                                  </button>
                                  <button
                                    onClick={async () => {
                                      const { error } = await supabase
                                        .from('wishlist')
                                        .delete()
                                        .eq('id', item.id);
                                      if (!error) fetchData();
                                    }}
                                    className="text-[10px] font-black uppercase tracking-widest text-black/30 hover:text-[#FF5722] underline"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* SETTINGS TAB */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    {[
                      {
                        title: 'Account Settings',
                        icon: <User size={16} />,
                        items: ['Change Email', 'Change Password', 'Two-Factor Auth'],
                      },
                      {
                        title: 'Notification Preferences',
                        icon: <Bell size={16} />,
                        items: ['Order Updates', 'New Drops', 'Newsletter'],
                      },
                      {
                        title: 'Legal',
                        icon: <Shield size={16} />,
                        items: ['Privacy Policy', 'Terms of Service', 'Cookie Settings'],
                      },
                    ].map((section) => (
                      <div key={section.title} className="bg-white border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                        <div className="bg-black p-4 border-b-4 border-black flex items-center gap-3">
                          <span className="text-[#D4FF00]">{section.icon}</span>
                          <h2 className="font-display font-black text-sm uppercase tracking-widest text-[#D4FF00]">{section.title}</h2>
                        </div>
                        <div className="divide-y divide-black/5">
                          {section.items.map((item) => (
                            <button
                              key={item}
                              className="w-full flex items-center justify-between px-6 py-4 hover:bg-[#F5F5F5] transition-colors group"
                            >
                              <span className="font-bold text-sm">{item}</span>
                              <ChevronRight size={14} className="opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={async () => { await signOut(); navigate('/'); }}
                      className="w-full btn-neo bg-[#FF5722] text-white py-4 font-display font-black uppercase tracking-widest text-lg flex items-center justify-center gap-3 hover:bg-black"
                    >
                      <LogOut size={20} />
                      Sign Out of LEO
                    </button>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
