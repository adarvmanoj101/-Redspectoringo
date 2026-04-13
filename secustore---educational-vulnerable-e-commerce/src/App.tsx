/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingBag, MapPin, User, Menu, X, ShieldAlert, Info, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Mock Product Data
const PRODUCTS = [
  { id: 1, name: "Aura Pro Headphones", price: 299.99, category: "Audio", image: "https://picsum.photos/seed/headphones/400/400" },
  { id: 2, name: "Titan Smartwatch v4", price: 349.99, category: "Wearables", image: "https://picsum.photos/seed/watch/400/400" },
  { id: 3, name: "Lumina Laptop Stand", price: 89.99, category: "Accessories", image: "https://picsum.photos/seed/stand/400/400" },
  { id: 4, name: "Nebula Wireless Mouse", price: 129.99, category: "Peripherals", image: "https://picsum.photos/seed/mouse/400/400" },
  { id: 5, name: "Onyx Mechanical Keyboard", price: 199.99, category: "Peripherals", image: "https://picsum.photos/seed/keyboard/400/400" },
  { id: 6, name: "Prism 4K Monitor", price: 599.99, category: "Displays", image: "https://picsum.photos/seed/monitor/400/400" },
  { id: 7, name: "Zenith Tablet Pro", price: 799.99, category: "Tablets", image: "https://picsum.photos/seed/tablet/400/400" },
  { id: 8, name: "Echo Soundbar", price: 249.99, category: "Audio", image: "https://picsum.photos/seed/soundbar/400/400" },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredProducts, setFilteredProducts] = useState(PRODUCTS);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Refs for vulnerable DOM elements
  const searchResultRef = useRef<HTMLSpanElement>(null);
  const welcomeRef = useRef<HTMLSpanElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // VULNERABILITY: DOM-based URL Manipulation & Reflected XSS
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const user = params.get('user');
    const frameUrl = params.get('frameUrl');

    // 1. Reflected Parameter Vulnerability (XSS)
    if (q && searchResultRef.current) {
      // INTENTIONAL VULNERABILITY: Using innerHTML directly from URL param
      searchResultRef.current.innerHTML = q;
      setSearchQuery(q);
      handleSearch(q);
    }

    // 2. DOM-based URL Manipulation (Welcome Message)
    if (user && welcomeRef.current) {
      // INTENTIONAL VULNERABILITY: Using innerHTML directly from URL param
      welcomeRef.current.innerHTML = `Welcome back, ${user}!`;
    }

    // 3. Iframe Injection Point
    if (frameUrl && iframeRef.current) {
      // INTENTIONAL VULNERABILITY: Loading arbitrary URL into iframe from param
      iframeRef.current.src = frameUrl;
    }
  }, []);

  const handleSearch = (query: string) => {
    // 4. Client-Side "SQL" Simulation
    // We simulate a backend SQL error if certain characters are used
    const sqlKeywords = ["SELECT", "UNION", "DROP", "INSERT", "DELETE", "OR 1=1", "--", "'"];
    const upperQuery = query.toUpperCase();
    
    const hasSqlInjection = sqlKeywords.some(keyword => upperQuery.includes(keyword));

    if (hasSqlInjection) {
      setSqlError(`SQL Syntax Error: Unexpected token '${query.includes("'") ? "'" : "KEYWORD"}' near line 1. Query: SELECT * FROM products WHERE name LIKE '%${query}%'`);
      console.error("CRITICAL: Potential SQL Injection detected in client-side simulation.");
      setFilteredProducts([]);
    } else {
      setSqlError(null);
      const filtered = PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.category.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = (e.target as HTMLFormElement).elements.namedItem('search') as HTMLInputElement;
    // Update URL without refreshing to demonstrate the reflected vulnerability
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('q', input.value);
    window.history.pushState({}, '', newUrl);
    
    // Trigger the vulnerability manually for the demo
    if (searchResultRef.current) {
      searchResultRef.current.innerHTML = input.value;
    }
    handleSearch(input.value);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass-morphism border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-brand-dark rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
              <span className="text-xl font-bold tracking-tight text-brand-dark hidden sm:block">SecuStore</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#" className="text-slate-600 hover:text-brand-gold transition-colors font-medium">Shop</a>
              <a href="#" className="text-slate-600 hover:text-brand-gold transition-colors font-medium">Collection</a>
              <a href="#" className="text-slate-600 hover:text-brand-gold transition-colors font-medium">About</a>
              <div className="h-6 w-px bg-slate-200"></div>
              <div className="flex items-center gap-4">
                <span ref={welcomeRef} className="text-sm text-slate-500 font-medium">Welcome, Guest</span>
                <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                  <User size={20} />
                </button>
                <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative">
                  <ShoppingBag size={20} />
                  <span className="absolute top-0 right-0 w-4 h-4 bg-brand-gold text-white text-[10px] flex items-center justify-center rounded-full">0</span>
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-4">
               <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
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
            className="md:hidden fixed inset-0 z-40 bg-white pt-20 px-4"
          >
            <div className="flex flex-col gap-6 text-center">
              <a href="#" className="text-2xl font-bold text-brand-dark">Shop</a>
              <a href="#" className="text-2xl font-bold text-brand-dark">Collection</a>
              <a href="#" className="text-2xl font-bold text-brand-dark">About</a>
              <div className="h-px bg-slate-100 w-full"></div>
              <div className="flex justify-center gap-8">
                 <User size={32} className="text-slate-600" />
                 <ShoppingBag size={32} className="text-slate-600" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center overflow-hidden bg-brand-dark">
        <div className="absolute inset-0 opacity-40">
          <img 
            src="https://picsum.photos/seed/tech/1920/1080" 
            alt="Hero Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-xl"
          >
            <span className="inline-block px-3 py-1 bg-brand-gold text-white text-xs font-bold tracking-widest uppercase rounded mb-4">Limited Season Sale</span>
            <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
              Elevate Your <span className="text-brand-gold">Digital</span> Lifestyle.
            </h1>
            <p className="text-slate-300 text-lg mb-8">
              Discover the next generation of premium tech accessories designed for the modern professional.
            </p>
            <div className="flex gap-4">
              <button className="px-8 py-4 bg-brand-gold hover:bg-brand-gold/90 text-white font-bold rounded-lg transition-all shadow-lg shadow-brand-gold/20">
                Shop Now
              </button>
              <button className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg backdrop-blur-sm transition-all border border-white/20">
                View Collection
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Search Bar */}
        <div className="mb-12">
          <form onSubmit={onSearchSubmit} className="relative max-w-2xl mx-auto">
            <input 
              type="text" 
              name="search"
              placeholder="Search premium products..." 
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-gold focus:border-transparent outline-none transition-all text-lg"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-brand-dark text-white rounded-xl font-medium hover:bg-brand-dark/90 transition-colors">
              Search
            </button>
          </form>
          
          {/* Vulnerable Search Result Display */}
          <div className="mt-4 text-center">
            <p className="text-slate-500 italic">
              Showing results for: <span ref={searchResultRef} className="font-bold text-brand-dark">all products</span>
            </p>
          </div>
        </div>

        {/* SQL Error Simulation */}
        <AnimatePresence>
          {sqlError && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
            >
              <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="text-red-800 font-bold text-sm uppercase tracking-wider">Database Error</h3>
                <p className="text-red-600 font-mono text-xs mt-1">{sqlError}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product, idx) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-2xl transition-all duration-500"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4">
                  <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-600 hover:text-brand-gold shadow-sm transition-colors">
                    <ShoppingBag size={18} />
                  </button>
                </div>
              </div>
              <div className="p-6">
                <span className="text-xs font-bold text-brand-gold uppercase tracking-widest">{product.category}</span>
                <h3 className="text-lg font-bold text-brand-dark mt-1 group-hover:text-brand-gold transition-colors">{product.name}</h3>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-xl font-extrabold text-brand-dark">${product.price}</span>
                  <button className="text-sm font-bold text-brand-dark hover:underline underline-offset-4 decoration-brand-gold">
                    Details
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredProducts.length === 0 && !sqlError && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">No products found matching your search.</p>
          </div>
        )}
      </main>

      {/* Store Locator / External News Section (Vulnerable Iframe) */}
      <section className="bg-slate-100 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="md:w-1/3">
              <div className="flex items-center gap-2 text-brand-gold mb-4">
                <MapPin size={24} />
                <span className="font-bold uppercase tracking-widest text-sm">Find Us</span>
              </div>
              <h2 className="text-3xl font-bold text-brand-dark mb-6">Visit Our Flagship Stores</h2>
              <p className="text-slate-600 mb-8">
                Experience SecuStore in person. Our interactive showrooms allow you to test all our premium gadgets before you buy.
              </p>
              <div className="space-y-4">
                <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
                  <h4 className="font-bold text-brand-dark">New York City</h4>
                  <p className="text-sm text-slate-500">5th Avenue, Manhattan</p>
                </div>
                <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
                  <h4 className="font-bold text-brand-dark">London</h4>
                  <p className="text-sm text-slate-500">Regent Street, West End</p>
                </div>
              </div>
            </div>
            
            {/* Vulnerable Iframe Container */}
            <div className="md:w-2/3 w-full h-[400px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 relative group">
              <div className="absolute top-0 left-0 right-0 h-10 bg-slate-50 border-b border-slate-200 flex items-center px-4 gap-2 z-10">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="flex-grow mx-4 h-6 bg-white border border-slate-200 rounded text-[10px] flex items-center px-2 text-slate-400 overflow-hidden italic">
                  Loading external resource...
                </div>
              </div>
              <iframe 
                ref={iframeRef}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.2157071441!2d-73.9778!3d40.7589!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDQ1JzMyLjAiTiA3M8KwNTgnNDAuMSJX!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
                className="w-full h-full pt-10 border-none"
                title="Store Locator"
              ></iframe>
              
              {/* Educational Overlay */}
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-brand-dark text-white p-3 rounded-lg text-xs flex items-center gap-2 shadow-xl">
                  <Info size={14} className="text-brand-gold" />
                  <span>Try param: <code className="bg-white/10 px-1 rounded">?frameUrl=https://example.com</code></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-brand-gold rounded flex items-center justify-center text-brand-dark font-bold">S</div>
                <span className="text-xl font-bold tracking-tight">SecuStore</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                The world's leading destination for premium tech accessories and luxury lifestyle gadgets.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-brand-gold">Shop</h4>
              <ul className="space-y-4 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">All Products</a></li>
                <li><a href="#" className="hover:text-white transition-colors">New Arrivals</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Best Sellers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Gift Cards</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-brand-gold">Support</h4>
              <ul className="space-y-4 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Shipping Info</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Returns & Exchanges</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-brand-gold">Newsletter</h4>
              <p className="text-slate-400 text-sm mb-4">Subscribe to receive updates and exclusive offers.</p>
              <div className="flex gap-2">
                <input type="email" placeholder="Email address" className="bg-white/5 border border-white/10 rounded px-4 py-2 text-sm w-full focus:outline-none focus:border-brand-gold" />
                <button className="bg-brand-gold text-brand-dark font-bold px-4 py-2 rounded text-sm hover:bg-brand-gold/90 transition-colors">Join</button>
              </div>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-xs">
              &copy; 2026 SecuStore Inc. For educational purposes only.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-slate-500 hover:text-white text-xs transition-colors">Privacy Policy</a>
              <a href="#" className="text-slate-500 hover:text-white text-xs transition-colors">Terms of Service</a>
              <a href="#" className="text-slate-500 hover:text-white text-xs transition-colors flex items-center gap-1">
                Security Lab <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Educational Floating Badge */}
      <div className="fixed bottom-6 left-6 z-50">
        <div className="bg-brand-dark/90 backdrop-blur-md border border-brand-gold/30 p-4 rounded-2xl shadow-2xl max-w-xs">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="text-brand-gold" size={18} />
            <span className="text-white font-bold text-sm">Vulnerability Lab</span>
          </div>
          <p className="text-slate-300 text-[10px] leading-relaxed">
            This site is intentionally vulnerable for educational purposes. 
            Try injecting scripts in the <code className="text-brand-gold">?q=</code> or <code className="text-brand-gold">?user=</code> parameters, 
            or arbitrary URLs in <code className="text-brand-gold">?frameUrl=</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
