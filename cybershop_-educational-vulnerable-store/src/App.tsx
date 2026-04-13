import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingBag, User, MapPin, ExternalLink, AlertTriangle, Menu, X, ChevronRight } from 'lucide-react';

// --- Mock Data ---
const PRODUCTS = [
  { id: 1, name: "Aether Pro Headphones", price: 499, category: "Audio", image: "https://picsum.photos/seed/audio1/600/800" },
  { id: 2, name: "Lumina Smart Watch", price: 349, category: "Wearables", image: "https://picsum.photos/seed/watch1/600/800" },
  { id: 3, name: "Obsidian Drone X", price: 1299, category: "Gadgets", image: "https://picsum.photos/seed/drone1/600/800" },
  { id: 4, name: "Prism VR Headset", price: 599, category: "Gaming", image: "https://picsum.photos/seed/vr1/600/800" },
  { id: 5, name: "Titan Mechanical Keyboard", price: 199, category: "Accessories", image: "https://picsum.photos/seed/kb1/600/800" },
  { id: 6, name: "Nova Wireless Mouse", price: 129, category: "Accessories", image: "https://picsum.photos/seed/mouse1/600/800" },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [urlParams, setUrlParams] = useState<URLSearchParams>(new URLSearchParams());
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUrlParams(params);
    const q = params.get('q');
    if (q) setSearchQuery(q);
  }, []);

  // --- Vulnerability: Client-Side SQL Simulation ---
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const input = (e.target as any).search.value;
    
    // Simulate SQL Injection detection
    const sqlKeywords = ["SELECT", "UNION", "DROP", "DELETE", "OR '1'='1'", "--", "/*"];
    const hasSql = sqlKeywords.some(keyword => input.toUpperCase().includes(keyword)) || input.includes("'");
    
    if (hasSql) {
      setSqlError(`SQL Error: You have an error in your SQL syntax; check the manual that corresponds to your MariaDB server version for the right syntax to use near '${input}' at line 1. \n\nDEBUG_INFO: Query executed: SELECT * FROM products WHERE name LIKE '%${input}%'`);
    } else {
      setSqlError(null);
      window.location.search = `?q=${encodeURIComponent(input)}`;
    }
  };

  const filteredProducts = PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- Vulnerability: Iframe Injection ---
  const frameUrl = urlParams.get('frameUrl') || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.018299387519!2d-122.4194155!3d37.7749295!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085809c6c8f4459%3A0xb10ed6d9b5050fa5!2sTwitter%20HQ!5e0!3m2!1sen!2sus!4v1634151234567!5m2!1sen!2sus";

  // --- Vulnerability: DOM-based URL Manipulation ---
  const userName = urlParams.get('user') || "Guest";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-8">
              <a href="/" className="text-2xl font-light tracking-tighter flex items-center gap-2">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <div className="w-4 h-4 bg-black rounded-full" />
                </div>
                CYBERSHOP
              </a>
              <div className="hidden md:flex gap-6 text-sm font-medium text-white/60">
                <a href="#" className="hover:text-white transition-colors">NEW ARRIVALS</a>
                <a href="#" className="hover:text-white transition-colors">COLLECTIONS</a>
                <a href="#" className="hover:text-white transition-colors">ABOUT</a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <form onSubmit={handleSearch} className="relative hidden sm:block">
                <input 
                  name="search"
                  type="text" 
                  placeholder="Search products..." 
                  className="bg-white/5 border border-white/10 rounded-full py-2 px-10 text-sm focus:outline-none focus:border-white/30 transition-all w-48 lg:w-64"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              </form>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors relative">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full" />
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                <User className="w-5 h-5 text-white/60" />
                <span className="text-sm font-medium hidden lg:block">Welcome, {userName}</span>
              </div>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-black border-b border-white/10 px-4 py-6 flex flex-col gap-4"
          >
            <a href="#" className="text-lg font-medium">NEW ARRIVALS</a>
            <a href="#" className="text-lg font-medium">COLLECTIONS</a>
            <a href="#" className="text-lg font-medium">ABOUT</a>
            <form onSubmit={handleSearch} className="relative mt-4">
              <input 
                name="search"
                type="text" 
                placeholder="Search products..." 
                className="w-full bg-white/5 border border-white/10 rounded-full py-3 px-12 text-lg focus:outline-none"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-[70vh] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://picsum.photos/seed/luxurytech/1920/1080" 
              alt="Hero" 
              className="w-full h-full object-cover opacity-60"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-3 py-1 bg-white text-black text-[10px] font-bold tracking-widest uppercase mb-6">
                Limited Edition
              </span>
              <h1 className="text-6xl md:text-8xl font-light tracking-tighter mb-8 leading-[0.9]">
                FUTURE <br /> <span className="font-medium italic">ESSENTIALS</span>
              </h1>
              <p className="text-white/60 max-w-md text-lg mb-10 font-light leading-relaxed">
                Experience the pinnacle of technology and design. Our latest collection defines the modern aesthetic.
              </p>
              <button className="px-10 py-4 bg-white text-black font-semibold rounded-full hover:bg-white/90 transition-all flex items-center gap-2 group">
                SHOP NOW
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>
        </section>

        {/* Search Results & Vulnerability Display */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <h2 className="text-3xl font-light tracking-tight mb-2">
                {searchQuery ? "Search Results" : "Featured Collection"}
              </h2>
              
              {/* --- Vulnerability: Reflected XSS --- */}
              {searchQuery && (
                <div className="text-white/60 text-sm flex items-center gap-2">
                  Showing results for: 
                  <span 
                    className="text-white font-mono bg-white/10 px-2 py-0.5 rounded"
                    dangerouslySetInnerHTML={{ __html: searchQuery }} 
                  />
                </div>
              )}
            </div>
            <div className="flex gap-4 text-xs font-semibold tracking-widest text-white/40">
              <button className="text-white border-b border-white pb-1">ALL</button>
              <button className="hover:text-white transition-colors pb-1">AUDIO</button>
              <button className="hover:text-white transition-colors pb-1">WEARABLES</button>
              <button className="hover:text-white transition-colors pb-1">ACCESSORIES</button>
            </div>
          </div>

          {/* SQL Error Simulation */}
          {sqlError && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="sql-error mb-12 whitespace-pre-wrap"
            >
              <div className="flex items-center gap-2 mb-2 font-bold text-red-500">
                <AlertTriangle className="w-4 h-4" />
                DATABASE ERROR
              </div>
              {sqlError}
            </motion.div>
          )}

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {filteredProducts.map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[3/4] overflow-hidden bg-white/5 rounded-2xl mb-6 relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="px-6 py-3 bg-white text-black text-xs font-bold rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform">
                      QUICK ADD
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">{product.category}</p>
                    <h3 className="text-lg font-medium group-hover:text-white/80 transition-colors">{product.name}</h3>
                  </div>
                  <p className="text-lg font-light">${product.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
          
          {filteredProducts.length === 0 && (
            <div className="py-20 text-center border border-dashed border-white/10 rounded-3xl">
              <p className="text-white/40 italic">No products found matching your criteria.</p>
            </div>
          )}
        </section>

        {/* Store Locator / External News (Iframe Injection Point) */}
        <section className="bg-white/5 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-4xl font-light tracking-tighter mb-6">FIND A <span className="italic">BOUTIQUE</span></h2>
                <p className="text-white/60 mb-8 leading-relaxed">
                  Visit our flagship stores worldwide for a personalized experience. Our experts are ready to guide you through our latest innovations.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                    <MapPin className="w-5 h-5 mt-1 text-white/60" />
                    <div>
                      <h4 className="font-medium">San Francisco Flagship</h4>
                      <p className="text-sm text-white/40">123 Tech Plaza, CA 94103</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                    <ExternalLink className="w-5 h-5 mt-1 text-white/60" />
                    <div>
                      <h4 className="font-medium">External Partner News</h4>
                      <p className="text-sm text-white/40">Loading latest updates from our global network...</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* --- Vulnerability: Iframe Injection --- */}
              <div className="aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black relative group">
                <iframe 
                  src={frameUrl} 
                  className="w-full h-full border-0"
                  title="Store Locator"
                  allowFullScreen
                />
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] text-white/60 border border-white/10">
                    Source: {new URL(frameUrl).hostname}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20">
            <div className="col-span-2">
              <a href="/" className="text-2xl font-light tracking-tighter flex items-center gap-2 mb-6">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-black rounded-full" />
                </div>
                CYBERSHOP
              </a>
              <p className="text-white/40 text-sm max-w-xs leading-relaxed">
                Redefining the intersection of luxury and technology since 2024.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase mb-6">Support</h4>
              <ul className="space-y-4 text-sm text-white/40">
                <li><a href="#" className="hover:text-white transition-colors">Shipping</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Returns</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase mb-6">Legal</h4>
              <ul className="space-y-4 text-sm text-white/40">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-medium tracking-widest text-white/20 uppercase">
            <p>© 2026 CYBERSHOP GLOBAL. ALL RIGHTS RESERVED.</p>
            <div className="flex gap-8">
              <a href="#">INSTAGRAM</a>
              <a href="#">TWITTER</a>
              <a href="#">LINKEDIN</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
