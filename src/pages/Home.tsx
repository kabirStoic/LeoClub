import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-hidden bg-[#F5F5F5] font-sans text-black w-full">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-white border-b-8 border-black">
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1518310383802-640c2de311b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
            alt="Active people" 
            className="w-full h-full object-cover grayscale" 
          />
        </div>
        
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <h1 className="text-[12vw] leading-none font-display font-black uppercase tracking-tighter mb-6 relative group cursor-crosshair">
            <span className="block hover:text-[#D4FF00] transition-colors duration-300">LEO Fashion</span>
            <span className="block grid-breaker">Wear Brand</span>
          </h1>
          
          <p className="text-xl md:text-3xl font-bold max-w-3xl mb-12 bg-black text-white p-4 border-4 border-black shadow-neo inline-block transform -rotate-2">
            Technical apparel for recreation. Uncomplicate your active life.
          </p>
          
          <div className="flex flex-wrap gap-6 justify-center">
            <Link to="/shop?category=Women" className="btn-neo bg-[#D4FF00] text-black px-12 py-5 text-2xl flex items-center justify-center">
              Shop Women
            </Link>
            <Link to="/shop?category=Men" className="btn-neo bg-[#FFB5A7] text-black px-12 py-5 text-2xl flex items-center justify-center">
              Shop Men
            </Link>
          </div>
        </div>

        <div className="absolute top-20 left-6 w-20 h-20 bg-[#FF5722] rounded-full border-4 border-black shadow-neo mix-blend-multiply animate-pulse z-0"></div>
        <div className="absolute bottom-12 right-12 w-32 h-32 bg-[#D4FF00] border-4 border-black shadow-neo transform rotate-12 mix-blend-multiply z-0"></div>
      </section>

      {/* Marquee Product Slider */}
      <section className="py-10 bg-[#FFB5A7] border-b-8 border-black overflow-hidden relative">
        <div className="absolute top-0 w-full h-4 bg-black"></div>
        
        <div className="mb-12 px-6">
          <h2 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tighter bg-white inline-block px-4 py-2 border-4 border-black shadow-neo transform -rotate-1">
            New Peachy-Soft Styles
          </h2>
        </div>

        <div className="relative flex overflow-x-hidden group">
          <motion.div 
            animate={{ x: [0, -1200] }}
            transition={{ repeat: Infinity, ease: "linear", duration: 20 }}
            className="flex whitespace-nowrap gap-8 px-4"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const images = [
                "/images/drop_1.png",
                "/images/drop_2.png",
                "/images/drop_3.png"
              ];
              const titles = ["Neo Jacket", "Avant-Garde Sneaker", "Designer Bag"];
              const prices = ["$288", "$118", "$358"];
              const colors = ["bg-[#D4FF00]", "bg-[#FF5722]", "bg-white"];
              
              return (
                <div key={i} className="w-80 md:w-96 flex-shrink-0 card-neo flex flex-col">
                  <div className="h-96 w-full border-b-4 border-black bg-[#F5F5F5] relative overflow-hidden p-6 flex justify-center">
                    {i % 2 === 0 && <span className={`absolute top-4 left-4 ${colors[i%3]} text-black font-bold px-3 py-1 border-2 border-black z-10`}>NEW</span>}
                    <img src={images[i % 3]} alt="Product" className="w-full h-full object-contain hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="p-6 flex flex-col justify-between flex-grow bg-white">
                    <div>
                      <h3 className="text-2xl font-black uppercase mb-2 font-display tracking-tight">{titles[i % 3]}</h3>
                      <p className="font-bold text-gray-600 mb-4 font-sans text-sm">Atelier Collection</p>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                      <span className="text-3xl font-black">{prices[i % 3]}</span>
                      <Link to="/shop" className="w-12 h-12 bg-black text-white flex items-center justify-center hover:bg-[#D4FF00] hover:text-black transition-colors border-2 border-black">
                        <span className="text-2xl font-bold">+</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
        <div className="absolute bottom-0 w-full h-4 bg-black"></div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 bg-[#FF5722] border-b-8 border-black relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGw0MCA0ME00MCAwbC00MCA0MCIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+')]"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-12 transform rotate-1 hover:rotate-0 transition-transform duration-300">
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-6xl md:text-8xl font-display font-black uppercase tracking-tighter leading-none mb-6">
                Get Moving <br/><span className="text-[#FF5722] grid-breaker">With LEO</span>
              </h2>
              <p className="text-2xl font-bold mb-8 max-w-xl border-l-8 border-[#D4FF00] pl-6 font-sans">
                Join our community of recreationalists. Sign up for texts to get 20% off your first order.
              </p>
              <form className="flex flex-col sm:flex-row gap-4 max-w-lg" onSubmit={(e) => { e.preventDefault(); navigate('/signup'); }}>
                <input type="tel" placeholder="Phone Number" className="flex-1 border-4 border-black px-6 py-4 text-xl font-bold focus:outline-none focus:ring-4 focus:ring-[#D4FF00] shadow-neo-sm font-sans" />
                <button type="submit" className="btn-neo bg-black text-white px-8 py-4 text-xl hover:bg-[#D4FF00] hover:text-black">
                  Sign Up
                </button>
              </form>
            </div>
            <div className="flex-1 relative w-full aspect-square md:aspect-auto md:h-[500px]">
               <div className="absolute inset-0 bg-[#D4FF00] border-4 border-black transform translate-x-4 translate-y-4"></div>
               <img src="/images/philosophy_img.png" alt="Active community" className="absolute inset-0 w-full h-full object-cover border-4 border-black grayscale hover:grayscale-0 transition-all duration-500" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
