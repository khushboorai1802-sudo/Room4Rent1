import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Home, 
  Heart, 
  User, 
  PlusCircle, 
  LayoutDashboard, 
  MessageSquare,
  MapPin,
  Star,
  ChevronRight,
  ArrowLeft,
  Wifi,
  Shield,
  Utensils,
  Zap,
  CheckCircle2,
  Phone,
  MessageCircle,
  Key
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
};

type Booking = {
  id: string;
  listingId: string;
  userId: string;
  listingTitle: string;
  listingImage: string;
  price: number;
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
  createdAt: string;
};

type User = {
  id: string;
  mobile: string;
  role: "user" | "owner" | "admin";
  name: string;
  city: string;
};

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
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    setLoading(true);
    await fetch("/api/auth/otp-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile }),
    });
    setLoading(false);
    setStep(2);
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    const res = await fetch("/api/auth/otp-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, otp }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) {
      onLogin(data.user);
    } else {
      alert("Invalid OTP");
    }
  };

  return (
    <div className="p-6 pt-16 max-w-md mx-auto h-full flex flex-col bg-white min-h-screen">
      <div className="flex flex-col items-center mb-12">
        <div className="mb-6">
          <Logo size="lg" color="brand" />
        </div>
        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Signup</h2>
        <p className="text-gray-500 mt-2 font-bold">Enter your mobile number</p>
      </div>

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
            onClick={handleSendOtp}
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
                  if (e.target.value) {
                    setOtp(prev => prev + e.target.value);
                    const next = e.target.nextElementSibling as HTMLInputElement;
                    if (next) next.focus();
                  }
                }}
              />
            ))}
          </div>
          <Button 
            className="w-full py-4 text-lg" 
            onClick={handleVerifyOtp}
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify & Continue"}
          </Button>
          <button className="w-full text-center text-brand font-bold mt-4" onClick={() => setStep(1)}>
            Change Mobile Number
          </button>
        </div>
      )}

      <p className="mt-auto text-center text-xs text-gray-400 px-6">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
};

const HomeScreen = ({ onSelectListing }: { onSelectListing: (l: Listing) => void }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/listings")
      .then(res => res.json())
      .then(data => {
        setListings(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="pb-24 bg-white">
      {/* Header */}
      <div className="p-4 sticky top-0 bg-white z-10">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="text-brand w-5 h-5" />
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Your Location</p>
            <p className="text-sm font-black text-gray-900">Indore, Vijay Nagar</p>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search PG, Flats, Hostels..."
            className="w-full pl-12 pr-4 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
          />
        </div>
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
            { name: "Hostel", icon: User, color: "bg-green-50 text-green-600" },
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
                  {listing.urgency && (
                    <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg">
                      {listing.urgency}
                    </div>
                  )}
                  <button className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-sm">
                    <Heart className="w-5 h-5 text-gray-600" />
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
        )}
      </div>
    </div>
  );
};

const ReviewForm = ({ listingId, user, onReviewAdded }: { listingId: string, user: User, onReviewAdded: () => void }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!comment) return;
    setLoading(true);
    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId,
        userId: user.id,
        userName: user.name || "Anonymous",
        rating,
        comment
      }),
    });
    setLoading(false);
    setComment("");
    onReviewAdded();
  };

  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
      <h5 className="font-black text-gray-900 mb-3">Leave a Review</h5>
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} onClick={() => setRating(s)}>
            <Star className={cn("w-6 h-6", s <= rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300")} />
          </button>
        ))}
      </div>
      <textarea 
        className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand text-sm font-medium"
        placeholder="Share your experience..."
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button className="w-full mt-3 py-3 text-sm" onClick={handleSubmit} disabled={loading}>
        {loading ? "Posting..." : "Post Review"}
      </Button>
    </div>
  );
};

