import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { io } from "socket.io-client";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
// @ts-ignore
import { Map, Marker, Popup, NavigationControl, FullscreenControl } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { 
  Search, 
  Home, 
  Heart, 
  User as UserIcon, 
  PlusCircle, 
  LayoutDashboard, 
  MessageSquare,
  MapPin,
  Map as MapIcon,
  Star,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Wifi,
  Shield,
  Utensils,
  Zap,
  CheckCircle2,
  Phone,
  MessageCircle,
  Key,
  ShieldCheck,
  XCircle,
  Bell,
  BellDot,
  Mail,
  Lock,
  Eye,
  EyeOff,
  SlidersHorizontal,
  X,
  Upload,
  Camera,
  Trash2
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- TYPES ---
type Listing = {
  id: string;
  title: string;
  description?: string;
  type: string;
  price: number;
  location: string;
  images: string[];
  amenities: string[];
  ownerId: string;
  status: string;
  urgency?: string;
  rating?: number;
  reviewCount?: number;
  ownerRating?: number;
  ownerReviewCount?: number;
  latitude?: number;
  longitude?: number;
};

type Booking = {
  id: string;
  listingId: string;
  userId: string;
  listingTitle: string;
  listingImage: string;
  price: number;
  moveInDate?: string;
  depositAmount?: number;
  status: string;
  createdAt: string;
};

type Review = {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isVerifiedResident?: boolean;
  createdAt: string;
};

type User = {
  id: string;
  email?: string;
  mobile?: string;
  role: "user" | "owner" | "admin";
  name: string;
  city: string;
  savedListings?: string[];
};

type AppNotification = {
  id: string;
  type: "message" | "booking" | "status_update";
  title: string;
  body: string;
  data?: any;
  createdAt: string;
  read: boolean;
};

type Conversation = {
  id: string;
  participant_ids: string[];
  last_message?: string;
  last_message_at?: string;
  created_at: string;
  otherParticipant?: User;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  text: string;
  created_at: string;
};

type FilterState = {
  minPrice: number;
  maxPrice: number;
  amenities: string[];
  location: string;
  type: string;
};

// --- CONSTANTS ---
const MOCK_USER: User = {
  id: "mock-user-123",
  email: "demo@stayease.com",
  name: "Demo User",
  city: "Bangalore",
  role: "user",
  savedListings: []
};

const MOCK_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "Modern 1BHK in Indiranagar",
    description: "Perfect for young professionals. Fully furnished with high-speed wifi.",
    type: "1BHK",
    price: 18000,
    location: "Indiranagar, Bangalore",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"],
    amenities: ["Wifi", "Kitchen", "AC", "Laundry"],
    ownerId: "owner-1",
    status: "approved",
    rating: 4.8,
    reviewCount: 24,
    latitude: 12.9716,
    longitude: 77.6412
  },
  {
    id: "2",
    title: "Luxury PG for Women",
    description: "Safe and secure PG with 3-tier security and home-cooked meals.",
    type: "PG",
    price: 12000,
    location: "Koramangala, Bangalore",
    images: ["https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&q=80&w=800"],
    amenities: ["Food", "Wifi", "Security", "Cleaning"],
    ownerId: "owner-2",
    status: "approved",
    rating: 4.5,
    reviewCount: 42,
    latitude: 12.9352,
    longitude: 77.6245
  },
  {
    id: "3",
    title: "Shared Flat near Manyata Tech Park",
    description: "Looking for a flatmate for a spacious 3BHK. Techies preferred.",
    type: "Shared",
    price: 8500,
    location: "Hebbal, Bangalore",
    images: ["https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800"],
    amenities: ["Kitchen", "Parking", "Gym", "Pool"],
    ownerId: "owner-3",
    status: "approved",
    rating: 4.2,
    reviewCount: 15,
    latitude: 13.0358,
    longitude: 77.5970
  }
];

// --- COMPONENTS ---

const Logo = ({ size = "md", color = "brand", variant = "default" }: { size?: "sm" | "md" | "lg", color?: "brand" | "white", variant?: "default" | "inverted" }) => {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };
  
  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-10 h-10",
    lg: "w-14 h-14",
  };

  const keySizes = {
    sm: "w-3 h-3",
    md: "w-6 h-6",
    lg: "w-9 h-9",
  };

  const isWhite = color === "white";
  const isInverted = variant === "inverted";

  return (
    <div className={cn(
      "relative flex items-center justify-center rounded-3xl shadow-xl",
      sizes[size],
      isWhite ? "bg-white" : "bg-brand",
      isWhite && !isInverted ? "shadow-brand/20" : "shadow-black/10"
    )}>
      <Home className={cn(iconSizes[size], isWhite ? "text-brand" : "text-white")} />
      <div className={cn(
        "absolute -bottom-1 -right-1 rounded-full p-1 shadow-md",
        isWhite ? "bg-brand" : "bg-white"
      )}>
        <Key className={cn(keySizes[size], isWhite ? "text-white" : "text-brand")} />
      </div>
    </div>
  );
};

const Button = ({ className, variant = "primary", ...props }: any) => {
  const variants = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-white text-brand border border-brand hover:bg-brand/5",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100",
    outline: "bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50",
  };
  return (
    <button 
      className={cn(
        "px-4 py-2 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50",
        variants[variant as keyof typeof variants],
        className
      )} 
      {...props} 
    />
  );
};

const Card = ({ children, className }: any) => (
  <div className={cn("bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden", className)}>
    {children}
  </div>
);

const Badge = ({ children, className, variant = "default" }: any) => {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-brand/10 text-brand",
    danger: "bg-red-100 text-red-800",
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", variants[variant as keyof typeof variants], className)}>
      {children}
    </span>
  );
};

