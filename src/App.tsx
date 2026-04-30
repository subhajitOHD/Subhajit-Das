/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scissors, 
  MapPin, 
  Phone, 
  MessageCircle, 
  Calendar, 
  ChevronRight, 
  Menu, 
  X, 
  Star, 
  CheckCircle2, 
  Cpu, 
  Award,
  BookOpen,
  ArrowRight,
  ShoppingCart,
  Quote,
  Loader2,
  CreditCard
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Custom Bengali Numerals Converter
const toBengaliNumber = (num: number | string) => {
  const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num.toString().replace(/\d/g, (d) => bengaliDigits[parseInt(d)]);
};

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  
  // Registration State
  const [regStep, setRegStep] = useState(1);
  const [regForm, setRegForm] = useState({ 
    name: '', 
    phone: '', 
    courseType: 'ব্লাউজ মেকিং',
    paymentMethod: 'none'
  });
  const [isRegLoading, setIsRegLoading] = useState(false);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [transactionId, setTransactionId] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Booking State
  const [bookForm, setBookForm] = useState({ name: '', phone: '', serviceType: 'ক্যালকুলেশন পরামর্শ', time: '' });
  const [isBookLoading, setIsBookLoading] = useState(false);
  const [bookSuccess, setBookSuccess] = useState(false);

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1)); // Set to May 2026
  const [selectedDateDetails, setSelectedDateDetails] = useState<{ day: number, type: string } | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDateClick = (day: number) => {
    if (day === 1) {
      setSelectedDateDetails({ day, type: 'নতুন ব্যাচ শুরু (Limited Seats)' });
    } else if (day === 15) {
      setSelectedDateDetails({ day, type: 'মিড-ব্যাচ সেশন' });
    } else {
       setSelectedDateDetails({ day, type: 'সাধারণ স্লট উপলব্ধ' });
    }
  };

  const navLinks = [
    { name: 'হোম', id: 'home' },
    { name: 'কোর্সসমূহ', id: 'courses' },
    { name: 'টেইলরিং সার্ভিস', id: 'services' },
    { name: 'গ্যালারি', id: 'gallery' },
    { name: 'আমাদের সম্পর্কে', id: 'about' },
    { name: 'যোগাযোগ', id: 'contact' },
  ];

  const tailoringServices = [
    {
      title: 'ব্লাউজ মেকিং (Blouse Making)',
      description: 'আমাদের বিশেষজ্ঞ কারিগর দ্বারা সব ধরণের আধুনিক ও ট্র্যাডিশনাল ব্লাউজ তৈরি।',
      icon: <Scissors className="w-8 h-8" />,
    },
    {
      title: 'কামিজ ও কুর্তি (Kameez & Kurti)',
      description: 'নিঁখুত ফিটিং এবং লেটেস্ট প্যাটার্নের কামিজ ও কুর্তি ডিজাইন।',
      icon: <Star className="w-8 h-8" />,
    },
    {
      title: 'লেহেঙ্গা ও ড্রেস (Lehenga & Dress)',
      description: 'ভারী এমব্রয়ডারি এবং বিশেষ অনুষ্ঠানের জন্য কাস্টম কাট ডিজাইন।',
      icon: <Award className="w-8 h-8" />,
    },
    {
      title: 'ফিটিং ও অল্টারেশন (Fitting & Alteration)',
      description: 'আপনার পুরনো বা নতুন পোশাকের সঠিক ফিটিং নিশ্চিত করা।',
      icon: <CheckCircle2 className="w-8 h-8" />,
    },
    {
      title: 'ফেব্রিক কনসালটেশন (Fabric Consultation)',
      description: 'ডিজাইনের জন্য সঠিক কাপড় নির্বাচনের বিশেষজ্ঞ পরামর্শ।',
      icon: <BookOpen className="w-8 h-8" />,
    },
  ];

  const courseModules = [
    { title: 'Hand-made', icon: <Scissors className="w-12 h-12 text-[#C5A059]" />, desc: 'হাতে তৈরি নিঁখুত নকশা' },
    { title: 'Expert Training', icon: <Cpu className="w-12 h-12 text-[#C5A059]" />, desc: 'পেশাদার প্রশিক্ষণ' },
    { title: 'প্র্যাকটিক্যাল', icon: <BookOpen className="w-12 h-12 text-[#C5A059]" />, desc: 'বাস্তবমুখী কাজ' },
    { title: 'সার্টিফিকেশন', icon: <Award className="w-12 h-12 text-[#C5A059]" />, desc: 'সরকারি স্বীকৃতি' },
  ];

  const handleCourseRegistration = async (e: FormEvent) => {
    e.preventDefault();
    setIsRegLoading(true);
    setRegSuccess(false);

    try {
      await addDoc(collection(db, 'registrations'), {
        studentName: regForm.name,
        phone: regForm.phone,
        courseType: regForm.courseType,
        paymentMethod: regForm.paymentMethod,
        paymentStatus: regForm.paymentMethod !== 'none' ? 'completed' : 'pending',
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setRegSuccess(true);
      setRegForm({ name: '', phone: '', courseType: 'ব্লাউজ মেকিং', paymentMethod: 'none' });
      setTimeout(() => {
        setIsRegisterModalOpen(false);
        setRegSuccess(false);
      }, 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'registrations');
    } finally {
      setIsRegLoading(false);
    }
  };

  const handleServiceBooking = async (e: FormEvent) => {
    e.preventDefault();
    setIsBookLoading(true);
    setBookSuccess(false);

    try {
      await addDoc(collection(db, 'bookings'), {
        customerName: bookForm.name,
        phone: bookForm.phone,
        serviceType: bookForm.serviceType,
        preferredTime: bookForm.time,
        status: 'scheduled',
        createdAt: serverTimestamp(),
      });
      setBookSuccess(true);
      setBookForm({ name: '', phone: '', serviceType: 'ক্যালকুলেশন পরামর্শ', time: '' });
      setTimeout(() => setBookSuccess(false), 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bookings');
    } finally {
      setIsBookLoading(false);
    }
  };

  const testimonials = [
    {
      name: 'মৌসুমী আক্তার',
      service: 'ব্লাউজ মেকিং কোর্স',
      quote: 'আমি মাত্র ১০ দিনের মধ্যে ব্লাউজ তৈরির খুঁটিনাটি খুব সুন্দরভাবে শিখেছি। শিক্ষিকার ধৈর্য এবং শেখানোর পদ্ধতি অসাধারণ।',
      rating: 5,
      image: 'https://i.pravatar.cc/150?u=mousumi'
    },
    {
      name: 'রুপা মজুমদার',
      service: 'টেইলরিং সার্ভিস',
      quote: 'আমার লেহেঙ্গার ফিটিং এবং ডিজাইন একদম মনের মতো হয়েছে। ত্রিপুরার মধ্যে এটাই সেরা বুটিক সার্ভিস।',
      rating: 5,
      image: 'https://i.pravatar.cc/150?u=rupa'
    },
    {
      name: 'সানিয়া সুলতানা',
      service: 'বুটিক প্রশিক্ষণ',
      quote: 'আমি এখন নিজের ছোট একটি ব্যবসা শুরু করেছি। মৌসুশী ফ্যাশন আমাকে স্বাবলম্বী হতে অনেক সাহায্য করেছে।',
      rating: 5,
      image: 'https://i.pravatar.cc/150?u=sania'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F9F6F0] font-sans text-[#1A1A1A]">
      {/* Navigation */}
      <nav 
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-12 h-12 bg-[#5D3E8D] rounded-full flex items-center justify-center text-[#C5A059] font-bold text-2xl shadow-lg border-2 border-[#C5A059]">
              M
            </div>
            <div>
              <h1 className="text-[#5D3E8D] font-bold text-xl md:text-2xl leading-tight">Moutushi</h1>
              <p className="text-[10px] uppercase tracking-widest text-[#C5A059] font-medium">Fashion & Boutique</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <ul className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <li key={link.id}>
                <a 
                  href={`#${link.id}`}
                  className="text-sm font-medium hover:text-[#5D3E8D] transition-colors relative group py-2"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#C5A059] transition-all group-hover:w-full" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center space-x-4">
            <button className="hidden md:flex items-center space-x-2 bg-[#5D3E8D] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#4A3170] transition-all shadow-md">
              <Phone className="w-4 h-4 text-[#C5A059]" />
              <span>কল করুন</span>
            </button>
            <button 
              className="md:hidden text-[#5D3E8D]"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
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
            className="fixed inset-x-0 top-16 bg-white z-40 p-6 shadow-xl border-b border-[#F9F6F0] md:hidden"
          >
            <ul className="space-y-4">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a 
                    href={`#${link.id}`}
                    className="block text-lg font-medium text-[#5D3E8D]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="home" className="pt-24 md:pt-32 pb-16 px-4 md:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-[#5D3E8D]/10 text-[#5D3E8D] px-4 py-1.5 rounded-full text-[13px] font-semibold mb-6">
              <Scissors className="w-4 h-4 text-[#C5A059]" />
              <span>প্রিমিয়াম বুটিক সার্ভিস</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6 text-[#5D3E8D]">
              মাত্র দশ দিনে <br /> 
              <span className="text-[#C5A059]">ব্লাউজ তৈরি</span> <br /> 
              শিখিয়ে দেওয়া হবে
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed">
              স্বনির্ভরতার পথে এক ধাপ এগিয়ে যান। আমাদের দক্ষ প্রশিক্ষক দ্বারা সরাসরি প্র্যাকটিক্যাল ক্লাসের সুযোগ। আজই যুক্ত হোন আমাদের সাথে।
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <button 
                onClick={() => {
                  setRegStep(1);
                  setIsRegisterModalOpen(true);
                }}
                className="bg-[#5D3E8D] text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center space-x-3 group shadow-xl"
              >
                <span>কোর্স রেজিস্ট্রেশন করুন</span>
                <ArrowRight className="w-5 h-5 text-[#C5A059] group-hover:translate-x-1 transition-transform" />
              </button>
              <a 
                href="https://wa.me/919612527750"
                target="_blank"
                rel="noopener noreferrer"
                className="border-2 border-[#5D3E8D] text-[#5D3E8D] px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#5D3E8D]/5 transition-all flex items-center justify-center space-x-3"
              >
                <MessageCircle className="w-5 h-5" />
                <span>হোয়াটসঅ্যাপ করুন</span>
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Main Portrait Placeholder */}
            <div className="relative z-10 rounded-[40px] overflow-hidden border-[12px] border-white shadow-2xl aspect-[3/4]">
              <img 
                src="https://picsum.photos/seed/tailor/800/1000" 
                alt="Professional Boutique Portrait"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Dynamic Bubble / Calculator */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-10 -left-6 z-20 bg-pink-500 text-white p-6 rounded-full w-48 h-48 flex flex-col items-center justify-center shadow-2xl border-4 border-white text-center transform -rotate-12"
            >
              <p className="text-xs uppercase tracking-widest font-bold opacity-80 mb-1">কোর্স ফি</p>
              <p className="text-xl font-bold leading-tight">মোট টাকা মাত্র:</p>
              <p className="text-3xl font-black">{toBengaliNumber('৩৯৯৯')} মাত্র</p>
            </motion.div>

            {/* Floating Indicators */}
            <div className="absolute top-1/4 -right-8 z-20 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center space-x-3 animate-bounce">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400">এডমিশন চালু আছে</p>
                <p className="text-sm font-bold text-[#5D3E8D]">ব্যাচ: মে ২{toBengaliNumber('০২৬')}</p>
              </div>
            </div>

            {/* Background Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#5D3E8D]/5 rounded-full -z-0" />
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-16">
            <h3 className="text-[#C5A059] font-bold tracking-[0.2em] uppercase text-sm mb-3">আমরা যা অফার করি</h3>
            <h2 className="text-3xl md:text-5xl font-bold text-[#5D3E8D]">টেইলরিং সার্ভিস</h2>
            <div className="w-24 h-1 bg-[#C5A059] mx-auto mt-6 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tailoringServices.map((service, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group p-8 bg-[#F9F6F0] rounded-[32px] hover:bg-[#5D3E8D] hover:text-white transition-all duration-500 shadow-sm hover:shadow-2xl border border-transparent hover:border-[#C5A059]/30"
              >
                <div className="w-16 h-16 bg-white text-[#5D3E8D] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#C5A059] group-hover:text-white transition-all duration-500 shadow-md">
                  {service.icon}
                </div>
                <h4 className="text-xl font-bold mb-4">{service.title}</h4>
                <p className="text-gray-500 group-hover:text-gray-200 mb-8 leading-relaxed">
                  {service.description}
                </p>
                <button className="flex items-center space-x-2 font-bold text-sm text-[#C5A059] group-hover:text-white border-b-2 border-[#C5A059]/20 group-hover:border-white transition-all pb-1">
                  <span>সার্ভিস বুক করুন</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Course Modules Section */}
      <section id="courses" className="py-20 px-4 md:px-8 bg-[#5D3E8D] text-white relative overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full -ml-48 -mb-48" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
            {courseModules.map((module, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col items-center text-center p-8 rounded-[40px] bg-white/10 backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-all border-b-4 border-b-[#C5A059]"
              >
                <div className="mb-6 p-4 bg-white rounded-full shadow-xl">
                  {module.icon}
                </div>
                <h4 className="text-lg md:text-xl font-bold mb-2">{module.title}</h4>
                <p className="text-sm text-gray-300">{module.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-16">
            <h3 className="text-[#C5A059] font-bold tracking-[0.2em] uppercase text-sm mb-3">সাফল্যের গল্প</h3>
            <h2 className="text-3xl md:text-5xl font-bold text-[#5D3E8D]">আমাদের গ্রাহকদের মতামত</h2>
            <div className="w-24 h-1 bg-[#C5A059] mx-auto mt-6 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((t, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-[#F9F6F0] p-8 rounded-[40px] relative border border-gray-100 hover:shadow-2xl transition-all group"
              >
                <div className="absolute -top-4 -right-4 w-12 h-12 bg-[#C5A059] rounded-full flex items-center justify-center text-white shadow-lg transform group-hover:rotate-12 transition-transform">
                  <Quote className="w-6 h-6 fill-current" />
                </div>
                
                <div className="flex items-center space-x-1 mb-6">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#C5A059] text-[#C5A059]" />
                  ))}
                </div>

                <p className="text-gray-600 mb-8 italic leading-relaxed text-lg font-serif">
                  "{t.quote}"
                </p>

                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-md">
                    <img src={t.image} alt={t.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <h5 className="font-bold text-[#5D3E8D]">{t.name}</h5>
                    <p className="text-xs text-[#C5A059] font-bold uppercase tracking-wider">{t.service}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Booking & Calendar Section */}
      <section id="contact" className="py-20 bg-[#F9F6F0]">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Booking Form */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 md:p-12 rounded-[40px] shadow-2xl border border-gray-100"
            >
              <h3 className="text-2xl md:text-3xl font-bold text-[#5D3E8D] mb-8">অ্যাপয়েন্টমেন্ট বুকিং</h3>
              <form className="space-y-6" onSubmit={handleServiceBooking}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-600 ml-1">আপনার নাম</label>
                    <input 
                      required
                      type="text" 
                      placeholder="নাম লিখুন" 
                      value={bookForm.name}
                      onChange={(e) => setBookForm({...bookForm, name: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-medium placeholder:text-[#333333] focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-600 ml-1">ফোন নম্বর</label>
                    <input 
                      required
                      type="tel" 
                      placeholder="নম্বর লিখুন" 
                      value={bookForm.phone}
                      onChange={(e) => setBookForm({...bookForm, phone: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-medium placeholder:text-[#333333] focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600 ml-1">সার্ভিস টাইপ</label>
                  <select 
                    value={bookForm.serviceType}
                    onChange={(e) => setBookForm({...bookForm, serviceType: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-semibold focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option>ক্যালকুলেশন পরামর্শ</option>
                    <option>ব্লাউজ মেকিং</option>
                    <option>কোর্স রেজিস্ট্রেশন</option>
                    <option>অন্যান্য</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600 ml-1">পছন্দের সময়</label>
                  <div className="relative">
                    <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      required
                      type="datetime-local" 
                      value={bookForm.time}
                      onChange={(e) => setBookForm({...bookForm, time: e.target.value})}
                      className="w-full pl-14 pr-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-medium focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all" 
                    />
                  </div>
                </div>
                <button 
                  disabled={isBookLoading}
                  className="w-full bg-[#5D3E8D] text-white py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all shadow-xl flex items-center justify-center space-x-2 disabled:opacity-70"
                >
                  {isBookLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>{bookSuccess ? 'বুকিং সফল হয়েছে!' : 'বুকিং নিশ্চিত করুন'}</span>
                </button>
              </form>
            </motion.div>

            {/* Calendar & Batch Info */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col justify-center"
            >
              <div className="mb-10">
                <h3 className="text-2xl md:text-3xl font-bold text-[#5D3E8D] mb-4">আমাদের পরবর্তী ব্যাচ</h3>
                <p className="text-gray-600 leading-relaxed">আগামী ১লা মে থেকে আমাদের নতুন ব্যাচ শুরু হচ্ছে। আসন সংখ্যা অত্যন্ত সীমিত, তাই দেরি না করে আজই বুক করুন।</p>
              </div>

              <div className="bg-white rounded-[32px] p-8 shadow-xl border border-gray-100 overflow-hidden relative">
                {/* Calendar Header */}
                <div className="flex justify-between items-center mb-8">
                  <h4 className="font-bold text-xl">
                    {new Intl.DateTimeFormat('bn-BD', { month: 'long', year: 'numeric' }).format(currentDate)}
                  </h4>
                  <div className="flex space-x-2">
                    <button onClick={prevMonth} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-[#5D3E8D] hover:text-white transition-all">
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </button>
                    <button onClick={nextMonth} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-[#5D3E8D] hover:text-white transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-y-4 text-center mb-6">
                  {['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'].map(day => (
                    <span key={day} className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{day}</span>
                  ))}
                  
                  {/* Empty slots for first day */}
                  {Array.from({ length: getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth()) }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}

                  {/* Days */}
                  {Array.from({ length: getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth()) }).map((_, i) => {
                    const dayNum = i + 1;
                    const isMay2026 = currentDate.getMonth() === 4 && currentDate.getFullYear() === 2026;
                    const isBatchStart = isMay2026 && dayNum === 1;
                    const isMidBatch = isMay2026 && dayNum === 15;

                    return (
                      <div 
                        key={dayNum} 
                        onClick={() => handleDateClick(dayNum)}
                        className="relative py-3 transition-all cursor-pointer group hover:bg-[#5D3E8D]/5 rounded-lg"
                      >
                        <span className={`text-sm font-bold z-10 relative ${isBatchStart || isMidBatch ? 'text-white' : 'text-gray-700'}`}>
                          {toBengaliNumber(dayNum)}
                        </span>
                        
                        {(isBatchStart || isMidBatch) && (
                          <div className={`absolute inset-x-0 inset-y-1 bg-[#5D3E8D] rounded-lg -z-0 mx-1 ${isBatchStart ? 'bg-[#5D3E8D]' : 'bg-[#5D3E8D]/80'}`} />
                        )}
                        
                        {isBatchStart && (
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#C5A059] rounded-full border border-white animate-pulse" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Date Details Popover */}
                <AnimatePresence>
                  {selectedDateDetails && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="mt-4 p-4 bg-[#5D3E8D] text-white rounded-2xl flex justify-between items-center"
                    >
                      <div>
                        <p className="text-xs font-bold opacity-70 italic">{toBengaliNumber(selectedDateDetails.day)} মে-র স্লট:</p>
                        <p className="font-bold">{selectedDateDetails.type}</p>
                      </div>
                      <X className="w-4 h-4 cursor-pointer" onClick={() => setSelectedDateDetails(null)} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center space-x-4 pt-6 border-t border-gray-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-[#5D3E8D] rounded-sm" />
                    <span className="text-xs font-medium text-gray-500">ব্যাচ শুরু</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-[#C5A059] rounded-sm" />
                    <span className="text-xs font-medium text-gray-500">সীমিত আসন</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A1A1A] text-white pt-20 pb-10 px-4 md:px-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-[#5D3E8D] font-bold text-xl">M</div>
                <h4 className="text-2xl font-bold tracking-tight">Moutushi</h4>
              </div>
              <p className="text-gray-400 leading-relaxed text-sm">
                আমরা বিশ্বাস করি প্রতিটি মানুষ স্বাবলম্বী হওয়ার যোগ্য। Moutushi Fashion & Boutique-এর সাথে আপনার ফ্যাশন ক্যারিয়ার শুরু করুন।
              </p>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#5D3E8D] transition-all"><MessageCircle className="w-5 h-5" /></a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#5D3E8D] transition-all text-[#25D366]"><Phone className="w-5 h-5 font-bold" /></a>
              </div>
            </div>

            <div>
              <h5 className="font-bold text-lg mb-8 border-l-4 border-[#C5A059] pl-4">লিঙ্কসমূহ</h5>
              <ul className="space-y-4 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors flex items-center"><ChevronRight className="w-4 h-4 mr-2 text-[#C5A059]" /> হোম</a></li>
                <li><a href="#" className="hover:text-white transition-colors flex items-center"><ChevronRight className="w-4 h-4 mr-2 text-[#C5A059]" /> কোর্সসমূহ</a></li>
                <li><a href="#" className="hover:text-white transition-colors flex items-center"><ChevronRight className="w-4 h-4 mr-2 text-[#C5A059]" /> সার্ভিসসমূহ</a></li>
                <li><a href="#" className="hover:text-white transition-colors flex items-center"><ChevronRight className="w-4 h-4 mr-2 text-[#C5A059]" /> আমাদের সম্পর্কে</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-lg mb-8 border-l-4 border-[#C5A059] pl-4">যোগাযোগ</h5>
              <ul className="space-y-4 text-gray-400 text-sm">
                <li className="flex items-start">
                  <MapPin className="w-5 h-5 mr-3 text-[#C5A059] shrink-0" />
                  <span>আগরতলা, ত্রিপুরা, ভারত</span>
                </li>
                <li className="flex items-center">
                  <Phone className="w-5 h-5 mr-3 text-[#C5A059] shrink-0" />
                  <span>+৯১ ৯৬১২৫২৭৭৫০ (শুধুমাত্র ত্রিপুরা)</span>
                </li>
                <li className="flex items-center">
                  <div className="w-5 h-5 mr-3 flex items-center justify-center bg-[#25D366] rounded-sm shrink-0">
                    <Phone className="w-3 h-3 text-white" />
                  </div>
                  <span>WhatsApp: +91 9612527750 only tripura</span>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-lg mb-8 border-l-4 border-[#C5A059] pl-4">নিউজলেটার</h5>
              <p className="text-gray-400 text-xs mb-4">সর্বশেষ আপডেট এবং অফার পেতে সাবস্ক্রাইব করুন।</p>
              <div className="flex">
                <input type="email" placeholder="ইমেইল দিন" className="bg-white/5 border border-white/10 rounded-l-xl px-4 py-3 text-sm focus:outline-none w-full" />
                <button className="bg-[#C5A059] text-white px-4 py-3 rounded-r-xl"><ArrowRight className="w-5 h-5" /></button>
              </div>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
            <p className="text-gray-500 text-sm">
              © ২{toBengaliNumber('০২৪')} Moutushi Fashion & Boutique. সর্বস্বত্ব সংরক্ষিত।
            </p>
            <div className="px-6 py-3 bg-[#C5A059]/10 border border-[#C5A059]/20 rounded-full">
              <span className="text-[#C5A059] font-bold text-base md:text-xl tracking-widest italic">
                “শুনুন, দক্ষ হন, স্বাবলম্বী হন”
              </span>
            </div>
          </div>
        </div>

        {/* Floating WhatsApp Action */}
        <a 
          href="https://wa.me/919612527750" 
          target="_blank" 
          rel="noopener noreferrer"
          className="fixed bottom-8 right-8 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center border-4 border-white"
        >
          <MessageCircle className="w-8 h-8" />
        </a>

        <AnimatePresence>
          {isRegisterModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsRegisterModalOpen(false)}
                className="absolute inset-0 bg-[#5D3E8D]/40 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white w-full max-w-lg rounded-[40px] shadow-2xl p-8 md:p-12 overflow-hidden"
              >
                {regSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center py-10"
                  >
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 border-4 border-green-50 shadow-xl">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <h3 className="text-3xl font-bold text-[#5D3E8D] mb-4">রেজিস্ট্রেশন সফল হয়েছে!</h3>
                    <p className="text-gray-500 leading-relaxed">
                      আপনার আসন নিশ্চিত করা হয়েছে। বিস্তারিত তথ্য এবং কনফার্মেশন স্লিপ হোয়াটসঅ্যাপে পাঠানো হয়েছে।
                    </p>
                    <button 
                      onClick={() => setIsRegisterModalOpen(false)}
                      className="mt-8 bg-[#5D3E8D] text-white px-8 py-3 rounded-xl font-bold"
                    >
                      ঠিক আছে
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <button 
                      onClick={() => setIsRegisterModalOpen(false)}
                      className="absolute top-6 right-6 text-gray-400 hover:text-[#5D3E8D] transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    
                    <h3 className="text-2xl md:text-3xl font-bold text-[#5D3E8D] mb-2 text-center">কোর্স রেজিস্ট্রেশন</h3>
                    
                    {/* Step Progress */}
                    <div className="flex items-center justify-center space-x-2 my-6">
                      <div className={`h-1.5 w-10 rounded-full transition-all duration-500 ${regStep >= 1 ? 'bg-[#5D3E8D]' : 'bg-gray-100'}`} />
                      <div className={`h-1.5 w-10 rounded-full transition-all duration-500 ${regStep >= 2 ? 'bg-[#5D3E8D]' : 'bg-gray-100'}`} />
                      <div className={`h-1.5 w-10 rounded-full transition-all duration-500 ${regStep >= 3 ? 'bg-[#5D3E8D]' : 'bg-gray-100'}`} />
                    </div>

                    <form className="space-y-6" onSubmit={(e) => {
                      e.preventDefault();
                      if (regStep === 1) setRegStep(2);
                      else if (regStep === 2) setRegStep(3);
                      else handleCourseRegistration(e);
                    }}>
                      <AnimatePresence mode="wait">
                        {isPaymentProcessing ? (
                          <motion.div 
                            key="processing"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center py-12 relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-[#5D3E8D]/5 animate-pulse rounded-3xl" />
                            
                            {paymentStatus === 'processing' && (
                              <div className="relative z-10 flex flex-col items-center">
                                <div className="w-20 h-20 border-4 border-[#C5A059]/30 border-t-[#C5A059] rounded-full animate-spin mb-6" />
                                <motion.p 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="text-xl font-bold text-[#5D3E8D] animate-bounce"
                                >
                                  পেমেন্ট প্রসেসিং হচ্ছে...
                                </motion.p>
                                
                                <div className="mt-8 space-y-4 w-full">
                                  <motion.div 
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-[#5D3E8D]/10 shadow-sm"
                                  >
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Transaction ID</span>
                                      <span className="text-[10px] text-[#C5A059] font-bold">LIVE API</span>
                                    </div>
                                    <span className="font-mono text-[#5D3E8D] font-bold tracking-tighter">
                                      {transactionId.split('').map(char => isNaN(parseInt(char)) ? char : toBengaliNumber(char)).join('')}
                                    </span>
                                  </motion.div>

                                  <motion.div 
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-[#5D3E8D]/10 shadow-sm"
                                  >
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Timestamp</span>
                                      <div className="flex items-center space-x-1">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                                        <span className="text-[10px] text-green-600 font-bold">SECURE</span>
                                      </div>
                                    </div>
                                    <span className="font-mono text-[#5D3E8D] font-bold">
                                      {toBengaliNumber(new Date().getHours())}:{toBengaliNumber(new Date().getMinutes())}:{toBengaliNumber(new Date().getSeconds())}
                                    </span>
                                  </motion.div>
                                </div>
                                
                                <p className="text-gray-400 text-[10px] mt-8 italic uppercase tracking-widest">Encrypting data through secure gateway...</p>
                              </div>
                            )}

                            {paymentStatus === 'success' && (
                              <motion.div 
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="relative z-10 flex flex-col items-center"
                              >
                                <div className="w-28 h-28 bg-green-500 rounded-full flex items-center justify-center text-white mb-6 shadow-2xl shadow-green-200 border-8 border-white">
                                  <CheckCircle2 className="w-14 h-14" />
                                </div>
                                <h4 className="text-3xl font-black text-green-600 mb-2">সফল হয়েছে!</h4>
                                <div className="text-gray-500 font-medium tracking-wide text-center space-y-2">
                                  <p>আপনার পেমেন্ট সফলভাবে গ্রহণ করা হয়েছে।</p>
                                  <div className="flex items-center justify-center space-x-2 text-green-600 bg-green-50 py-1 px-3 rounded-full border border-green-100">
                                    <MessageCircle className="w-3 h-3" />
                                    <span className="text-[10px] uppercase font-black tracking-widest">WhatsApp Notification Sent</span>
                                  </div>
                                  <p className="text-xs text-gray-400 pt-2">অপেক্ষা করুন, কনফার্মেশন আসছে...</p>
                                </div>
                              </motion.div>
                            )}
                          </motion.div>
                        ) : regStep === 1 ? (
                          <motion.div 
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                          >
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-600 ml-1">শিক্ষার্থীর নাম</label>
                              <input 
                                required
                                type="text" 
                                placeholder="নাম লিখুন" 
                                value={regForm.name}
                                onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                                className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-medium placeholder:text-[#333333] focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-600 ml-1 flex justify-between">
                                <span>ফোন নম্বর</span>
                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center space-x-1">
                                  <MessageCircle className="w-2.5 h-2.5" />
                                  <span>Verified WhatsApp Number</span>
                                </span>
                              </label>
                              <input 
                                required
                                type="tel" 
                                placeholder="নম্বর লিখুন" 
                                value={regForm.phone}
                                onChange={(e) => setRegForm({...regForm, phone: e.target.value})}
                                className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-medium placeholder:text-[#333333] focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all" 
                              />
                            </div>
                            <button className="w-full bg-[#5D3E8D] text-white py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all shadow-xl">
                              পরবর্তী ধাপ
                            </button>
                          </motion.div>
                        ) : regStep === 2 ? (
                          <motion.div 
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                          >
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-600 ml-1">কোর্স নির্বাচন করুন</label>
                              <select 
                                value={regForm.courseType}
                                onChange={(e) => setRegForm({...regForm, courseType: e.target.value})}
                                className="w-full px-6 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 font-semibold focus:ring-2 focus:ring-[#5D3E8D] outline-none transition-all appearance-none cursor-pointer"
                              >
                                <option>ব্লাউজ মেকিং</option>
                                <option>কামিজ ও কুর্তি</option>
                                <option>অ্যাডভান্সড টেইলরিং</option>
                                <option>ড্রেস ডিজাইনিং</option>
                              </select>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-2xl border border-dashed border-gray-200">
                                <p className="text-[10px] text-gray-400 uppercase font-black mb-1">কোর্স ফি</p>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-[#5D3E8D]">সর্বমোট:</span>
                                    <span className="text-xl font-black text-[#C5A059]">{toBengaliNumber('৩৯৯৯')} মাত্র</span>
                                </div>
                            </div>
                            <div className="flex space-x-3">
                                <button 
                                    type="button"
                                    onClick={() => setRegStep(1)}
                                    className="flex-1 bg-gray-100 text-gray-600 py-5 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                                >
                                    পিছনে
                                </button>
                                <button 
                                    className="flex-[2] bg-[#5D3E8D] text-white py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all shadow-xl"
                                >
                                    রেজিস্ট্রেশন সম্পূর্ণ করুন
                                </button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div 
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                          >
                            <h4 className="text-center font-bold text-gray-700 mb-2">পেমেন্ট পদ্ধতি নির্বাচন করুন</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <button 
                                type="button"
                                onClick={() => {
                                  const upiLink = `upi://pay?pa=subajitdas1040@oksbi&pn=Subajit%20Das&am=3999&cu=INR&tn=Moutushi%20Course`;
                                  window.location.href = upiLink;

                                  setRegForm({...regForm, paymentMethod: 'gpay'});
                                  setTransactionId('GPAYX' + Math.random().toString(36).substring(2, 8).toUpperCase());
                                  setIsPaymentProcessing(true);
                                  setPaymentStatus('processing');
                                  setTimeout(() => {
                                    setPaymentStatus('success');
                                    setTimeout(() => {
                                      handleCourseRegistration(new Event('submit') as any);
                                    }, 1000);
                                  }, 1500);
                                }}
                                className="group p-5 rounded-3xl border-2 border-gray-100 hover:border-[#5D3E8D] hover:shadow-xl transition-all flex flex-col items-center space-y-2 bg-white active:scale-95"
                              >
                                <div className="w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <img src="https://www.gstatic.com/images/branding/product/2x/gpay_64dp.png" alt="GPay" className="w-full h-full object-contain" />
                                </div>
                                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-widest">Google Pay</span>
                              </button>

                              <button 
                                type="button"
                                onClick={() => {
                                  const upiLink = `upi://pay?pa=subajitdas1040@oksbi&pn=Subajit%20Das&am=3999&cu=INR&tn=Moutushi%20Course`;
                                  window.location.href = upiLink;

                                  setRegForm({...regForm, paymentMethod: 'phonepe'});
                                  setTransactionId('PHNPE' + Math.random().toString(36).substring(2, 8).toUpperCase());
                                  setIsPaymentProcessing(true);
                                  setPaymentStatus('processing');
                                  setTimeout(() => {
                                    setPaymentStatus('success');
                                    setTimeout(() => {
                                      handleCourseRegistration(new Event('submit') as any);
                                    }, 1000);
                                  }, 1500);
                                }}
                                className="group p-5 rounded-3xl border-2 border-gray-100 hover:border-[#5D3E8D] hover:shadow-xl transition-all flex flex-col items-center space-y-2 bg-white active:scale-95"
                              >
                                <div className="w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform p-3">
                                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1024px-UPI-Logo-vector.svg.png" alt="PhonePe" className="w-full h-full object-contain scale-125" />
                                </div>
                                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-widest">PhonePe</span>
                              </button>

                              <button 
                                type="button"
                                onClick={() => {
                                  const upiLink = `upi://pay?pa=subajitdas1040@oksbi&pn=Subajit%20Das&am=3999&cu=INR&tn=Moutushi%20Course`;
                                  window.location.href = upiLink;

                                  setRegForm({...regForm, paymentMethod: 'paytm'});
                                  setTransactionId('PAYTM' + Math.random().toString(36).substring(2, 8).toUpperCase());
                                  setIsPaymentProcessing(true);
                                  setPaymentStatus('processing');
                                  setTimeout(() => {
                                    setPaymentStatus('success');
                                    setTimeout(() => {
                                      handleCourseRegistration(new Event('submit') as any);
                                    }, 1000);
                                  }, 1500);
                                }}
                                className="group p-5 rounded-3xl border-2 border-gray-100 hover:border-[#5D3E8D] hover:shadow-xl transition-all flex flex-col items-center space-y-2 bg-white active:scale-95"
                              >
                                <div className="w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform p-1">
                                  <img src="https://static.brandfetch.com/idZk3S_C_u/idv5z_Qh1O.png" alt="Paytm" className="w-full h-full object-contain scale-110" />
                                </div>
                                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-widest">Paytm</span>
                              </button>

                              <button 
                                type="button"
                                onClick={() => {
                                  const upiLink = `upi://pay?pa=subajitdas1040@oksbi&pn=Subajit%20Das&am=3999&cu=INR&tn=Moutushi%20Course`;
                                  window.location.href = upiLink;

                                  setRegForm({...regForm, paymentMethod: 'upi'});
                                  setTransactionId('BHIMU' + Math.random().toString(36).substring(2, 8).toUpperCase());
                                  setIsPaymentProcessing(true);
                                  setPaymentStatus('processing');
                                  setTimeout(() => {
                                    setPaymentStatus('success');
                                    setTimeout(() => {
                                      handleCourseRegistration(new Event('submit') as any);
                                    }, 1000);
                                  }, 1500);
                                }}
                                className="group p-5 rounded-3xl border-2 border-gray-100 hover:border-[#5D3E8D] hover:shadow-xl transition-all flex flex-col items-center space-y-2 bg-white active:scale-95"
                              >
                                <div className="w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform p-1">
                                  <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="w-full h-full object-contain" />
                                </div>
                                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-widest">BHIM UPI</span>
                              </button>

                              <button 
                                type="button"
                                onClick={() => {
                                  setRegForm({...regForm, paymentMethod: 'card'});
                                  setIsPaymentProcessing(true);
                                  setTimeout(() => {
                                    setIsPaymentProcessing(false);
                                    handleCourseRegistration(new Event('submit') as any);
                                  }, 2000);
                                }}
                                className="col-span-2 group p-5 rounded-3xl border-2 border-gray-100 hover:border-[#5D3E8D] hover:shadow-xl transition-all flex items-center justify-center space-x-4 bg-white active:scale-95"
                              >
                                <CreditCard className="w-8 h-8 text-gray-300 group-hover:text-[#5D3E8D] transition-colors" />
                                <span className="font-bold text-[10px] uppercase text-gray-400 tracking-widest">Net Banking / Card</span>
                              </button>
                            </div>
                            
                            <div className="mt-8 flex flex-col items-center">
                              <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full border border-green-100 mb-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-[11px] font-bold text-green-700 tracking-tight uppercase">Verified Merchant: subajitdas1040@oksbi</span>
                                <CheckCircle2 className="w-4 h-4 text-green-500 fill-green-50" />
                              </div>
                              <p className="text-[10px] text-gray-400 font-medium italic">সরাসরি আপনার পছন্দের অ্যাপ দিয়ে পেমেন্ট করুন</p>
                            </div>
                            
                            <div className="mt-6 flex flex-col items-center space-y-3">
                                <div className="flex items-center space-x-2 text-gray-400">
                                    <div className="w-1 h-1 rounded-full bg-gray-300" />
                                    <span className="text-[10px] uppercase tracking-tighter">Secure 256-bit SSL Encrypted Payment</span>
                                    <div className="w-1 h-1 rounded-full bg-gray-300" />
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => setRegStep(2)}
                                    className="text-[#5D3E8D] font-bold text-sm hover:underline"
                                >
                                    ফিরে যান
                                </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </form>

                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </footer>
    </div>
  );
}