const ListingDetailsScreen = ({ listing, user, onBack, onBook }: { listing: Listing, user: User, onBack: () => void, onBook: () => void }) => {
  const [reviews, setReviews] = useState<Review[]>([]);

  const fetchReviews = () => {
    fetch(`/api/listings/${listing.id}/reviews`)
      .then(res => res.json())
      .then(setReviews);
  };

  useEffect(() => {
    fetchReviews();
  }, [listing.id]);

  return (
    <div className="pb-24 bg-white min-h-screen">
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
          <button className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-lg">
            <Heart className="w-6 h-6 text-gray-900" />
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
              <User className="w-6 h-6 text-brand" />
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
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-brand">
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
                  <p className="font-black text-gray-900 text-sm">{review.userName}</p>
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

          <ReviewForm listingId={listing.id} user={user} onReviewAdded={fetchReviews} />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex gap-4 z-20">
        <Button variant="outline" className="flex-1 py-4">Make Offer</Button>
        <Button className="flex-[2] py-4 shadow-xl shadow-brand/20" onClick={onBook}>Book Now</Button>
      </div>
    </div>
  );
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

const MyBookingsScreen = ({ user, onBack, onReview }: { user: User, onBack: () => void, onReview: (listingId: string) => void }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/bookings/user/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setBookings(data);
        setLoading(false);
      });
  }, [user.id]);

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
            <Card key={booking.id} className="p-4 flex gap-4 border border-gray-100">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                <img src={booking.listingImage} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex flex-col justify-between flex-1">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-black text-gray-900 text-sm line-clamp-1">{booking.listingTitle}</h3>
                    <Badge variant="success" className="text-[8px]">{booking.status}</Badge>
                  </div>
                  <p className="text-xs font-bold text-gray-400 mt-1">Booked on {new Date(booking.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-sm font-black text-brand">₹{booking.price}</p>
                  <Button 
                    variant="secondary" 
                    className="py-1 px-3 text-[10px]"
                    onClick={() => onReview(booking.listingId)}
                  >
                    Rate & Review
                  </Button>
                </div>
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

const ProfileScreen = ({ user, onLogout, onSwitchMode, onNavigate }: { user: User, onLogout: () => void, onSwitchMode: () => void, onNavigate: (screen: string) => void }) => {
  return (
    <div className="p-6 pb-24 bg-white">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-20 h-20 bg-brand/10 rounded-3xl flex items-center justify-center">
          <User className="w-10 h-10 text-brand" />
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
        <button className="w-full p-4 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100">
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

const OwnerDashboard = ({ onSwitchMode }: { onSwitchMode: () => void }) => {
  return (
    <div className="p-6 pb-24 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black text-gray-900">Owner Dashboard</h2>
        <button onClick={onSwitchMode} className="text-brand font-bold text-sm">Switch to User</button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="p-4 bg-white">
          <p className="text-xs font-bold text-gray-400 uppercase">Total Earnings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">₹45,000</p>
          <p className="text-[10px] text-green-600 font-bold mt-1">+12% from last month</p>
        </Card>
        <Card className="p-4 bg-white">
          <p className="text-xs font-bold text-gray-400 uppercase">Active Listings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">04</p>
          <p className="text-[10px] text-brand font-bold mt-1">2 pending approval</p>
        </Card>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-black text-gray-900">Your Listings</h4>
          <Button className="py-2 px-4 text-xs flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> Add New
          </Button>
        </div>
        <div className="space-y-4">
          {[
            { title: "Premium PG for Boys", status: "approved", price: 8500 },
            { title: "Cozy 1BHK Flat", status: "pending", price: 12000 },
          ].map((l, i) => (
            <Card key={i} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl overflow-hidden">
                  <img src={`https://picsum.photos/seed/owner${i}/100/100`} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h5 className="font-black text-gray-900 text-sm">{l.title}</h5>
                  <p className="text-xs font-bold text-brand">₹{l.price}/mo</p>
                  <Badge variant={l.status === "approved" ? "success" : "warning"} className="mt-1 text-[8px]">
                    {l.status}
                  </Badge>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-lg font-black text-gray-900 mb-4">Recent Bookings</h4>
        <div className="bg-white rounded-3xl p-6 text-center border border-gray-100">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Home className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 font-medium">No new bookings yet.</p>
          <p className="text-xs text-gray-400 mt-1">Share your listings to get more views!</p>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("home");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [mode, setMode] = useState<"user" | "owner">("user");
  const [currentScreen, setCurrentScreen] = useState<string | null>(null);

  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;
  if (!user) return <AuthScreen onLogin={setUser} />;

  const handleBook = async () => {
    if (!user || !selectedListing) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        listingId: selectedListing.id,
        listingTitle: selectedListing.title,
        listingImage: selectedListing.images[0],
        price: selectedListing.price,
      }),
    });
    if (res.ok) {
      setSelectedListing(null);
      setShowBookingSuccess(true);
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
      />
    );

    if (currentScreen === "bookings") return (
      <MyBookingsScreen 
        user={user} 
        onBack={() => setCurrentScreen(null)} 
        onReview={(listingId) => {
          fetch(`/api/listings`)
            .then(res => res.json())
            .then(data => {
              const listing = data.find((l: Listing) => l.id === listingId);
              if (listing) {
                setSelectedListing(listing);
                setCurrentScreen(null);
              }
            });
        }}
      />
    );

    if (mode === "owner") return <OwnerDashboard onSwitchMode={() => setMode("user")} />;

    switch (activeTab) {
      case "home": return <HomeScreen onSelectListing={setSelectedListing} />;
      case "profile": return (
        <ProfileScreen 
          user={user} 
          onLogout={() => setUser(null)} 
          onSwitchMode={() => setMode("owner")} 
          onNavigate={setCurrentScreen}
        />
      );
      default: return <HomeScreen onSelectListing={setSelectedListing} />;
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
            { id: "profile", icon: User, label: "Profile" },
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