// --- SCREENS ---

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onFinish, 3500);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-brand flex flex-col items-center justify-center z-50 overflow-hidden">
      {/* Grid Pattern from Image */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{ 
          backgroundImage: `linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Concentric Circles from Image */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="w-[300px] h-[300px] border-2 border-white rounded-full flex items-center justify-center"
        >
          <div className="w-[200px] h-[200px] border-2 border-white rounded-full flex items-center justify-center">
            <div className="w-[100px] h-[100px] border-2 border-white rounded-full" />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center relative z-10"
      >
        <div className="mb-6">
          <Logo size="lg" color="white" />
        </div>
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-4xl font-black text-white tracking-tight"
        >
          StayEase
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-white/90 font-bold mt-2 text-lg"
        >
          Find Rooms Without Brokers
        </motion.p>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ delay: 1, duration: 2 }}
          className="h-1 bg-white/30 rounded-full mt-8 overflow-hidden w-48"
        >
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="h-full bg-white w-1/2"
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

const AuthScreen = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [mode, setAuthMode] = useState<"login" | "signup" | "reset">("login");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [role, setRole] = useState<"user" | "owner">("user");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1); // 1: input, 2: otp

  const handleEmailAuth = async () => {
    if (!isSupabaseConfigured) {
      alert("Authentication is currently unavailable. Please configure Supabase first.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, city, role }
          }
        });
        if (error) throw error;
        if (data.user) {
          // Create profile in public.profiles
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: data.user.id,
              name,
              city,
              role,
              email
            });
          if (profileError) console.error("Profile creation error:", profileError);
          alert("Signup successful! Please check your email for verification.");
        }
      } else if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.user) {
          // Fetch profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          
          if (profile) {
            onLogin({
              ...profile,
              savedListings: profile.saved_listings || []
            } as User);
          }
        }
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        alert("Password reset link sent to your email!");
        setAuthMode("login");
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneAuth = async () => {
    if (!isSupabaseConfigured) {
      alert("Authentication is currently unavailable. Please configure Supabase first.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (step === 1) {
        const { error } = await supabase.auth.signInWithOtp({
          phone: `+91${mobile}`,
        });
        if (error) throw error;
        setStep(2);
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          phone: `+91${mobile}`,
          token: otp,
          type: 'sms'
        });
        if (error) throw error;
        if (data.user) {
          // Fetch or create profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          
          if (profile) {
            onLogin({
              ...profile,
              savedListings: profile.saved_listings || []
            } as User);
          } else {
            const newProfile = {
              id: data.user.id,
              name: "New User",
              city: "Unknown",
              role: "user",
              mobile: `+91${mobile}`,
              saved_listings: []
            };
            await supabase.from('profiles').insert(newProfile);
            onLogin({
              ...newProfile,
              savedListings: []
            } as User);
          }
        }
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 pt-16 max-w-md mx-auto h-full flex flex-col bg-white min-h-screen">
      {!isSupabaseConfigured && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-medium space-y-2">
          <p className="font-bold flex items-center gap-2">
            <Zap className="w-4 h-4" /> Supabase Not Configured
          </p>
          <p>Real authentication is currently disabled. Please add your Supabase credentials in the **Settings {"->"} Secrets** menu to enable login and signup.</p>
        </div>
      )}

      <div className="flex flex-col items-center mb-10">
        <div className="mb-6">
          <Logo size="lg" color="brand" />
        </div>
        <h2 className="text-4xl font-black text-gray-900 tracking-tight">
          {mode === "login" ? "Welcome Back" : mode === "signup" ? "Create Account" : "Reset Password"}
        </h2>
        <p className="text-gray-500 mt-2 font-bold">
          {mode === "login" ? "Login to your account" : mode === "signup" ? "Join StayEase today" : "Enter your email to reset"}
        </p>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-2xl mb-8">
        <button 
          onClick={() => setMethod("email")}
          className={cn("flex-1 py-2.5 rounded-xl text-sm font-black transition-all", method === "email" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500")}
        >
          Email
        </button>
        <button 
          onClick={() => setMethod("phone")}
          className={cn("flex-1 py-2.5 rounded-xl text-sm font-black transition-all", method === "phone" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500")}
        >
          Phone
        </button>
      </div>

      <div className="space-y-4">
        {method === "email" ? (
          <>
            {mode === "signup" && (
              <>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Full Name"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all font-semibold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="City"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all font-semibold"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="flex gap-4 mb-2">
                  <button 
                    onClick={() => setRole("user")}
                    className={cn("flex-1 py-3 rounded-2xl border-2 font-black text-sm transition-all", role === "user" ? "border-brand bg-brand/5 text-brand" : "border-gray-100 text-gray-400")}
                  >
                    I'm a Renter
                  </button>
                  <button 
                    onClick={() => setRole("owner")}
                    className={cn("flex-1 py-3 rounded-2xl border-2 font-black text-sm transition-all", role === "owner" ? "border-brand bg-brand/5 text-brand" : "border-gray-100 text-gray-400")}
                  >
                    I'm an Owner
                  </button>
                </div>
              </>
            )}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all font-semibold"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {mode !== "reset" && (
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Password"
                  className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all font-semibold"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            )}
            <Button 
              className="w-full py-4 text-lg" 
              onClick={handleEmailAuth}
              disabled={loading || !email || (mode !== "reset" && !password)}
            >
              {loading ? "Processing..." : mode === "login" ? "Login" : mode === "signup" ? "Sign Up" : "Send Reset Link"}
            </Button>
          </>
        ) : (
          <>
            {step === 1 ? (
              <div className="space-y-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">+91</span>
                  <input 
                    type="tel" 
                    placeholder="Mobile Number"
                    className="w-full pl-14 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all font-semibold"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full py-4 text-lg" 
                  onClick={handlePhoneAuth}
                  disabled={mobile.length !== 10 || loading}
                >
                  {loading ? "Sending..." : "Get OTP"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between gap-2">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <input 
                      key={i}
                      type="text" 
                      maxLength={1}
                      className="w-full aspect-square text-center text-2xl font-black bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-transparent outline-none transition-all"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          setOtp(prev => {
                            const newOtp = prev + val;
                            return newOtp;
                          });
                          const next = e.target.nextElementSibling as HTMLInputElement;
                          if (next) next.focus();
                        }
                      }}
                    />
                  ))}
                </div>
                <Button 
                  className="w-full py-4 text-lg" 
                  onClick={handlePhoneAuth}
                  disabled={otp.length !== 6 || loading}
                >
                  {loading ? "Verifying..." : "Verify & Login"}
                </Button>
                <button 
                  onClick={() => setStep(1)}
                  className="w-full text-center text-sm font-bold text-gray-400"
                >
                  Change Mobile Number
                </button>
              </div>
            )}
          </>
        )}

        <div className="pt-4 flex flex-col items-center gap-4">
          {mode === "login" ? (
            <>
              <button onClick={() => setAuthMode("reset")} className="text-sm font-bold text-brand">Forgot Password?</button>
              <p className="text-sm font-bold text-gray-500">
                Don't have an account? <button onClick={() => setAuthMode("signup")} className="text-brand">Sign Up</button>
              </p>
            </>
          ) : (
            <p className="text-sm font-bold text-gray-500">
              Already have an account? <button onClick={() => setAuthMode("login")} className="text-brand">Login</button>
            </p>
          )}
        </div>
      </div>

      <p className="mt-auto text-center text-xs text-gray-400 px-6">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
};

const HomeScreen = ({ onSelectListing, user, onToggleSave, onNavigate, unreadCount }: { onSelectListing: (l: Listing) => void, user: User, onToggleSave: (id: string) => void, onNavigate: (screen: string) => void, unreadCount: number }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    minPrice: 0,
    maxPrice: 50000,
    amenities: [],
    location: "",
    type: "All"
  });

  const fetchListings = async () => {
    if (!isSupabaseConfigured) {
      console.warn("Supabase not configured, showing MOCK_LISTINGS");
      setListings(MOCK_LISTINGS);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let query = supabase
        .from('listings')
        .select('*')
        .eq('status', 'approved');
      
      if (filters.minPrice > 0) query = query.gte('price', filters.minPrice);
      if (filters.maxPrice < 50000) query = query.lte('price', filters.maxPrice);
      if (filters.type !== "All") query = query.eq('type', filters.type);
      if (filters.location) query = query.ilike('location', `%${filters.location}%`);
      if (searchQuery) query = query.ilike('title', `%${searchQuery}%`);
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      if (data) {
        // Filter by amenities client-side if needed, or if Supabase supports array contains
        let filteredData = data;
        if (filters.amenities.length > 0) {
          filteredData = data.filter(l => 
            filters.amenities.every(a => l.amenities.includes(a))
          );
        }
        setListings(filteredData);
      }
    } catch (err: any) {
      console.error("Error fetching listings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filters, searchQuery]);

  return (
    <div className="pb-24 bg-white">
      {/* Header */}
      <div className="p-4 sticky top-0 bg-white z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="text-brand w-5 h-5" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Your Location</p>
              <p className="text-sm font-black text-gray-900">Indore, Vijay Nagar</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('notifications')}
            className="relative p-2 bg-gray-50 rounded-xl border border-gray-100"
          >
            {unreadCount > 0 ? <BellDot className="w-6 h-6 text-brand" /> : <Bell className="w-6 h-6 text-gray-400" />}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search PG, Flats, Hostels..."
              className="w-full pl-12 pr-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsFilterOpen(true)}
            className={cn(
              "p-3 rounded-2xl border transition-all",
              filters.amenities.length > 0 || filters.minPrice > 0 || filters.maxPrice < 50000 || filters.type !== "All" || filters.location
                ? "bg-brand text-white border-brand" 
                : "bg-gray-100 text-gray-400 border-transparent"
            )}
          >
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>
      </div>

      <FilterModal 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)} 
        filters={filters}
        onApply={(f) => {
          setFilters(f);
          setIsFilterOpen(false);
        }}
      />

      {/* Floating Map Toggle */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20">
        <button 
          onClick={() => onNavigate('map')}
          className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl shadow-black/30 font-black uppercase text-xs tracking-wider active:scale-95 transition-all"
        >
          <MapIcon className="w-4 h-4" />
          Show Map
        </button>
      </div>

      {/* Banner */}
      <div className="px-4 mb-6">
        <div className="bg-gradient-to-r from-brand to-brand-light rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-brand/20">
          <div className="relative z-10">
            <h3 className="text-2xl font-black leading-tight">50% OFF<br/>on First Booking</h3>
            <p className="text-white/90 mt-1 text-sm font-medium">Use Code: STAY50</p>
            <button className="mt-4 bg-white text-brand px-4 py-2 rounded-xl text-sm font-black">Book Now</button>
          </div>
          <Home className="absolute -right-4 -bottom-4 w-32 h-32 text-white/20 rotate-12" />
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 mb-8">
        <h4 className="text-lg font-black text-gray-900 mb-4">Categories</h4>
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {[
            { name: "PG", icon: Home, color: "bg-blue-50 text-blue-600" },
            { name: "Flats", icon: LayoutDashboard, color: "bg-purple-50 text-purple-600" },
            { name: "Hostel", icon: UserIcon, color: "bg-green-50 text-green-600" },
            { name: "Studio", icon: Zap, color: "bg-brand/10 text-brand" },
          ].map((cat) => (
            <div key={cat.name} className="flex flex-col items-center gap-2 min-w-[70px]">
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm", cat.color)}>
                <cat.icon className="w-8 h-8" />
              </div>
              <p className="text-xs font-bold text-gray-600">{cat.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Listings */}
      <div className="px-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-black text-gray-900">Trending Rooms</h4>
          <button className="text-brand text-sm font-bold">View All</button>
        </div>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-gray-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="space-y-6">
            {listings.map((listing) => (
              <motion.div 
                key={listing.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectListing(listing)}
              >
                <Card className="relative">
                  <img 
                    src={listing.images[0]} 
                    alt={listing.title}
                    className="w-full h-48 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {listing.urgency && (
                    <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg">
                      {listing.urgency}
                    </div>
                  )}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(listing.id);
                    }}
                    className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-sm transition-all active:scale-90"
                  >
                    <Heart className={cn("w-5 h-5", user.savedListings?.includes(listing.id) ? "text-brand fill-brand" : "text-gray-600")} />
                  </button>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="font-black text-gray-900 text-lg">{listing.title}</h5>
                        <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{listing.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-brand">₹{listing.price}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Per Month</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex gap-2">
                        {listing.amenities.slice(0, 2).map(a => (
                          <Badge key={a} className="bg-gray-50 text-gray-500 border border-gray-100">{a}</Badge>
                        ))}
                      </div>
                      {listing.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-black text-gray-900">{listing.rating}</span>
                          <span className="text-[10px] font-bold text-gray-400">({listing.reviewCount})</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-200" />
            </div>
            <p className="text-gray-400 font-bold italic">No rooms found matching your criteria.</p>
            <button 
              onClick={() => setFilters({ minPrice: 0, maxPrice: 50000, amenities: [], location: "", type: "All" })}
              className="mt-4 text-brand font-black text-sm uppercase"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const WishlistScreen = ({ user, onSelectListing, onToggleSave }: { user: User, onSelectListing: (l: Listing) => void, onToggleSave: (id: string) => void }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!isSupabaseConfigured) {
        setListings(MOCK_LISTINGS.slice(0, 2));
        setLoading(false);
        return;
      }
      try {
        if (!user.savedListings || user.savedListings.length === 0) {
          setListings([]);
          setLoading(false);
          return;
        }
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .in('id', user.savedListings);
        
        if (error) throw error;
        if (data) setListings(data);
      } catch (err) {
        console.error("Error fetching saved listings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [user.savedListings]);

  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      <div className="p-6 pt-12">
        <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Saved Listings</h2>
        <p className="text-gray-500 font-bold">Your favorite rooms in one place</p>
      </div>

      <div className="px-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-64 bg-gray-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-12 h-12 text-gray-300" />
            </div>
            <h3 className="text-xl font-black text-gray-900">No saved listings</h3>
            <p className="text-gray-500 mt-2 font-medium max-w-[200px]">Tap the heart icon on any room to save it here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {listings.map((listing) => (
              <motion.div 
                key={listing.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectListing(listing)}
              >
                <Card className="relative">
                  <img 
                    src={listing.images[0]} 
                    alt={listing.title}
                    className="w-full h-48 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(listing.id);
                    }}
                    className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-sm"
                  >
                    <Heart className="w-5 h-5 text-brand fill-brand" />
                  </button>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="font-black text-gray-900 text-lg">{listing.title}</h5>
                        <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{listing.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-brand">₹{listing.price}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Per Month</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ReviewForm = ({ listingId, user, onReviewAdded }: { listingId: string, user: User, onReviewAdded: () => void }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!comment) return;
    if (!isSupabaseConfigured) {
      alert("Database not configured. Cannot submit review.");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from('reviews')
      .insert({
        listing_id: listingId,
        user_id: user.id,
        user_name: user.name || "Anonymous",
        rating,
        comment,
        is_verified_resident: true,
        status: 'pending'
      });
    
    setLoading(false);
    if (!error) {
      setComment("");
      setSubmitted(true);
      onReviewAdded();
    } else {
      alert(error.message);
    }
  };

  if (submitted) {
    return (
      <div className="mt-6 p-6 bg-green-50 rounded-3xl border border-green-100 text-center">
        <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
        <p className="text-sm font-black text-green-900">Review Submitted!</p>
        <p className="text-xs text-green-700 mt-1 font-medium">Your review is pending moderation and will be visible shortly.</p>
      </div>
    );
  }

  return (
    <div className="mt-6 p-6 bg-gray-50 rounded-3xl border border-gray-100">
      <h5 className="font-black text-gray-900 mb-4">Rate your stay</h5>
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} onClick={() => setRating(s)}>
            <Star className={cn("w-8 h-8 transition-all", s <= rating ? "text-yellow-500 fill-yellow-500 scale-110" : "text-gray-300")} />
          </button>
        ))}
      </div>
      <textarea
        className="w-full p-4 rounded-2xl border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-brand/20 focus:border-brand outline-none transition-all bg-white"
        placeholder="Share your experience..."
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button 
        className="w-full mt-4 py-3" 
        onClick={handleSubmit}
        disabled={loading || !comment}
      >
        {loading ? "Submitting..." : "Submit Review"}
      </Button>
    </div>
  );
};

const AdminScreen = ({ user, onBack, socket }: { user: User, onBack: () => void, socket: any }) => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

    const fetchReviews = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        if (data) setReviews(data);
      } catch (err) {
        console.error("Error fetching reviews:", err);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleModerate = async (id: string, status: string, userId: string) => {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase
      .from('reviews')
      .update({ status })
      .eq('id', id);
    
    if (!error) {
      if (socket && userId) {
        socket.emit("trigger_notification", {
          userId,
          type: "status_update",
          title: "Review Status Updated",
          body: `Your review has been ${status}`
        });
      }
      fetchReviews();
    } else {
      alert(error.message);
    }
  };

  return (
    <div className="p-6 pb-24 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 bg-white rounded-xl border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-900" />
        </button>
        <h2 className="text-2xl font-black text-gray-900">Review Moderation</h2>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-3xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="p-4 bg-white border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-black text-gray-900 text-sm">{review.userName}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Listing ID: {review.listingId}</p>
                </div>
                <Badge 
                  variant={review.status === "approved" ? "success" : review.status === "rejected" ? "danger" : "warning"}
                  className="text-[8px]"
                >
                  {review.status}
                </Badge>
              </div>
              <div className="flex items-center gap-0.5 mb-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={cn("w-3 h-3", s <= review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300")} />
                ))}
              </div>
              <p className="text-xs text-gray-600 font-medium mb-4">{review.comment}</p>
              
              {review.status === "pending" && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleModerate(review.id, "approved", review.user_id)}
                    className="flex-1 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-green-100 transition-colors"
                  >
                    <ShieldCheck className="w-3 h-3" /> Approve
                  </button>
                  <button 
                    onClick={() => handleModerate(review.id, "rejected", review.user_id)}
                    className="flex-1 py-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-3 h-3" /> Reject
                  </button>
                </div>
              )}
            </Card>
          ))}
          {reviews.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-400 font-bold italic">No reviews found for moderation.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ListingDetailsScreen = ({ listing, user, onBack, onBook, onToggleSave, onChat }: { listing: Listing, user: User, onBack: () => void, onBook: (data: { moveInDate: string, depositAmount: number }) => void, onToggleSave: (id: string) => void, onChat: (ownerId: string) => void }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [moveInDate, setMoveInDate] = useState("");
  const [depositAmount, setDepositAmount] = useState(listing.price); // Default to one month's rent

  const fetchReviews = async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('listing_id', listing.id)
        .eq('status', 'approved')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      if (data) {
        setReviews(data.map((r: any) => ({
          id: r.id,
          listingId: r.listing_id,
          userId: r.user_id,
          userName: r.user_name,
          rating: r.rating,
          comment: r.comment,
          isVerifiedResident: r.is_verified_resident,
          createdAt: r.created_at
        })));
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [listing.id]);

  const handleNextStep = () => {
    if (bookingStep === 1 && !moveInDate) {
      alert("Please select a move-in date");
      return;
    }
    setBookingStep(prev => prev + 1);
  };

  const handleBooking = () => {
    onBook({ moveInDate, depositAmount });
  };

  return (
    <div className="pb-24 bg-white min-h-screen relative">
      <AnimatePresence>
        {showBookingForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-white z-50 flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <button 
                onClick={() => {
                  if (bookingStep > 1) setBookingStep(p => p - 1);
                  else setShowBookingForm(false);
                }}
                className="p-2 bg-gray-50 rounded-xl"
              >
                <ArrowLeft className="w-5 h-5 text-gray-900" />
              </button>
              <h3 className="text-xl font-black text-gray-900">
                {bookingStep === 1 ? "Move-in Date" : "Deposit & Summary"}
              </h3>
              <div className="w-10" /> {/* Spacer */}
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="flex gap-2 mb-8">
                {[1, 2].map(i => (
                  <div 
                    key={i} 
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-all",
                      i <= bookingStep ? "bg-brand" : "bg-gray-100"
                    )} 
                  />
                ))}
              </div>

              {bookingStep === 1 ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-10 h-10 text-brand" />
                    </div>
                    <h4 className="text-2xl font-black text-gray-900">When will you move in?</h4>
                    <p className="text-gray-500 font-medium mt-2">Select your preferred start date</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Move-in Date</label>
                    <input 
                      type="date" 
                      className="w-full p-5 bg-gray-50 border border-gray-100 rounded-3xl font-black text-lg outline-none focus:ring-2 focus:ring-brand transition-all"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-gray-50 rounded-[32px] border border-gray-100 mb-8">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Security Deposit</h4>
                    <div className="flex items-end justify-between mb-4">
                      <div className="space-y-1">
                        <p className="text-3xl font-black text-gray-900">₹{depositAmount}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Refundable Deposit</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setDepositAmount(listing.price)} 
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all",
                            depositAmount === listing.price ? "bg-brand text-white" : "bg-white text-gray-500 shadow-sm"
                          )}
                        >
                          1 Month
                        </button>
                        <button 
                          onClick={() => setDepositAmount(listing.price * 2)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all",
                            depositAmount === listing.price * 2 ? "bg-brand text-white" : "bg-white text-gray-500 shadow-sm"
                          )}
                        >
                          2 Months
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-900 text-white rounded-[32px] shadow-xl shadow-black/20">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Booking Summary</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-bold text-xs uppercase">Property</span>
                        <span className="font-black text-sm">{listing.title}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-bold text-xs uppercase">Move-in Date</span>
                        <span className="font-black text-sm">{new Date(moveInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                      <div className="flex justify-between items-center text-brand">
                        <span className="font-bold text-xs uppercase">Monthly Rent</span>
                        <span className="font-black text-sm">₹{listing.price}</span>
                      </div>
                      <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                        <span className="font-bold text-xs uppercase">Total to Pay Now</span>
                        <span className="text-2xl font-black text-white">₹{depositAmount}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100">
              <Button 
                className="w-full py-5 shadow-xl shadow-brand/20" 
                onClick={bookingStep === 1 ? handleNextStep : handleBooking}
              >
                {bookingStep === 1 ? "Review Summary" : "Confirm & Pay Deposit"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative h-80">
        <img 
          src={listing.images[0]} 
          alt={listing.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
          <button onClick={onBack} className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-lg active:scale-90 transition-all">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </button>
          <button 
            onClick={() => onToggleSave(listing.id)}
            className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-lg active:scale-90 transition-all"
          >
            <Heart className={cn("w-6 h-6", user.savedListings?.includes(listing.id) ? "text-brand fill-brand" : "text-gray-900")} />
          </button>
        </div>
      </div>

      <div className="p-6 -mt-8 bg-white rounded-t-[40px] relative z-10 shadow-2xl shadow-gray-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <Badge variant="warning" className="mb-2">Verified Owner</Badge>
            <h2 className="text-2xl font-black text-gray-900">{listing.title}</h2>
            <div className="flex items-center gap-1 text-gray-500 mt-1">
              <MapPin className="w-4 h-4" />
              <span className="font-medium">{listing.location}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-brand">₹{listing.price}</p>
            <p className="text-xs font-bold text-gray-400 uppercase">Per Month</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-gray-50 rounded-2xl flex items-center gap-3 border border-gray-100">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400">Rating</p>
              <p className="text-sm font-black text-gray-900">{listing.rating || "N/A"} ({listing.reviewCount || 0})</p>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-2xl flex items-center gap-3 border border-gray-100">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400">Safety</p>
              <p className="text-sm font-black text-gray-900">High</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h4 className="text-lg font-black text-gray-900 mb-4">Amenities</h4>
          <div className="grid grid-cols-3 gap-4">
            {[
              { name: "WiFi", icon: Wifi },
              { name: "AC", icon: Zap },
              { name: "Food", icon: Utensils },
              { name: "Security", icon: Shield },
              { name: "Laundry", icon: CheckCircle2 },
              { name: "Parking", icon: Home },
            ].map((a) => (
              <div key={a.name} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100">
                  <a.icon className="w-6 h-6 text-gray-600" />
                </div>
                <p className="text-[10px] font-bold text-gray-500">{a.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h4 className="text-lg font-black text-gray-900 mb-4">About Property</h4>
          <p className="text-gray-600 leading-relaxed font-medium">
            This premium property is located in the heart of the city, close to major universities and business hubs. We offer fully furnished rooms with all modern amenities included in the price.
          </p>
        </div>

        <div className="p-4 bg-brand/5 rounded-3xl flex items-center justify-between border border-brand/10 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
              <UserIcon className="w-6 h-6 text-brand" />
            </div>
            <div>
              <p className="text-xs font-bold text-brand/60 uppercase">Owner</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-black text-gray-900">Rajesh Kumar</p>
                {listing.ownerRating && (
                  <div className="flex items-center gap-0.5 bg-white px-1.5 py-0.5 rounded-lg shadow-sm border border-gray-100">
                    <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-[10px] font-black text-gray-900">{listing.ownerRating}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-brand">
              <Phone className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onChat(listing.ownerId)}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-brand"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mb-8">
          <h4 className="text-lg font-black text-gray-900 mb-4">User Reviews</h4>
          <div className="space-y-4">
            {reviews.length > 0 ? reviews.map((review) => (
              <div key={review.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <p className="font-black text-gray-900 text-sm">{review.userName}</p>
                    {review.isVerifiedResident && (
                      <Badge className="bg-green-50 text-green-600 border-green-100 text-[8px] flex items-center gap-1">
                        <ShieldCheck className="w-2 h-2" /> Verified Resident
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={cn("w-3 h-3", s <= review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300")} />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-600 font-medium leading-relaxed">{review.comment}</p>
              </div>
            )) : (
              <p className="text-gray-400 text-sm font-medium italic">No reviews yet. Be the first to review!</p>
            )}
          </div>

          {/* Only show review form if user has a booking for this listing */}
          <ReviewFormWrapper listingId={listing.id} user={user} onReviewAdded={fetchReviews} />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex gap-4 z-20">
        <Button variant="outline" className="flex-1 py-4">Make Offer</Button>
        <Button className="flex-[2] py-4 shadow-xl shadow-brand/20" onClick={() => setShowBookingForm(true)}>Book Now</Button>
      </div>
    </div>
  );
};

const ReviewFormWrapper = ({ listingId, user, onReviewAdded }: { listingId: string, user: User, onReviewAdded: () => void }) => {
  const [hasBooking, setHasBooking] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkBooking = async () => {
      if (!isSupabaseConfigured) {
        setChecking(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select('id')
          .eq('user_id', user.id)
          .eq('listing_id', listingId)
          .limit(1);
        
        if (error) throw error;
        setHasBooking(data && data.length > 0 ? true : false);
      } catch (err) {
        console.error("Error checking booking:", err);
      } finally {
        setChecking(false);
      }
    };
    checkBooking();
  }, [listingId, user.id]);

  if (checking) return null;
  if (!hasBooking) return (
    <div className="mt-6 p-6 bg-blue-50 rounded-3xl border border-blue-100">
      <p className="text-xs font-bold text-blue-800 text-center">Only guests who have booked this property can leave a review.</p>
    </div>
  );

  return <ReviewForm listingId={listingId} user={user} onReviewAdded={onReviewAdded} />;
};

const BookingSuccessScreen = ({ onHome }: { onHome: () => void }) => {
  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center p-6 z-50">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mb-8"
      >
        <CheckCircle2 className="w-16 h-16 text-green-600" />
      </motion.div>
      <h2 className="text-3xl font-black text-gray-900 text-center">Booking Confirmed!</h2>
      <p className="text-gray-500 text-center mt-4 font-medium">
        Your room has been successfully booked. The owner will contact you shortly for move-in details.
      </p>
      <Button className="w-full mt-12 py-4 shadow-xl shadow-brand/20" onClick={onHome}>Go to My Bookings</Button>
    </div>
  );
};

const MyBookingsScreen = ({ user, onBack, onReview, onUpdateStatus }: { user: User, onBack: () => void, onReview: (listingId: string) => void, onUpdateStatus: (id: string, status: "cancelled" | "completed") => Promise<void> }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    if (!isSupabaseConfigured) {
      setBookings([
        {
          id: "mock-book-1",
          listingId: "1",
          userId: user.id,
          listingTitle: "Modern 1BHK in Indiranagar",
          listingImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800",
          price: 18000,
          moveInDate: "2024-06-01",
          depositAmount: 36000,
          status: "confirmed",
          createdAt: new Date().toISOString()
        }
      ]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      if (data) {
        // Map snake_case to camelCase
        const mappedBookings = data.map((b: any) => ({
          id: b.id,
          listingId: b.listing_id,
          userId: b.user_id,
          listingTitle: b.listing_title,
          listingImage: b.listing_image,
          price: b.price,
          moveInDate: b.move_in_date,
          depositAmount: b.deposit_amount,
          status: b.status,
          createdAt: b.created_at
        }));
        setBookings(mappedBookings);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user.id]);

  const handleStatusUpdate = async (id: string, status: "cancelled" | "completed") => {
    const message = status === "cancelled" 
      ? "Are you sure you want to cancel this booking?" 
      : "Mark this booking as completed?";
    
    if (confirm(message)) {
      await onUpdateStatus(id, status);
      fetchBookings(); // Refresh list
    }
  };

  return (
    <div className="p-6 pb-24 bg-white min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 bg-gray-50 rounded-xl border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-900" />
        </button>
        <h2 className="text-2xl font-black text-gray-900">My Bookings</h2>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="h-32 bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="p-4 border border-gray-100 bg-white">
              <div className="flex gap-4 mb-3">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                  <img src={booking.listingImage} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-black text-gray-900 text-sm line-clamp-1">{booking.listingTitle}</h3>
                      <Badge 
                        variant={
                          booking.status === 'confirmed' || booking.status === 'completed' ? 'success' : 
                          booking.status === 'cancelled' ? 'danger' : 'warning'
                        } 
                        className="text-[8px] uppercase font-black"
                      >
                        {booking.status}
                      </Badge>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Booked on {new Date(booking.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Rent</p>
                      <p className="text-sm font-black text-brand">₹{booking.price}</p>
                    </div>
                    {booking.moveInDate && (
                      <div className="text-right">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Move-in</p>
                        <p className="text-sm font-black text-gray-900">{new Date(booking.moveInDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {booking.depositAmount && (
                <div className="pt-3 border-t border-gray-50 flex justify-between items-center bg-gray-50/50 -mx-4 px-4 py-2 mt-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Deposit Paid</p>
                  <p className="text-sm font-black text-gray-900">₹{booking.depositAmount}</p>
                </div>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2">
                {booking.status === 'pending' || booking.status === 'confirmed' ? (
                  <>
                    <Button 
                      variant="outline" 
                      className="py-2 text-[10px] border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200"
                      onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                    >
                      Cancel Booking
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="py-2 text-[10px]"
                      onClick={() => handleStatusUpdate(booking.id, "completed")}
                    >
                      Mark Completed
                    </Button>
                  </>
                ) : booking.status === 'completed' ? (
                  <>
                    <Button 
                      variant="outline" 
                      className="py-2 text-[10px]"
                      onClick={() => onReview(booking.listingId)}
                    >
                      Rate & Review
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="py-2 text-[10px]"
                    >
                      Book Again
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="outline" 
                    className="col-span-2 py-2 text-[10px]"
                    onClick={onBack}
                  >
                    Cancelled - Explore Others
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Home className="w-10 h-10 text-gray-300" />
          </div>
          <p className="text-gray-500 font-bold">No bookings found</p>
          <Button className="mt-6" onClick={onBack}>Explore Rooms</Button>
        </div>
      )}
    </div>
  );
};

const ChatsScreen = ({ user, onSelectConversation }: { user: User, onSelectConversation: (conv: Conversation) => void }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConversations = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('conversations')
          .select('*')
          .contains('participant_ids', [user.id])
          .order('last_message_at', { ascending: false });
        
        if (error) throw error;
        
        if (data) {
          const enrichedConversations = await Promise.all(data.map(async (conv) => {
            const otherId = conv.participant_ids.find((id: string) => id !== user.id);
            const { data: otherProfile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', otherId)
              .single();
            
            return {
              ...conv,
              otherParticipant: otherProfile as User
            };
          }));
          setConversations(enrichedConversations);
        }
      } catch (err) {
        console.error("Error fetching conversations:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [user.id]);

  return (
    <div className="p-6 pb-24 bg-white min-h-screen">
      <h2 className="text-2xl font-black text-gray-900 mb-8">Messages</h2>
      
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-50 rounded-2xl animate-pulse" />)}
        </div>
      ) : conversations.length > 0 ? (
        <div className="space-y-4">
          {conversations.map((conv) => (
            <button 
              key={conv.id}
              onClick={() => onSelectConversation(conv)}
              className="w-full flex items-center gap-4 p-4 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-gray-100 transition-all text-left"
            >
              <div className="w-12 h-12 bg-brand/10 rounded-2xl flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-brand" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <p className="font-black text-gray-900 truncate">{conv.otherParticipant?.name || "User"}</p>
                  <p className="text-[10px] font-bold text-gray-400">
                    {conv.last_message_at ? new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                  </p>
                </div>
                <p className="text-xs text-gray-500 truncate font-medium">{conv.last_message || "Start a conversation"}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-400 font-bold italic">No messages yet.</p>
        </div>
      )}
    </div>
  );
};

const ChatDetailScreen = ({ user, conversation, onBack, socket }: { user: User, conversation: Conversation, onBack: () => void, socket: any }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', conversation.id)
          .order('created_at', { ascending: true });
        
        if (error) throw error;
        if (data) setMessages(data);
      } catch (err) {
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();

    // Join socket room
    if (socket) {
      socket.emit("join_room", conversation.id);
      socket.on("receive_message", (msg: any) => {
        if (msg.conversation_id === conversation.id) {
          setMessages(prev => [...prev, msg]);
        }
      });
    }

    return () => {
      if (socket) socket.off("receive_message");
    };
  }, [conversation.id, socket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    if (!isSupabaseConfigured) return;

    const msgData = {
      conversation_id: conversation.id,
      sender_id: user.id,
      text: newMessage.trim(),
    };

    const { data, error } = await supabase
      .from('messages')
      .insert(msgData)
      .select()
      .single();

    if (data) {
      // Update conversation last message
      await supabase
        .from('conversations')
        .update({ 
          last_message: newMessage.trim(),
          last_message_at: new Date().toISOString()
        })
        .eq('id', conversation.id);

      // Emit via socket
      if (socket) {
        socket.emit("send_message", {
          ...data,
          roomId: conversation.id,
          recipientId: conversation.participant_ids.find(id => id !== user.id),
          senderName: user.name
        });
      }
      setNewMessage("");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <button onClick={onBack} className="p-2 bg-gray-50 rounded-xl border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-900" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-brand" />
          </div>
          <div>
            <p className="font-black text-gray-900 text-sm">{conversation.otherParticipant?.name || "User"}</p>
            <p className="text-[10px] font-bold text-green-500 uppercase tracking-wider">Online</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id}
              className={cn(
                "max-w-[80%] p-4 rounded-3xl text-sm font-medium",
                msg.sender_id === user.id 
                  ? "ml-auto bg-brand text-white rounded-tr-none" 
                  : "bg-gray-100 text-gray-900 rounded-tl-none"
              )}
            >
              {msg.text}
              <p className={cn(
                "text-[8px] mt-1 font-bold uppercase tracking-widest",
                msg.sender_id === user.id ? "text-white/60 text-right" : "text-gray-400"
              )}>
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Type a message..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button 
            onClick={handleSendMessage}
            className="p-3 bg-brand text-white rounded-2xl shadow-lg shadow-brand/20 active:scale-90 transition-all"
          >
            <Zap className="w-5 h-5 fill-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

const MapScreen = ({ onSelectListing, onBack }: { onSelectListing: (l: Listing) => void, onBack: () => void }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [viewport, setViewport] = useState({
    latitude: 22.7196, // Indore coordinates
    longitude: 75.8577,
    zoom: 12,
    pitch: 45,
    bearing: 0
  });
  const [selectedPin, setSelectedPin] = useState<Listing | null>(null);
  const mapboxToken = (import.meta as any).env.VITE_MAPBOX_ACCESS_TOKEN;

  useEffect(() => {
    const fetchListings = async () => {
      if (!isSupabaseConfigured) return;
      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'approved');
        
        if (data) {
          setListings(data.map((l: any) => ({
            ...l,
            images: l.images || [],
            amenities: l.amenities || [],
            ownerId: l.owner_id,
            reviewCount: l.review_count,
            ownerRating: l.owner_rating,
            ownerReviewCount: l.owner_review_count
          })));
        }
      } catch (err) {
        console.error("Error fetching listings for map:", err);
      }
    };
    fetchListings();
  }, []);

  if (!mapboxToken) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 text-center bg-gray-50">
        <MapIcon className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="text-xl font-black text-gray-900 mb-2">Mapbox Token Missing</h3>
        <p className="text-gray-500 text-sm mb-6">Please add VITE_MAPBOX_ACCESS_TOKEN to your environment variables to enable the 3D interactive map.</p>
        <button onClick={onBack} className="px-6 py-3 bg-brand text-white rounded-2xl font-black uppercase text-xs tracking-wider">Go Back</button>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full bg-gray-100">
      <div className="absolute top-6 left-6 z-20">
        <button onClick={onBack} className="p-3 bg-white rounded-2xl shadow-xl border border-gray-100 active:scale-90 transition-all">
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </button>
      </div>

      <Map
        {...viewport}
        onMove={evt => setViewport(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/streets-v11"
        mapboxAccessToken={mapboxToken}
        terrain={{ source: 'mapbox-dem', exaggeration: 1.5 }}
      >
        <NavigationControl position="bottom-right" />
        <FullscreenControl position="top-right" />

        {listings.map((listing) => (
          listing.latitude && listing.longitude && (
            <Marker 
              key={listing.id} 
              latitude={listing.latitude} 
              longitude={listing.longitude}
              onClick={e => {
                e.originalEvent.stopPropagation();
                setSelectedPin(listing);
              }}
            >
              <div className="cursor-pointer group">
                <div className="bg-brand text-white px-3 py-1.5 rounded-full text-[10px] font-black shadow-lg shadow-brand/30 group-hover:scale-110 transition-all border-2 border-white">
                  ₹{listing.price}
                </div>
                <div className="w-0.5 h-2 bg-brand mx-auto" />
              </div>
            </Marker>
          )
        ))}

        {selectedPin && (
          <Popup
            latitude={selectedPin.latitude!}
            longitude={selectedPin.longitude!}
            onClose={() => setSelectedPin(null)}
            closeButton={false}
            anchor="bottom"
            className="z-30"
          >
            <div 
              className="w-48 bg-white rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
              onClick={() => onSelectListing(selectedPin)}
            >
              <img 
                src={selectedPin.images[0]} 
                alt={selectedPin.title} 
                className="w-full h-24 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-3">
                <h4 className="font-black text-gray-900 text-xs truncate">{selectedPin.title}</h4>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-brand font-black text-xs">₹{selectedPin.price}</p>
                  <div className="flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-[10px] font-black text-gray-900">{selectedPin.rating || "New"}</span>
                  </div>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Floating List Toggle */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl shadow-black/30 font-black uppercase text-xs tracking-wider active:scale-95 transition-all"
        >
          <LayoutDashboard className="w-4 h-4" />
          Show List
        </button>
      </div>
    </div>
  );
};

const FilterModal = ({ isOpen, onClose, filters, onApply }: { isOpen: boolean, onClose: () => void, filters: FilterState, onApply: (f: FilterState) => void }) => {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  if (!isOpen) return null;

  const amenitiesList = ["Wifi", "AC", "Laundry", "Parking", "Kitchen", "Security"];
  const typesList = ["All", "PG", "Flat", "Hostel", "Studio"];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="bg-white w-full max-w-md rounded-t-[40px] p-8 pb-12 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-gray-900">Filters</h3>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-8 overflow-y-auto max-h-[70vh] no-scrollbar">
          {/* Price Range */}
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4">Price Range (₹)</h4>
            <div className="flex gap-4">
              <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 mb-1 uppercase">Min</p>
                <input 
                  type="number" 
                  className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl font-bold text-sm"
                  value={localFilters.minPrice}
                  onChange={(e) => setLocalFilters({...localFilters, minPrice: parseInt(e.target.value) || 0})}
                />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 mb-1 uppercase">Max</p>
                <input 
                  type="number" 
                  className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl font-bold text-sm"
                  value={localFilters.maxPrice}
                  onChange={(e) => setLocalFilters({...localFilters, maxPrice: parseInt(e.target.value) || 0})}
                />
              </div>
            </div>
          </div>

          {/* Property Type */}
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4">Property Type</h4>
            <div className="flex flex-wrap gap-2">
              {typesList.map(type => (
                <button
                  key={type}
                  onClick={() => setLocalFilters({...localFilters, type})}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-black transition-all",
                    localFilters.type === type ? "bg-brand text-white" : "bg-gray-50 text-gray-500 border border-gray-100"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4">Amenities</h4>
            <div className="flex flex-wrap gap-2">
              {amenitiesList.map(amenity => (
                <button
                  key={amenity}
                  onClick={() => {
                    const newAmenities = localFilters.amenities.includes(amenity)
                      ? localFilters.amenities.filter(a => a !== amenity)
                      : [...localFilters.amenities, amenity];
                    setLocalFilters({...localFilters, amenities: newAmenities});
                  }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-black transition-all",
                    localFilters.amenities.includes(amenity) ? "bg-brand text-white" : "bg-gray-50 text-gray-500 border border-gray-100"
                  )}
                >
                  {amenity}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4">Location</h4>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Enter city or area"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
                value={localFilters.location}
                onChange={(e) => setLocalFilters({...localFilters, location: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="mt-10 flex gap-4">
          <button 
            onClick={() => setLocalFilters({ minPrice: 0, maxPrice: 50000, amenities: [], location: "", type: "All" })}
            className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-sm uppercase tracking-wider"
          >
            Reset
          </button>
          <button 
            onClick={() => onApply(localFilters)}
            className="flex-[2] py-4 bg-brand text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-xl shadow-brand/20"
          >
            Apply Filters
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const ProfileScreen = ({ user, onLogout, onSwitchMode, onNavigate, onTabChange }: { user: User, onLogout: () => void, onSwitchMode: () => void, onNavigate: (screen: string) => void, onTabChange: (tab: string) => void }) => {
  return (
    <div className="p-6 pb-24 bg-white">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-20 h-20 bg-brand/10 rounded-3xl flex items-center justify-center">
          <UserIcon className="w-10 h-10 text-brand" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900">{user.name || "Guest User"}</h2>
          <p className="text-gray-500 font-medium">{user.mobile}</p>
          <Badge variant="success" className="mt-1">Verified Profile</Badge>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={() => onNavigate('bookings')}
          className="w-full p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Home className="w-5 h-5 text-gray-600" />
            <span className="font-black text-gray-700">My Bookings</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
        <button 
          onClick={() => onTabChange('wishlist')}
          className="w-full p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-5 h-5 text-gray-600" />
            <span className="font-black text-gray-700">Wishlist</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
        <button className="w-full p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-gray-600" />
            <span className="font-black text-gray-700">Chats</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        {user.role === 'admin' && (
          <button 
            onClick={() => onNavigate('admin')}
            className="w-full p-4 bg-brand/5 rounded-2xl flex items-center justify-between border border-brand/10"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-brand" />
              <span className="font-black text-brand">Admin: Moderation</span>
            </div>
            <ChevronRight className="w-5 h-5 text-brand/40" />
          </button>
        )}
      </div>

      <div className="mt-10">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 text-white shadow-xl">
          <h3 className="text-xl font-black">Become a Partner</h3>
          <p className="text-gray-400 mt-2 text-sm font-medium">List your property and start earning today with StayEase.</p>
          <Button className="mt-6 w-full bg-white text-gray-900 hover:bg-gray-100 border-none" onClick={onSwitchMode}>
            Switch to Owner Mode
          </Button>
        </div>
      </div>

      <button className="w-full mt-10 text-red-600 font-black py-4" onClick={onLogout}>
        Logout
      </button>
    </div>
  );
};

const NotificationsScreen = ({ notifications, onBack, onMarkAsRead, onMarkAllRead, onClearAll }: { notifications: AppNotification[], onBack: () => void, onMarkAsRead: (id: string) => void, onMarkAllRead: () => void, onClearAll: () => void }) => {
  return (
    <div className="p-6 pb-24 bg-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-gray-50 rounded-xl border border-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-900" />
          </button>
          <h2 className="text-2xl font-black text-gray-900">Notifications</h2>
        </div>
        <div className="flex gap-4">
          {notifications.some(n => !n.read) && (
            <button 
              onClick={onMarkAllRead}
              className="text-xs font-black text-brand uppercase tracking-wider"
            >
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button 
              onClick={onClearAll}
              className="text-xs font-black text-red-600 uppercase tracking-wider"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => onMarkAsRead(n.id)}
              className={cn(
                "p-4 rounded-3xl border transition-all cursor-pointer",
                n.read ? "bg-white border-gray-100" : "bg-brand/5 border-brand/10 shadow-sm"
              )}
            >
              <div className="flex gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                  n.type === 'message' ? "bg-blue-50 text-blue-600" : 
                  n.type === 'booking' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                )}>
                  {n.type === 'message' ? <MessageSquare className="w-6 h-6" /> : 
                   n.type === 'booking' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-black text-gray-900 text-sm">{n.title}</h4>
                    {!n.read && <div className="w-2 h-2 bg-brand rounded-full" />}
                  </div>
                  <p className="text-xs text-gray-600 font-medium leading-relaxed">{n.body}</p>
                  <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-gray-300" />
            </div>
            <p className="text-gray-500 font-bold">No notifications yet</p>
            <p className="text-xs text-gray-400 mt-1">We'll notify you about bookings and messages.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AddListingForm = ({ user, onBack, onSuccess }: { user: User, onBack: () => void, onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PG",
    price: "",
    location: "",
    latitude: "",
    longitude: "",
    amenities: [] as string[]
  });
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const amenitiesList = ["Wifi", "AC", "Laundry", "Parking", "Kitchen", "Security", "Food", "Power Backup"];
  const typesList = ["PG", "Flat", "Hostel", "Studio"];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setUploading(true);
    // In a real app, you'd upload to Supabase Storage
    // For this demo, we'll convert to Base64 to simulate an upload
    const newImages = [...images];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        if (i === files.length - 1) {
          setImages(newImages);
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.location) {
      alert("Please fill in all required fields");
      return;
    }

    if (!isSupabaseConfigured) {
      alert("Database not configured. Cannot add listing.");
      return;
    }

    setLoading(true);
    const { error } = await supabase
      .from('listings')
      .insert({
        title: formData.title,
        description: formData.description,
        type: formData.type,
        price: parseFloat(formData.price),
        location: formData.location,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        images: images.length > 0 ? images : ["https://picsum.photos/seed/room/800/600"], // Fallback
        amenities: formData.amenities,
        owner_id: user.id,
        status: 'pending' // New listings require admin approval
      });

    setLoading(false);
    if (!error) {
      onSuccess();
    } else {
      alert(error.message);
    }
  };

  return (
    <div className="p-6 pb-24 bg-white min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 bg-gray-50 rounded-xl border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-900" />
        </button>
        <h2 className="text-2xl font-black text-gray-900">Add New Listing</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Property Title *</label>
            <input 
              type="text" 
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
              placeholder="e.g. Luxury PG for Boys"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Description</label>
            <textarea 
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand h-32 resize-none"
              placeholder="Tell us more about the property..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Property Type *</label>
              <select 
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand appearance-none"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                {typesList.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Monthly Rent (₹) *</label>
              <input 
                type="number" 
                required
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Location *</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
                placeholder="e.g. Vijay Nagar, Indore"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Latitude</label>
              <input 
                type="number" 
                step="any"
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
                placeholder="22.7196"
                value={formData.latitude}
                onChange={(e) => setFormData({...formData, latitude: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Longitude</label>
              <input 
                type="number" 
                step="any"
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-brand"
                placeholder="75.8577"
                value={formData.longitude}
                onChange={(e) => setFormData({...formData, longitude: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {amenitiesList.map(amenity => (
              <button
                key={amenity}
                type="button"
                onClick={() => {
                  const newAmenities = formData.amenities.includes(amenity)
                    ? formData.amenities.filter(a => a !== amenity)
                    : [...formData.amenities, amenity];
                  setFormData({...formData, amenities: newAmenities});
                }}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black transition-all",
                  formData.amenities.includes(amenity) ? "bg-brand text-white" : "bg-gray-50 text-gray-500 border border-gray-100"
                )}
              >
                {amenity}
              </button>
            ))}
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Property Images</label>
          <div className="grid grid-cols-3 gap-3">
            {images.map((img, idx) => (
              <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group">
                <img src={img} alt="Property" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <button 
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
              <Camera className="w-6 h-6 text-gray-400 mb-1" />
              <span className="text-[10px] font-bold text-gray-400 uppercase">Add Photo</span>
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
              />
            </label>
          </div>
          {uploading && <p className="text-[10px] font-bold text-brand mt-2 animate-pulse">Processing images...</p>}
        </div>

        <button 
          type="submit"
          disabled={loading || uploading}
          className="w-full py-5 bg-brand text-white rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-brand/20 active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? "Submitting..." : "List Property"}
        </button>
      </form>
    </div>
  );
};

const OwnerDashboard = ({ user, onSwitchMode }: { user: User, onSwitchMode: () => void }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [ownerReviews, setOwnerReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeOwnerTab, setActiveOwnerTab] = useState<"listings" | "bookings">("listings");
  const [managedBookings, setManagedBookings] = useState<any[]>([]);

  const fetchData = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: lData, error: lError } = await supabase
        .from('listings')
        .select('*')
        .eq('owner_id', user.id);
      
      if (lError) throw lError;
      
      if (lData) {
        setListings(lData);
        
        const listingIds = lData.map(l => l.id);
        if (listingIds.length > 0) {
          // Fetch reviews
          const { data: rData, error: rError } = await supabase
            .from('reviews')
            .select('*, listings(title)')
            .in('listing_id', listingIds)
            .order('created_at', { ascending: false });
          
          if (rData) {
            setOwnerReviews(rData.map((r: any) => ({
              ...r,
              listingTitle: r.listings?.title
            })));
          }

          // Fetch bookings for these listings
          const { data: bData, error: bError } = await supabase
            .from('bookings')
            .select('*, profiles(name, mobile)')
            .in('listing_id', listingIds)
            .order('created_at', { ascending: false });
          
          if (bData) {
            setManagedBookings(bData.map((b: any) => ({
              ...b,
              userName: b.profiles?.name,
              userMobile: b.profiles?.mobile
            })));
          }
        }
      }
    } catch (err) {
      console.error("Error fetching owner data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id);
    
    if (!error) fetchData();
    else alert(error.message);
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  if (showAddForm) {
    return (
      <AddListingForm 
        user={user} 
        onBack={() => setShowAddForm(false)} 
        onSuccess={() => {
          setShowAddForm(false);
          fetchData();
        }} 
      />
    );
  }

  return (
    <div className="p-6 pb-24 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black text-gray-900">Owner Dashboard</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddForm(true)}
            className="p-2 bg-brand text-white rounded-xl shadow-lg shadow-brand/20"
          >
            <PlusCircle className="w-5 h-5" />
          </button>
          <button onClick={onSwitchMode} className="text-brand font-bold text-sm">Switch to User</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="p-4 bg-white">
          <p className="text-xs font-bold text-gray-400 uppercase">Total Earnings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">₹{listings.reduce((acc, l) => acc + (l.status === 'approved' ? l.price : 0), 0).toLocaleString()}</p>
          <p className="text-[10px] text-green-600 font-bold mt-1">+12% from last month</p>
        </Card>
        <Card className="p-4 bg-white">
          <p className="text-xs font-bold text-gray-400 uppercase">Active Listings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{listings.filter(l => l.status === 'approved').length.toString().padStart(2, '0')}</p>
          <p className="text-[10px] text-brand font-bold mt-1">{listings.filter(l => l.status === 'pending').length} pending approval</p>
        </Card>
      </div>

      {/* Owner Navigation Tabs */}
      <div className="flex gap-4 mb-8 bg-white p-1.5 rounded-2xl border border-gray-100">
        <button 
          onClick={() => setActiveOwnerTab("listings")}
          className={cn(
            "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
            activeOwnerTab === "listings" ? "bg-brand text-white shadow-lg shadow-brand/20" : "text-gray-400"
          )}
        >
          Your Listings
        </button>
        <button 
          onClick={() => setActiveOwnerTab("bookings")}
          className={cn(
            "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
            activeOwnerTab === "bookings" ? "bg-brand text-white shadow-lg shadow-brand/20" : "text-gray-400"
          )}
        >
          Manage Bookings
          {managedBookings.filter(b => b.status === 'pending').length > 0 && (
            <span className="ml-2 bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-full ring-2 ring-white">
              {managedBookings.filter(b => b.status === 'pending').length}
            </span>
          )}
        </button>
      </div>

      {activeOwnerTab === "listings" ? (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-black text-gray-900">Your Listings</h4>
          </div>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)}
            </div>
          ) : listings.length > 0 ? (
            <div className="space-y-4">
              {listings.map((l) => (
                <Card key={l.id} className="p-4 flex items-center justify-between hover:border-brand/30 transition-all cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl overflow-hidden">
                      <img src={l.images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h5 className="font-black text-gray-900 text-sm">{l.title}</h5>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-brand">₹{l.price}/mo</p>
                        {l.rating && (
                          <div className="flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                            <span className="text-[10px] font-black text-gray-900">{l.rating}</span>
                          </div>
                        )}
                      </div>
                      <Badge variant={l.status === "approved" ? "success" : "warning"} className="mt-1 text-[8px]">
                        {l.status}
                      </Badge>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand transition-colors" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 text-center border border-gray-100">
              <p className="text-gray-400 font-bold italic">No listings yet.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-black text-gray-900">Guest Bookings</h4>
          </div>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-32 bg-white rounded-3xl animate-pulse" />)}
            </div>
          ) : managedBookings.length > 0 ? (
            <div className="space-y-4">
              {managedBookings.map((b) => (
                <Card key={b.id} className="p-4 border-gray-100 bg-white">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h5 className="font-black text-gray-900 text-sm">{b.listing_title}</h5>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Guest: {b.userName}</p>
                    </div>
                    <Badge variant={b.status === 'confirmed' || b.status === 'completed' ? 'success' : b.status === 'cancelled' ? 'danger' : 'warning'} className="text-[8px]">
                      {b.status}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center bg-gray-50 -mx-4 px-4 py-2 my-2">
                    <div>
                      <p className="text-[8px] font-bold text-gray-400 uppercase">Rent</p>
                      <p className="text-xs font-black text-brand">₹{b.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-bold text-gray-400 uppercase">Move-in</p>
                      <p className="text-xs font-black text-gray-900">{new Date(b.move_in_date).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3">
                    {b.status === 'pending' && (
                      <>
                        <Button 
                          variant="secondary" 
                          className="flex-1 py-2 text-[10px]"
                          onClick={() => handleUpdateBookingStatus(b.id, 'confirmed')}
                        >
                          Confirm
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 py-2 text-[10px] text-red-600 border-red-100"
                          onClick={() => handleUpdateBookingStatus(b.id, 'cancelled')}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <Button 
                        variant="secondary" 
                        className="w-full py-2 text-[10px]"
                        onClick={() => handleUpdateBookingStatus(b.id, 'completed')}
                      >
                        Mark as Completed
                      </Button>
                    )}
                    {(b.status === 'completed' || b.status === 'cancelled') && (
                      <p className="w-full text-center text-[10px] font-bold text-gray-400 py-2">
                        Status Finalized
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 text-center border border-gray-100">
              <p className="text-gray-400 font-bold italic">No bookings received yet.</p>
            </div>
          )}
        </div>
      )}

      <div className="mb-8">
        <h4 className="text-lg font-black text-gray-900 mb-4">Property Performance</h4>
        <div className="bg-white rounded-3xl p-6 border border-gray-100 mb-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-black text-gray-700">Average Rating</p>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-lg font-black text-gray-900">
                {(listings.reduce((acc, l) => acc + (l.rating || 0), 0) / (listings.filter(l => l.rating).length || 1)).toFixed(1)}
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-400 font-medium">Based on {listings.reduce((acc, l) => acc + (l.reviewCount || 0), 0)} total reviews across all your properties.</p>
        </div>

        <h5 className="text-sm font-black text-gray-900 mb-4">Recent Reviews</h5>
        <div className="space-y-3">
          {ownerReviews.length > 0 ? ownerReviews.slice(0, 5).map((review) => (
            <div key={review.id} className="p-4 bg-white rounded-2xl border border-gray-100">
              <div className="flex justify-between items-start mb-1">
                <p className="text-[10px] font-black text-brand uppercase tracking-wider">{review.listingTitle}</p>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={cn("w-2 h-2", s <= review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300")} />
                  ))}
                </div>
              </div>
              <p className="text-xs font-black text-gray-900 mb-1">{review.userName}</p>
              <p className="text-[10px] text-gray-500 font-medium line-clamp-2 italic">"{review.comment}"</p>
            </div>
          )) : (
            <p className="text-gray-400 text-xs font-medium italic">No reviews received yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(MOCK_USER);
  const [activeTab, setActiveTab] = useState("home");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [mode, setMode] = useState<"user" | "owner">("user");
  const [currentScreen, setCurrentScreen] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const socketRef = useRef<any>(null);

  const handleStartChat = async (otherUserId: string) => {
    if (!user) return;
    if (!isSupabaseConfigured) {
      alert("Messaging is currently unavailable. Please configure Supabase first.");
      return;
    }
    
    // Check if conversation already exists
    const { data: existing } = await supabase
      .from('conversations')
      .select('*')
      .contains('participant_ids', [user.id, otherUserId])
      .limit(1);
    
    if (existing && existing.length > 0) {
      const conv = existing[0];
      // Enrich with other participant profile
      const { data: otherProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', otherUserId)
        .single();
      
      setSelectedConversation({
        ...conv,
        otherParticipant: otherProfile as User
      });
      setActiveTab("chats");
    } else {
      // Create new conversation
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
          participant_ids: [user.id, otherUserId]
        })
        .select()
        .single();
      
      if (newConv) {
        const { data: otherProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', otherUserId)
          .single();
        
        setSelectedConversation({
          ...newConv,
          otherParticipant: otherProfile as User
        });
        setActiveTab("chats");
      }
    }
  };

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      if (!isSupabaseConfigured) return;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (error) throw error;
          
          if (profile) {
            setUser({
              ...profile,
              savedListings: profile.saved_listings || []
            } as User);
          }
        }
      } catch (err) {
        console.error("Error checking session:", err);
      }
    };
    checkSession();

    // Listen for auth changes
    let subscription: any = null;
    if (isSupabaseConfigured) {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (profile) {
            setUser({
              ...profile,
              savedListings: profile.saved_listings || []
            } as User);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(MOCK_USER);
        }
      });
      subscription = data.subscription;
    }

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      // Connect to socket
      socketRef.current = io();
      
      socketRef.current.on("connect", () => {
        console.log("Connected to notification server");
        socketRef.current.emit("join_user_room", user.id);
      });

      socketRef.current.on("notification", (notification: AppNotification) => {
        setNotifications(prev => [notification, ...prev]);
        
        // Show browser notification if permitted
        if (Notification.permission === "granted") {
          new Notification(notification.title, {
            body: notification.body,
            icon: "/logo.png" // Assuming logo exists
          });
        }
      });

      // Request notification permission
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }

      return () => {
        if (socketRef.current) socketRef.current.disconnect();
      };
    }
  }, [user]);

  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;
  // Auth currently disabled as requested
  // if (!user) return <AuthScreen onLogin={setUser} />;

  const handleBook = async (bookingData: { moveInDate: string, depositAmount: number }) => {
    if (!user || !selectedListing) return;
    if (!isSupabaseConfigured) {
      alert("Database not configured. Cannot process booking.");
      return;
    }
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        listing_id: selectedListing.id,
        listing_title: selectedListing.title,
        listing_image: selectedListing.images[0],
        price: selectedListing.price,
        move_in_date: bookingData.moveInDate,
        deposit_amount: bookingData.depositAmount,
        status: 'pending'
      })
      .select()
      .single();

    if (!error) {
      // Notify owner via socket
      if (socketRef.current && selectedListing.ownerId) {
        socketRef.current.emit("trigger_notification", {
          userId: selectedListing.ownerId,
          type: "booking",
          title: "New Booking Request",
          body: `You have a new booking for ${selectedListing.title}`
        });
      }

      // Trigger Emails
      const triggerEmails = async () => {
        try {
          // Fetch owner's email
          const { data: ownerData } = await supabase
            .from('profiles')
            .select('email')
            .eq('id', selectedListing.ownerId)
            .single();
          
          if (ownerData?.email) {
            await fetch("/api/send-booking-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                guestEmail: user.email,
                ownerEmail: ownerData.email,
                bookingDetails: {
                  listingTitle: selectedListing.title,
                  moveInDate: bookingData.moveInDate,
                  depositAmount: bookingData.depositAmount,
                  status: 'pending'
                }
              })
            });
          }
        } catch (emailErr) {
          console.error("Error triggering emails:", emailErr);
        }
      };
      
      triggerEmails();

      setSelectedListing(null);
      setShowBookingSuccess(true);
    } else {
      alert(error.message);
    }
  };

  const handleToggleSave = async (listingId: string) => {
    if (!user) return;
    if (!isSupabaseConfigured) return;
    const isSaved = user.savedListings?.includes(listingId);
    let newSaved = [...(user.savedListings || [])];

    if (isSaved) {
      newSaved = newSaved.filter(id => id !== listingId);
    } else {
      newSaved.push(listingId);
    }

    const { error } = await supabase
      .from('profiles')
      .update({ saved_listings: newSaved })
      .eq('id', user.id);

    if (!error) {
      setUser({ ...user, savedListings: newSaved });
    } else {
      alert(error.message);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, newStatus: "cancelled" | "completed") => {
    if (!user) return;
    if (!isSupabaseConfigured) return;
    const { error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId);

    if (error) {
      alert(error.message);
    } else {
      // Refresh user if needed or just let the screens refresh via state
      // For now, simple alert or just silent success as the screen will refresh on re-render if we use state
    }
  };

  const renderContent = () => {
    if (showBookingSuccess) return (
      <BookingSuccessScreen onHome={() => {
        setShowBookingSuccess(false);
        setActiveTab("profile");
        setCurrentScreen("bookings");
      }} />
    );
    
    if (selectedListing) return (
      <ListingDetailsScreen 
        listing={selectedListing} 
        user={user}
        onBack={() => setSelectedListing(null)} 
        onBook={handleBook}
        onToggleSave={handleToggleSave}
        onChat={handleStartChat}
      />
    );

    if (selectedConversation) return (
      <ChatDetailScreen 
        user={user} 
        conversation={selectedConversation} 
        onBack={() => setSelectedConversation(null)} 
        socket={socketRef.current}
      />
    );

    if (currentScreen === "admin") return (
      <AdminScreen user={user} onBack={() => setCurrentScreen(null)} socket={socketRef.current} />
    );

    if (currentScreen === "map") return (
      <MapScreen 
        onSelectListing={(l) => {
          setSelectedListing(l);
          setCurrentScreen(null);
        }}
        onBack={() => setCurrentScreen(null)}
      />
    );

    if (currentScreen === "bookings") return (
      <MyBookingsScreen 
        user={user} 
        onBack={() => setCurrentScreen(null)} 
        onUpdateStatus={handleUpdateBookingStatus}
        onReview={async (listingId) => {
          if (!isSupabaseConfigured) return;
          const { data, error } = await supabase
            .from('listings')
            .select('*')
            .eq('id', listingId)
            .single();
          
          if (data) {
            setSelectedListing(data);
            setCurrentScreen(null);
          }
        }}
      />
    );

    if (currentScreen === "notifications") return (
      <NotificationsScreen 
        notifications={notifications} 
        onBack={() => setCurrentScreen(null)} 
        onMarkAsRead={(id) => {
          setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        }}
        onMarkAllRead={() => {
          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        }}
        onClearAll={() => {
          setNotifications([]);
        }}
      />
    );

    if (mode === "owner") return <OwnerDashboard user={user} onSwitchMode={() => setMode("user")} />;

    switch (activeTab) {
      case "home": return (
        <HomeScreen 
          onSelectListing={setSelectedListing} 
          user={user} 
          onToggleSave={handleToggleSave} 
          onNavigate={setCurrentScreen}
          unreadCount={notifications.filter(n => !n.read).length}
        />
      );
      case "wishlist": return <WishlistScreen user={user} onSelectListing={setSelectedListing} onToggleSave={handleToggleSave} />;
      case "chats": return <ChatsScreen user={user} onSelectConversation={setSelectedConversation} />;
      case "profile": return (
        <ProfileScreen 
          user={user} 
          onLogout={() => {
            // Simplified for no-auth demo
            alert("Logging out from demo user...");
            setUser(MOCK_USER);
          }} 
          onSwitchMode={() => setMode("owner")} 
          onNavigate={setCurrentScreen}
          onTabChange={setActiveTab}
        />
      );
      default: return (
        <HomeScreen 
          onSelectListing={setSelectedListing} 
          user={user} 
          onToggleSave={handleToggleSave} 
          onNavigate={setCurrentScreen}
          unreadCount={notifications.filter(n => !n.read).length}
        />
      );
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl relative overflow-x-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab + (selectedListing?.id || "") + (showBookingSuccess ? "success" : "") + mode + (currentScreen || "")}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation */}
      {!selectedListing && !showBookingSuccess && mode === "user" && !currentScreen && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-gray-100 px-6 py-4 flex justify-between items-center z-30">
          {[
            { id: "home", icon: Home, label: "Home" },
            { id: "wishlist", icon: Heart, label: "Wishlist" },
            { id: "chats", icon: MessageSquare, label: "Chats" },
            { id: "profile", icon: UserIcon, label: "Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentScreen(null);
              }}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                activeTab === tab.id ? "text-brand scale-110" : "text-gray-400"
              )}
            >
              <tab.icon className={cn("w-6 h-6", activeTab === tab.id && "fill-brand/10")} />
              <span className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
