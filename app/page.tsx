'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import { useCart, IProduct } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { Award, Clock, Gem, HeartHandshake, HelpCircle, RefreshCcw, Send, Shield, Sparkles, Star, Truck } from 'lucide-react';

const serviceHighlights = [
  { title: 'Certified Metals', text: 'Every gold, silver, and platinum piece is checked for purity before it reaches you.', icon: Shield },
  { title: 'Secure Delivery', text: 'Packed with care and handled with tracked delivery for a confident shopping experience.', icon: Truck },
  { title: 'Easy Support', text: 'Need sizing, custom details, or aftercare help? Our team keeps the buying process personal.', icon: HeartHandshake },
  { title: 'Fresh Designs', text: 'New handcrafted pieces are added often so the collection always feels alive.', icon: Sparkles },
];

const featuredCategories = [
  { title: 'Bridal Sets', text: 'Statement pieces for weddings, engagements, and family celebrations.', tone: 'from-amber-600/30 via-gold/10 to-white/5' },
  { title: 'Daily Wear', text: 'Lightweight rings, chains, and bracelets made for everyday elegance.', tone: 'from-slate-400/20 via-white/10 to-gold/5' },
  { title: 'Gift Picks', text: 'Memorable pieces for birthdays, anniversaries, and special surprises.', tone: 'from-rose-500/20 via-gold/10 to-white/5' },
];

const buyingSteps = [
  { title: 'Choose Your Piece', text: 'Browse by metal, weight, stock, and price details before adding to cart.' },
  { title: 'Place The Order', text: 'Checkout saves your order for the admin team to review and prepare.' },
  { title: 'Confirm Details', text: 'Our team verifies availability, finishing, and delivery details with care.' },
  { title: 'Receive With Confidence', text: 'Your jewelry is packed securely and handled with premium attention.' },
];

const careTips = [
  'Store each piece separately to protect polish and stones.',
  'Keep jewelry away from perfume, sprays, and harsh chemicals.',
  'Clean gently with a soft dry cloth after wearing.',
  'Ask for professional polishing when the shine needs refreshing.',
];

const reviews = [
  {
    name: 'Ayesha Khan',
    city: 'Karachi',
    text: 'The necklace looked even better in person. The finishing was clean, the packaging felt premium, and the team helped me choose the right weight.',
  },
  {
    name: 'Hamza Malik',
    city: 'Lahore',
    text: 'I ordered a ring as a gift and the whole process was smooth. The product photos and price details made the decision easy.',
  },
  {
    name: 'Noor Fatima',
    city: 'Islamabad',
    text: 'Beautiful collection and very responsive support. I liked that making charges were clearly shown before checkout.',
  },
];

const faqs = [
  {
    question: 'Are prices shown with making charges?',
    answer: 'Product cards show the base price and making charges separately, so you can review the cost before adding items to cart.',
  },
  {
    question: 'Can I request a custom jewelry piece?',
    answer: 'Yes. Send your preferred design, metal, and weight range through the contact form and the team can guide you further.',
  },
  {
    question: 'How do I know if an item is available?',
    answer: 'Each product card shows current stock. Out-of-stock items are disabled at checkout until inventory is updated.',
  },
  {
    question: 'Do you support gold, silver, and platinum?',
    answer: 'Yes. You can browse by metal type using the filters in the collection section.',
  },
];

export default function HomePage() {
  const [cartOpen, setCartOpen] = useState(false);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const { addToCart } = useCart();
  const { showToast } = useToast();

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', city: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.products) setProducts(data.products);
      } catch (e) {
        console.error('Failed to load products', e);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const filteredProducts = activeFilter === 'all'
    ? products
    : products.filter((p) => p.type === activeFilter);

  const getGradient = (type: string) => {
    switch (type) {
      case 'gold': return 'from-amber-900/80 via-yellow-700/60 to-amber-500/40';
      case 'silver': return 'from-slate-700/80 via-gray-500/60 to-slate-300/40';
      case 'platinum': return 'from-cyan-900/80 via-blue-700/60 to-sky-400/40';
      default: return 'from-gray-800 via-gray-700 to-gray-600';
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'gold': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'silver': return 'bg-slate-400/20 text-slate-200 border-slate-400/30';
      case 'platinum': return 'bg-cyan-400/20 text-cyan-200 border-cyan-400/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const hasProductImage = (image?: string) => Boolean(image && image !== 'default.jpg');

  const handleAddToCart = (product: IProduct) => {
    addToCart(product);
    showToast(`${product.category} added to cart`, 'success');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      if (res.ok) {
        setContactStatus('success');
        setContactForm({ name: '', city: '', email: '', message: '' });
        showToast('Message sent successfully. We will contact you soon.', 'success');
        setTimeout(() => setContactStatus(''), 4000);
      } else {
        setContactStatus('error');
        showToast('Failed to send message. Please try again.', 'error');
      }
    } catch {
      setContactStatus('error');
      showToast('Failed to send message. Please try again.', 'error');
    }
  };

  return (
    <main className="flex flex-col min-h-screen">
      <Navbar onCartClick={() => setCartOpen(true)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-[85vh] py-10 flex items-center justify-center overflow-hidden">
        {/* Background gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#050507] via-[#0a0a12] to-[#0d0b15]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-gold/5 blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-amber-600/5 blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-gold/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-gold/8" />

        <div className="relative z-10 text-center px-6 max-w-4xl">
          <div className="flex justify-center mb-6">
            <div className="p-4 rounded-full border border-gold/20 bg-gold/5">
              <Gem className="h-10 w-10 text-gold animate-pulse" />
            </div>
          </div>
          <p className="text-gold/80 text-xs md:text-sm tracking-[0.4em] uppercase mb-4 animate-fade-in font-mono">
            Est. 2018 • Handcrafted Excellence
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-wider uppercase text-gold-gradient leading-tight animate-fade-in">
            A B D U L L A H          </h1>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif font-light tracking-[0.3em] uppercase text-white/90 mt-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            J E W E L E R S
          </h2>
          <p className="text-gray-400 text-base md:text-lg mt-6 max-w-2xl mx-auto tracking-wide leading-relaxed animate-fade-in" style={{ animationDelay: '0.4s' }}>
            Discover exquisite handcrafted fine jewelry in Gold, Silver &amp; Platinum.
            Every piece tells a story of timeless elegance.
          </p>
          <div className="flex justify-center space-x-4 mt-10 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <a
              href="#gallery"
              className="flex items-center space-x-2 px-8 py-3.5 gold-gradient text-black font-bold text-sm tracking-widest uppercase rounded hover:opacity-90 transition-opacity shadow-lg shadow-gold/20"
            >
              <Sparkles className="h-4 w-4" />
              <span>Explore Collection</span>
            </a>
            <a
              href="/login"
              className="flex items-center space-x-2 px-8 py-3.5 border border-gold/30 text-gold text-sm tracking-widest uppercase rounded hover:bg-gold/5 transition-colors"
            >
              <Shield className="h-4 w-4" />
              <span>Sign In</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===== SERVICE HIGHLIGHTS ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20 border-y border-gold/10 bg-black/20">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {serviceHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-gold rounded-xl p-5 hover-lift">
                <div className="h-10 w-10 rounded-full border border-gold/20 bg-gold/10 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-gold" />
                </div>
                <h3 className="text-sm font-serif font-bold text-white tracking-wide">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed mt-2">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== FEATURED CATEGORIES ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div>
              <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Shop By Moment</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
                Curated For Every Occasion
              </h2>
            </div>
            <a href="#gallery" className="text-xs text-gold uppercase tracking-widest border-b border-gold/30 hover:border-gold pb-1 transition-colors w-fit">
              View Catalog
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredCategories.map((category) => (
              <a
                key={category.title}
                href="#gallery"
                className={`group relative min-h-56 overflow-hidden rounded-2xl border border-gold/10 bg-gradient-to-br ${category.tone} p-6 hover-lift`}
              >
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div className="h-11 w-11 rounded-full border border-gold/20 bg-black/30 flex items-center justify-center">
                    <Gem className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif font-bold text-white tracking-wide">{category.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed mt-3">{category.text}</p>
                    <p className="text-xs text-gold uppercase tracking-widest mt-5 opacity-80 group-hover:opacity-100">Explore</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRODUCT CATALOG ===== */}
      <section id="gallery" className="py-10 px-6 md:px-12 lg:px-20">
        <div className="text-center mb-14">
          <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Our Collection</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
            Exquisite Jewelry
          </h2>
          <p className="text-gray-500 mt-3 text-sm max-w-xl mx-auto">
            Browse our curated selection of handcrafted luxury pieces
          </p>
        </div>

        {/* Filters */}
        <div className="flex justify-center space-x-3 mb-12">
          {['all', 'gold', 'silver', 'platinum'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2 text-xs tracking-widest uppercase rounded-full border transition-all duration-300 ${
                activeFilter === filter
                  ? 'border-gold bg-gold/10 text-gold font-bold'
                  : 'border-white/10 text-gray-400 hover:border-gold/30 hover:text-gold/80'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block h-8 w-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            <p className="text-gray-500 mt-4 text-sm tracking-wider">Loading collection...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {filteredProducts.map((product, idx) => {
              const hasImage = hasProductImage(product.image);
              return (
                <div
                  key={product.Iid}
                  className="glass-gold rounded-xl overflow-hidden hover-lift animate-fade-in group"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className={`relative h-56 bg-gradient-to-br ${getGradient(product.type)} flex items-center justify-center overflow-hidden`}>
                    {hasImage ? (
                      <>
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                          style={{ backgroundImage: `url("${product.image}")` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-black/20" />
                        <div className="relative text-center px-4 z-10">
                          <Gem className="h-10 w-10 mx-auto text-white/60 mb-2 group-hover:scale-110 transition-transform duration-500" />
                          <p className="text-white/90 font-serif text-lg font-bold tracking-wide">
                            {product.category}
                          </p>
                        </div>
                      </>
                    )}
                    {hasImage && (
                      <p className="absolute left-4 bottom-4 z-10 text-white font-serif text-lg font-bold tracking-wide drop-shadow">
                        {product.category}
                      </p>
                    )}
                    <div className="absolute top-3 right-3 flex items-center space-x-1 bg-black/50 px-2 py-1 rounded-full">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      <span className="text-[10px] text-white/80 font-bold">4.4</span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full border font-bold uppercase tracking-widest ${getTypeBadgeColor(product.type)}`}>
                        {product.type}
                      </span>
                      <span className="text-xs text-gray-500">{product.weight}g</span>
                    </div>

                    <h3 className="text-base font-serif font-bold text-white tracking-wide truncate">
                      {product.category}
                    </h3>

                    <div className="flex items-baseline space-x-2">
                      <span className="text-xl font-bold text-gold font-mono">
                        RS{product.price.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-500">+ MC RS{product.makingCharges.toLocaleString()}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[10px] text-gray-500 tracking-wider">
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock < 1}
                        className="flex items-center space-x-1.5 px-4 py-2 gold-gradient text-black text-xs font-bold uppercase tracking-wider rounded hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-sm">No products found in this category.</p>
          </div>
        )}
      </section>

      {/* ===== BUYING PROCESS ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20 border-y border-gold/10 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Process</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
              From Selection To Delivery
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {buyingSteps.map((step, index) => (
              <div key={step.title} className="glass-gold rounded-xl p-6">
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-sm font-bold text-gold font-mono">
                  {index + 1}
                </div>
                <h3 className="text-sm font-serif font-bold text-white tracking-wide">{step.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed mt-2">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ABOUT US ===== */}
      <section id="about" className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto glass-gold rounded-2xl p-10 md:p-16 text-center">
          <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">About Us</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide mb-6">
            Crafting Elegance Since 2018
          </h2>
          <p className="text-gray-400 leading-relaxed max-w-2xl mx-auto">
            ABDULLAH Jewelers is dedicated to creating exquisite handcrafted jewelry that celebrates life&apos;s most precious moments. Our master artisans use only the finest Gold, Silver, and Platinum to bring your vision to life. From Indian bridal collections to contemporary everyday pieces, each creation is a testament to our commitment to unparalleled quality and timeless design.
          </p>
          <div className="grid grid-cols-3 gap-6 mt-10 max-w-lg mx-auto">
            {[
              { num: '500+', label: 'Designs' },
              { num: '2000+', label: 'Happy Clients' },
              { num: '6+', label: 'Years' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-serif font-bold text-gold">{stat.num}</p>
                <p className="text-xs text-gray-500 mt-1 tracking-wider uppercase">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== JEWELRY CARE ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="glass-gold rounded-2xl p-8 md:p-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Care Guide</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
              Keep Your Jewelry Beautiful
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed mt-5">
              Fine jewelry keeps its glow longer when it is stored, cleaned, and handled gently. A little care after each wear makes every piece feel new for years.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {careTips.map((tip, index) => (
              <div key={tip} className="rounded-xl border border-white/10 bg-black/30 p-5">
                <div className="h-9 w-9 rounded-full border border-gold/20 bg-gold/10 flex items-center justify-center mb-4">
                  <Sparkles className="h-4 w-4 text-gold" />
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  <span className="text-gold font-mono mr-2">0{index + 1}</span>
                  {tip}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CUSTOMER REVIEWS ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Reviews</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
              Loved By Customers
            </h2>
            <p className="text-gray-500 mt-3 text-sm max-w-xl mx-auto">
              A few words from shoppers who chose ABDULLAH Jewelers for meaningful pieces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((review) => (
              <div key={review.name} className="glass-gold rounded-xl p-6 hover-lift">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Award className="h-5 w-5 text-gold/70" />
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">&quot;{review.text}&quot;</p>
                <div className="mt-6 border-t border-white/5 pt-4">
                  <p className="text-white font-serif font-bold tracking-wide">{review.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{review.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-r from-gold/15 via-white/5 to-black p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
            <div>
              <p className="text-gold/70 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Ready To Choose?</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white tracking-wide">
                Find A Piece That Feels Personal
              </h2>
              <p className="text-sm text-gray-400 leading-relaxed mt-4 max-w-2xl">
                Explore the collection, add your favorites to cart, or contact us for help matching a piece to your occasion and budget.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#gallery" className="inline-flex justify-center items-center space-x-2 gold-gradient text-black font-bold text-xs tracking-widest uppercase px-6 py-3.5 rounded-lg hover:opacity-90 transition-opacity">
                <Sparkles className="h-4 w-4" />
                <span>Shop Now</span>
              </a>
              <a href="#contact" className="inline-flex justify-center items-center space-x-2 border border-gold/30 text-gold font-bold text-xs tracking-widest uppercase px-6 py-3.5 rounded-lg hover:bg-gold/10 transition-colors">
                <Send className="h-4 w-4" />
                <span>Ask Us</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SHOPPING EXPERIENCE ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-gold rounded-2xl p-8 md:p-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Why Shop Here</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide mb-5">
              Fine Jewelry With Clear Details
            </h2>
            <p className="text-gray-400 leading-relaxed max-w-2xl">
              Browse real catalog pieces, compare metals, check stock, review making charges, and place orders from one smooth storefront. The experience is designed for customers who want beauty and clarity together.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              {[
                { label: 'Clear Pricing', icon: Gem },
                { label: 'Fast Checkout', icon: Clock },
                { label: 'Aftercare Help', icon: RefreshCcw },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <Icon className="h-5 w-5 text-gold mb-3" />
                    <p className="text-sm text-white font-semibold">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="glass-gold rounded-2xl p-8 md:p-10 flex flex-col justify-between">
            <div>
              <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Need Help?</p>
              <h3 className="text-2xl font-serif font-bold text-white tracking-wide">Ask Before You Order</h3>
              <p className="text-sm text-gray-500 leading-relaxed mt-4">
                Share your size, budget, occasion, or preferred metal and we will help you narrow the collection.
              </p>
            </div>
            <a
              href="#contact"
              className="mt-8 inline-flex justify-center items-center space-x-2 gold-gradient text-black font-bold text-xs tracking-widest uppercase py-3.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              <Send className="h-4 w-4" />
              <span>Contact Team</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">FAQ</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
              Questions Customers Ask
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq) => (
              <div key={faq.question} className="glass-gold rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <HelpCircle className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-serif font-bold text-white tracking-wide">{faq.question}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed mt-2">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CONTACT US ===== */}
      <section id="contact" className="py-10 px-6 md:px-12 lg:px-20">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-gold/60 text-xs tracking-[0.5em] uppercase mb-3 font-mono">Get In Touch</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient tracking-wide">
              Contact Us
            </h2>
          </div>
          <form onSubmit={handleContactSubmit} className="glass-gold rounded-2xl p-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input
                type="text"
                placeholder="Your Name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                required
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors"
              />
              <input
                type="text"
                placeholder="Your City"
                value={contactForm.city}
                onChange={(e) => setContactForm({ ...contactForm, city: e.target.value })}
                required
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors"
              />
            </div>
            <input
              type="email"
              placeholder="Email Address"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              required
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors"
            />
            <textarea
              placeholder="Your Message"
              rows={4}
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              required
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-gold/50 focus:outline-none transition-colors resize-none"
            />
            <button
              type="submit"
              disabled={contactStatus === 'sending'}
              className="w-full flex justify-center items-center space-x-2 gold-gradient text-black font-bold text-sm tracking-widest uppercase py-3.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{contactStatus === 'sending' ? 'Sending...' : 'Send Message'}</span>
            </button>
            {contactStatus === 'success' && (
              <p className="text-green-400 text-sm text-center animate-fade-in">Message sent successfully!</p>
            )}
            {contactStatus === 'error' && (
              <p className="text-red-400 text-sm text-center animate-fade-in">Failed to send. Please try again.</p>
            )}
          </form>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-gold/10 py-10 px-6 text-center">
        <div className="flex justify-center items-center space-x-2 mb-3">
          <Gem className="h-5 w-5 text-gold/60" />
          <span className="text-sm font-serif tracking-[0.2em] text-gold/60 uppercase">ABDULLAH Jewelers</span>
        </div>
        <p className="text-xs text-gray-600 tracking-wider">
          © {new Date().getFullYear()} ABDULLAH Jewelers. All rights reserved. Crafted with excellence.
        </p>
      </footer>
    </main>
  );
}
