/**
 * Comprehensive SMS Transaction Categorization Utility
 * Automatically categorizes transactions based on merchant names and keywords
 */

export interface CategoryConfig {
  name: string;
  icon: string;
  color: string;
  keywords: string[];
}

// ============================================================
// EXPENSE CATEGORIES
// ============================================================

export const EXPENSE_CATEGORIES: CategoryConfig[] = [
  {
    name: 'Shopping',
    icon: 'shopping-bag',
    color: '#06B6D4',
    keywords: [
      // E-commerce - Global
      'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho', 'snapdeal',
      'ebay', 'alibaba', 'aliexpress', 'wish', 'shein', 'temu', 'etsy',
      'shopify', 'walmart', 'target', 'costco', 'best buy', 'bestbuy',
      // E-commerce - Fashion
      'zara', 'h&m', 'hm.com', 'uniqlo', 'forever21', 'mango', 'asos',
      'nordstrom', 'macys', 'gap', 'old navy', 'banana republic', 'jcrew',
      'levi', 'nike', 'adidas', 'puma', 'reebok', 'under armour', 'skechers',
      'clarks', 'bata', 'woodland', 'red tape', 'metro shoes', 'liberty',
      // Fashion - India
      'fabindia', 'westside', 'pantaloons', 'lifestyle', 'shoppers stop',
      'central', 'reliance trends', 'max fashion', 'fbb', 'v-mart', 'vishal',
      'trent', 'titan', 'tanishq', 'kalyan', 'malabar gold', 'senco',
      // Electronics
      'croma', 'reliance digital', 'vijay sales', 'samsung', 'apple store',
      'oneplus', 'mi store', 'xiaomi', 'realme', 'boat', 'noise',
      // Furniture & Home
      'ikea', 'urban ladder', 'pepperfry', 'hometown', 'nilkamal',
      'godrej interio', 'durian', 'sleepwell', 'kurlon', 'wakefit',
      // General Retail
      'dmart', 'd-mart', 'reliance mart', 'easy day', 'spencer',
      'big bazaar', 'star bazaar', 'hypercity', 'lulu', 'spar',
      // Online Marketplaces
      'firstcry', 'lenskart', 'pharmeasy', 'netmeds', '1mg', 'tata 1mg',
      'bewakoof', 'souled store', 'the souled store', 'decathlon',
      // Keywords
      'shopping', 'purchase', 'retail', 'store', 'mall', 'mart', 'outlet',
      'boutique', 'showroom', 'emporium',
    ],
  },
  {
    name: 'Food & Dining',
    icon: 'utensils',
    color: '#F59E0B',
    keywords: [
      // Food Delivery Apps
      'swiggy', 'zomato', 'uber eats', 'ubereats', 'doordash', 'grubhub',
      'deliveroo', 'foodpanda', 'dunzo', 'blinkit', 'zepto', 'instamart',
      'bigbasket', 'grofers', 'jiomart', 'amazon fresh', 'flipkart grocery',
      // Fast Food - Global
      'mcdonald', 'mcdonalds', 'burger king', 'kfc', 'subway', 'domino',
      'pizza hut', 'pizzahut', 'papa john', 'taco bell', 'wendy', 'chipotle',
      'five guys', 'shake shack', 'chick-fil-a', 'popeyes', 'dunkin',
      'starbucks', 'costa coffee', 'tim hortons',
      // Coffee & Cafe
      'cafe coffee day', 'ccd', 'barista', 'blue tokai', 'third wave',
      'chaayos', 'tea trails', 'starbucks', 'costa', 'coffee bean',
      // Indian Fast Food & Restaurants
      'haldiram', 'bikanervala', 'saravana bhavan', 'sagar ratna',
      'wow momo', 'faasos', 'box8', 'behrouz', 'oven story', 'la pino',
      'chicago pizza', 'mojo pizza', 'fasoos', 'rebel foods',
      // Restaurant Chains
      'barbeque nation', 'mainland china', 'oh calcutta', 'punjab grill',
      'pind balluchi', 'dhaba', 'paradise', 'biryani', 'dosa', 'idli',
      'lassi', 'chaat', 'pav bhaji',
      // International Cuisine
      'sushi', 'ramen', 'thai', 'chinese', 'italian', 'mexican', 'lebanese',
      'mediterranean', 'korean bbq', 'japanese',
      // Keywords
      'restaurant', 'cafe', 'eatery', 'food', 'dining', 'kitchen', 'bistro',
      'grill', 'bakery', 'sweet', 'snack', 'meal', 'lunch', 'dinner',
      'breakfast', 'brunch', 'takeaway', 'takeout', 'delivery', 'order',
    ],
  },
  {
    name: 'Groceries',
    icon: 'shopping-cart',
    color: '#22C55E',
    keywords: [
      // Grocery Apps & Stores
      'bigbasket', 'grofers', 'blinkit', 'zepto', 'instamart', 'jiomart',
      'amazon fresh', 'amazon pantry', 'flipkart grocery', 'dunzo daily',
      'swiggy instamart', 'bb daily', 'milkbasket', 'daily ninja',
      // Supermarkets - India
      'dmart', 'd-mart', 'reliance fresh', 'more supermarket', 'star bazaar',
      'easy day', 'hypercity', 'spar', 'nature basket', 'godrej nature',
      'spencers', 'nilgiris', 'foodhall', 'le marche', 'foodworld',
      // Supermarkets - Global
      'walmart', 'costco', 'kroger', 'safeway', 'publix', 'aldi', 'lidl',
      'tesco', 'sainsbury', 'asda', 'morrisons', 'waitrose', 'carrefour',
      'whole foods', 'trader joe',
      // Wholesale
      'metro cash', 'bestprice', 'walmart wholesale',
      // Keywords
      'grocery', 'groceries', 'supermarket', 'vegetable', 'fruit', 'dairy',
      'milk', 'bread', 'egg', 'provision', 'kirana', 'general store',
      'departmental', 'ration', 'essentials', 'staples',
    ],
  },
  {
    name: 'Transport',
    icon: 'car',
    color: '#64748B',
    keywords: [
      // Ride Sharing
      'uber', 'ola', 'lyft', 'grab', 'gojek', 'didi', 'bolt', 'cabify',
      'rapido', 'ola bike', 'uber moto', 'indriver', 'bounce',
      // Rental
      'zoomcar', 'drivezy', 'revv', 'myles', 'avis', 'hertz', 'enterprise',
      'budget rent', 'savaari', 'carzonrent', 'eco rent',
      // Bike & Scooter Rental
      'yulu', 'bounce', 'vogo', 'bird', 'lime', 'spin', 'tier',
      // Fuel & Charging
      'petrol', 'diesel', 'fuel', 'gas station', 'petroleum',
      'hp petrol', 'indian oil', 'iocl', 'bpcl', 'bharat petroleum',
      'shell', 'nayara', 'essar', 'reliance petrol', 'cng', 'ev charging',
      'ather', 'tata power ez', 'chargepoint', 'statiq',
      // Parking
      'parking', 'parkwhiz', 'parkplus', 'get my parking', 'park+',
      'paytm parking', 'fastag', 'toll', 'toll plaza',
      // Public Transport
      'metro', 'bus', 'train', 'railway', 'irctc', 'dmrc', 'bmtc', 'best bus',
      'mumbai metro', 'delhi metro', 'bangalore metro', 'namma metro',
      'chennai metro', 'kolkata metro', 'hyderabad metro', 'kochi metro',
      // Auto & Taxi
      'auto', 'autorickshaw', 'taxi', 'cab', 'kaali peeli', 'meru',
      // Keywords
      'transport', 'travel', 'ride', 'trip', 'journey', 'commute',
      'vehicle', 'car', 'bike', 'scooter', 'motorbike',
    ],
  },
  {
    name: 'Entertainment',
    icon: 'film',
    color: '#8B5CF6',
    keywords: [
      // Streaming - Video
      'netflix', 'amazon prime', 'prime video', 'hotstar', 'disney+',
      'disney plus', 'hbo max', 'hulu', 'apple tv', 'peacock', 'paramount',
      'zee5', 'sony liv', 'sonyliv', 'voot', 'mxplayer', 'alt balaji',
      'eros now', 'jio cinema', 'discovery+', 'lionsgate', 'mubi',
      // Streaming - Music
      'spotify', 'apple music', 'youtube music', 'amazon music', 'gaana',
      'jiosaavn', 'wynk', 'hungama', 'soundcloud', 'tidal', 'deezer',
      'pandora', 'audible', 'podcast',
      // Movies & Theatre
      'bookmyshow', 'paytm movies', 'inox', 'pvr', 'cinepolis', 'carnival',
      'miraj', 'amc', 'regal cinema', 'imax', 'multiplex', 'cinema',
      'movie', 'film', 'theatre', 'theater',
      // Gaming
      'playstation', 'psn', 'xbox', 'nintendo', 'steam', 'epic games',
      'riot games', 'valorant', 'fortnite', 'pubg', 'call of duty',
      'mobile legends', 'free fire', 'clash royale', 'candy crush',
      'google play games', 'apple arcade', 'roblox', 'minecraft',
      // Events & Tickets
      'ticketmaster', 'eventbrite', 'insider', 'paytm insider', 'dice',
      'concert', 'event', 'show', 'festival', 'match', 'sports',
      // Amusement & Recreation
      'amusement', 'theme park', 'water park', 'wonderla', 'imagica',
      'essel world', 'disney', 'universal', 'legoland', 'zoo', 'museum',
      'bowling', 'arcade', 'laser tag', 'escape room', 'trampoline',
      // Keywords
      'entertainment', 'fun', 'recreation', 'leisure', 'subscription',
      'streaming', 'game', 'gaming', 'play', 'watch',
    ],
  },
  {
    name: 'Bills & Utilities',
    icon: 'file-text',
    color: '#EC4899',
    keywords: [
      // Electricity
      'electricity', 'electric', 'power', 'bescom', 'bses', 'tata power',
      'adani power', 'reliance energy', 'msedcl', 'tangedco', 'kseb',
      'wbsedcl', 'uppcl', 'pgvcl', 'torrent power', 'cesc', 'discom',
      // Water
      'water', 'water bill', 'jal board', 'water supply', 'bwssb', 'mcgm',
      'delhi jal', 'water utility',
      // Gas
      'gas', 'piped gas', 'indraprastha gas', 'igl', 'mahanagar gas', 'mgl',
      'adani gas', 'gujarat gas', 'bhagyanagar gas', 'lpg', 'hp gas',
      'indane', 'bharat gas',
      // Internet & Broadband
      'internet', 'broadband', 'wifi', 'jio fiber', 'airtel xstream',
      'act fibernet', 'hathway', 'tikona', 'you broadband', 'bsnl',
      'mtnl', 'spectra', 'excitel', 'tata sky broadband',
      // Mobile & DTH
      'mobile', 'recharge', 'prepaid', 'postpaid', 'airtel', 'jio', 'vi',
      'vodafone', 'idea', 'bsnl mobile', 'dth', 'tata sky', 'dish tv',
      'airtel dth', 'sun direct', 'd2h', 'videocon',
      // Landline
      'landline', 'telephone', 'phone bill',
      // Municipal & Government
      'property tax', 'house tax', 'municipal', 'corporation', 'nagar nigam',
      'panchayat', 'bbmp', 'bmc', 'mcg', 'mcd', 'civic',
      // Payment Platforms (for bills)
      'bbps', 'bharat billpay', 'paytm bill', 'phonepe bill', 'gpay bill',
      // Keywords
      'bill', 'utility', 'utilities', 'payment', 'due', 'charges',
    ],
  },
  {
    name: 'Health',
    icon: 'heart',
    color: '#EF4444',
    keywords: [
      // Pharmacy & Medicine
      'pharmacy', 'pharma', 'medical', 'medicine', 'pharmeasy', 'netmeds',
      '1mg', 'tata 1mg', 'medplus', 'apollo pharmacy', 'medlife',
      'healthkart', 'wellness forever', 'frank ross', 'guardian',
      // Hospitals & Clinics
      'hospital', 'clinic', 'healthcare', 'apollo', 'fortis', 'max hospital',
      'manipal', 'narayana health', 'medanta', 'aiims', 'nimhans',
      'kokilaben', 'lilavati', 'hinduja', 'breach candy', 'jaslok',
      'cloudnine', 'motherhood', 'rainbow', 'wockhardt', 'columbia asia',
      // Diagnostic & Labs
      'diagnostic', 'lab', 'pathology', 'dr lal', 'lal path', 'thyrocare',
      'srl', 'metropolis', 'suburban', 'healthians', 'redcliffe', 'orange',
      'test', 'scan', 'x-ray', 'xray', 'mri', 'ct scan', 'ultrasound',
      // Doctors & Consultation
      'doctor', 'dr.', 'consultation', 'practo', 'lybrate', 'docprime',
      'mfine', 'tata health', 'apollo 24x7', 'specialist', 'physician',
      'dentist', 'dental', 'eye', 'optical', 'vision', 'lenskart',
      // Fitness & Gym
      'gym', 'fitness', 'workout', 'cult', 'cult.fit', 'cultfit', 'gold gym',
      'fitness first', 'anytime fitness', 'talwalkars', 'snap fitness',
      'crossfit', 'yoga', 'zumba', 'pilates', 'fitternity', 'classpass',
      // Mental Health
      'therapy', 'therapist', 'counseling', 'mental health', 'betterlyf',
      'yourdost', 'vandrevala', 'mindpeers', 'amaha',
      // Wellness
      'wellness', 'spa', 'massage', 'ayurveda', 'homeopathy', 'naturopathy',
      // Keywords
      'health', 'medical', 'treatment', 'checkup', 'care', 'cure',
    ],
  },
  {
    name: 'Education',
    icon: 'book',
    color: '#3B82F6',
    keywords: [
      // Online Learning Platforms
      'udemy', 'coursera', 'edx', 'skillshare', 'linkedin learning',
      'masterclass', 'pluralsight', 'treehouse', 'codecademy', 'datacamp',
      'khan academy', 'brilliant', 'duolingo', 'babbel', 'rosetta stone',
      // Indian EdTech
      'byjus', 'unacademy', 'vedantu', 'toppr', 'doubtnut', 'physicswallah',
      'upgrad', 'simplilearn', 'great learning', 'scaler', 'interviewbit',
      'coding ninjas', 'masai school', 'newton school', 'crio', 'almabetter',
      'whitehat jr', 'camp k12', 'eruditus',
      // Test Prep
      'aakash', 'allen', 'fiitjee', 'resonance', 'vidyamandir', 'narayana',
      'sri chaitanya', 'time', 'ims', 'career launcher', 'testbook',
      // Books & Stationery
      'amazon kindle', 'kindle', 'audible', 'scribd', 'storytel',
      'crossword', 'landmark', 'oxford bookstore', 'kitab khana',
      'sapna book', 'higginbothams', 'blossoms', 'strand',
      'stationery', 'notebook', 'pen', 'pencil',
      // Schools & Colleges
      'school', 'college', 'university', 'institute', 'academy', 'tuition',
      'coaching', 'class', 'course', 'training', 'certification', 'exam',
      'fee', 'admission', 'semester',
      // Keywords
      'education', 'learning', 'study', 'tutorial', 'lesson', 'workshop',
      'seminar', 'webinar', 'conference',
    ],
  },
  {
    name: 'Travel',
    icon: 'plane',
    color: '#0EA5E9',
    keywords: [
      // Airlines
      'indigo', 'air india', 'vistara', 'spicejet', 'go air', 'go first',
      'akasa', 'emirates', 'qatar airways', 'singapore airlines', 'lufthansa',
      'british airways', 'united airlines', 'delta', 'american airlines',
      'etihad', 'air france', 'klm', 'thai airways', 'cathay pacific',
      'malaysia airlines', 'jetblue', 'southwest', 'ryanair', 'easyjet',
      // Flight Booking
      'makemytrip', 'mmt', 'goibibo', 'cleartrip', 'yatra', 'ixigo',
      'expedia', 'booking.com', 'kayak', 'skyscanner', 'google flights',
      'easemytrip', 'via.com', 'happyeasygo', 'paytm flight',
      // Hotels & Stays
      'oyo', 'treebo', 'fabhotels', 'zostel', 'goibibo hotels',
      'marriott', 'hilton', 'ihg', 'hyatt', 'taj', 'oberoi', 'itc hotels',
      'lemon tree', 'radisson', 'accor', 'airbnb', 'vrbo', 'hostelworld',
      // Travel & Tours
      'ixigo', 'thomascook', 'cox and kings', 'sotc', 'kesari', 'veena world',
      'thrillophilia', 'klook', 'viator', 'getyourguide', 'tripadvisor',
      // Bus & Train Booking
      'redbus', 'abhibus', 'ixigo bus', 'paytm bus', 'railyatri',
      'confirmtkt', 'trainman', 'irctc', 'tatkal',
      // Car Rental
      'zoomcar', 'drivezy', 'revv', 'myles', 'avis', 'hertz', 'enterprise',
      // Keywords
      'flight', 'airline', 'airport', 'travel', 'trip', 'tour', 'vacation',
      'holiday', 'hotel', 'resort', 'booking', 'reservation', 'ticket',
      'boarding', 'passport', 'visa', 'luggage', 'baggage',
    ],
  },
  {
    name: 'Investment',
    icon: 'trending-up',
    color: '#10B981',
    keywords: [
      // Stock Brokers
      'zerodha', 'groww', 'upstox', 'angel one', 'angel broking', '5paisa',
      'hdfc securities', 'icici direct', 'kotak securities', 'axis direct',
      'sharekhan', 'motilal oswal', 'iifl', 'sbi securities', 'paytm money',
      'kite', 'dhan', 'fyers',
      // Mutual Funds
      'mutual fund', 'sip', 'elss', 'mf', 'nfo', 'amc',
      'sbi mf', 'hdfc mf', 'icici prudential', 'axis mf', 'kotak mf',
      'aditya birla', 'nippon india', 'dsp', 'franklin templeton', 'mirae',
      'uti', 'tata mf', 'invesco', 'pgim', 'sundaram', 'canara robeco',
      'kuvera', 'etmoney', 'coin', 'paytm sip',
      // Fixed Income
      'fd', 'fixed deposit', 'rd', 'recurring deposit', 'bond', 'debenture',
      'government bond', 'g-sec', 'ncd', 'ppf', 'epf', 'nps', 'atal pension',
      'sukanya samriddhi', 'senior citizen', 'post office', 'nsc', 'kvp',
      // Crypto & Digital
      'crypto', 'bitcoin', 'ethereum', 'wazirx', 'coindcx', 'coinswitch',
      'zebpay', 'binance', 'coinbase',
      // Gold & Commodities
      'gold', 'sovereign gold', 'sgb', 'gold etf', 'silver', 'commodity',
      'mcx', 'ncdex',
      // Insurance Investment
      'ulip', 'endowment', 'money back',
      // Keywords
      'invest', 'investment', 'portfolio', 'stock', 'share', 'equity',
      'trading', 'demat', 'folio', 'nav', 'returns', 'capital',
    ],
  },
  {
    name: 'Insurance',
    icon: 'shield',
    color: '#6366F1',
    keywords: [
      // Life Insurance
      'lic', 'life insurance', 'hdfc life', 'icici pru', 'icici prudential',
      'sbi life', 'max life', 'bajaj allianz life', 'tata aia', 'kotak life',
      'aditya birla life', 'pnb metlife', 'canara hsbc', 'aegon',
      'term insurance', 'term plan', 'endowment', 'whole life',
      // Health Insurance
      'health insurance', 'mediclaim', 'star health', 'care health',
      'hdfc ergo health', 'icici lombard health', 'max bupa', 'niva bupa',
      'manipal cigna', 'aditya birla health', 'digit health', 'acko health',
      // General Insurance
      'general insurance', 'icici lombard', 'hdfc ergo', 'bajaj allianz',
      'tata aig', 'reliance general', 'iffco tokio', 'new india', 'oriental',
      'national insurance', 'united india', 'sbi general', 'digit', 'acko',
      // Vehicle Insurance
      'motor insurance', 'car insurance', 'bike insurance', 'two wheeler',
      'vehicle insurance', 'third party', 'comprehensive', 'own damage',
      // Other Insurance
      'travel insurance', 'home insurance', 'fire insurance', 'marine',
      'cyber insurance', 'gadget insurance', 'mobile insurance',
      // Aggregators
      'policybazaar', 'coverfox', 'insurancedekho', 'turtlemint',
      // Keywords
      'insurance', 'premium', 'policy', 'cover', 'claim', 'insured',
      'nominee', 'sum assured', 'rider',
    ],
  },
  {
    name: 'Personal Care',
    icon: 'user',
    color: '#F472B6',
    keywords: [
      // Salons & Spas
      'salon', 'spa', 'parlour', 'parlor', 'beauty', 'haircut', 'hair',
      'lakme', 'vlcc', 'naturals', 'jawed habib', 'enrich', 'bodycraft',
      'o2 spa', 'four fountains', 'kaya skin', 'looks salon',
      // At-Home Services
      'urban company', 'urbanclap', 'housejoy', 'zimmber', 'bro4u',
      // Beauty Products
      'nykaa', 'purplle', 'myntra beauty', 'sugar cosmetics', 'mamaearth',
      'wow skin', 'plum', 'the body shop', 'bath and body works',
      'sephora', 'mac', 'loreal', 'maybelline', 'lakme cosmetics',
      'colorbar', 'faces', 'revlon', 'neutrogena', 'olay', 'nivea',
      // Skincare
      'derma', 'skincare', 'face wash', 'moisturizer', 'sunscreen',
      'serum', 'toner', 'cleanser', 'cosmetic',
      // Keywords
      'personal care', 'grooming', 'beauty', 'makeup', 'facial', 'pedicure',
      'manicure', 'waxing', 'threading', 'massage', 'shave', 'trim',
    ],
  },
  {
    name: 'Home & Furniture',
    icon: 'home',
    color: '#A855F7',
    keywords: [
      // Furniture
      'ikea', 'urban ladder', 'pepperfry', 'hometown', 'nilkamal',
      'godrej interio', 'durian', 'furniture', 'sofa', 'bed', 'table',
      'chair', 'wardrobe', 'cupboard', 'almirah', 'mattress', 'sleepwell',
      'kurlon', 'wakefit', 'sunday', 'emma', 'flo mattress',
      // Home Decor
      'home centre', 'home decor', 'curtain', 'carpet', 'rug', 'cushion',
      'pillow', 'bedsheet', 'towel', 'blanket', 'decor', 'lamp', 'light',
      'chumbak', 'nestasia', 'ellementry', 'good earth', 'fabindia home',
      // Appliances
      'appliance', 'croma', 'reliance digital', 'vijay sales',
      'lg', 'samsung', 'whirlpool', 'bosch', 'ifb', 'haier', 'voltas',
      'daikin', 'blue star', 'carrier', 'godrej', 'panasonic', 'hitachi',
      'philips', 'bajaj', 'havells', 'crompton', 'orient', 'usha',
      // Kitchen
      'kitchen', 'cookware', 'prestige', 'hawkins', 'pigeon', 'butterfly',
      'preethi', 'morphy richards', 'kenstar', 'wonderchef', 'lifelong',
      // Home Improvement
      'asian paints', 'berger', 'nerolac', 'dulux', 'paint', 'hardware',
      'plumbing', 'electrical', 'carpenter', 'renovation', 'interior',
      // Home Services
      'pest control', 'deep clean', 'cleaning', 'housekeep', 'laundry',
      'dry clean', 'urban company home', 'mr right', 'handyman',
      // Keywords
      'home', 'house', 'flat', 'apartment', 'room', 'interior',
    ],
  },
  {
    name: 'Subscriptions',
    icon: 'repeat',
    color: '#8B5CF6',
    keywords: [
      // Software & Apps
      'subscription', 'premium', 'pro', 'plus', 'annual', 'monthly',
      'microsoft 365', 'office 365', 'adobe', 'creative cloud', 'canva',
      'dropbox', 'google one', 'icloud', 'apple one', 'evernote', 'notion',
      'slack', 'zoom', 'grammarly', 'lastpass', '1password', 'nordvpn',
      'expressvpn', 'surfshark', 'antivirus', 'norton', 'mcafee', 'kaspersky',
      // News & Magazines
      'newspaper', 'magazine', 'times of india', 'hindu', 'economic times',
      'mint', 'business standard', 'wall street journal', 'new york times',
      'washington post', 'medium', 'substack', 'patreon',
      // Keywords
      'renew', 'renewal', 'membership', 'annual fee', 'monthly fee',
    ],
  },
  {
    name: 'Cash Withdrawal',
    icon: 'dollar-sign',
    color: '#78716C',
    keywords: [
      'atm', 'cash withdrawal', 'withdrawal', 'cash', 'atm withdrawal',
      'neft', 'rtgs', 'imps', 'upi', 'bank transfer', 'fund transfer',
      'self transfer', 'own account',
    ],
  },
  {
    name: 'Rent',
    icon: 'building',
    color: '#94A3B8',
    keywords: [
      'rent', 'rental', 'lease', 'landlord', 'tenant', 'housing',
      'accommodation', 'pg', 'paying guest', 'hostel', 'co-living',
      'nestaway', 'nobroker', 'magicbricks', '99acres', 'housing.com',
      'flat rent', 'house rent', 'room rent', 'office rent',
    ],
  },
  {
    name: 'EMI & Loans',
    icon: 'credit-card',
    color: '#F97316',
    keywords: [
      'emi', 'loan', 'personal loan', 'home loan', 'car loan', 'bike loan',
      'education loan', 'gold loan', 'business loan', 'credit card emi',
      'bajaj finserv', 'hdfc loan', 'icici loan', 'sbi loan', 'axis loan',
      'tata capital', 'fullerton', 'muthoot', 'manappuram', 'iifl loan',
      'zestmoney', 'simpl', 'lazypay', 'postpe', 'slice', 'uni card',
      'installment', 'repayment', 'principal', 'interest payment',
    ],
  },
  {
    name: 'Donations & Charity',
    icon: 'heart',
    color: '#EC4899',
    keywords: [
      'donation', 'donate', 'charity', 'ngo', 'fundraiser', 'crowdfunding',
      'ketto', 'milaap', 'give india', 'giveindia', 'cry', 'smile foundation',
      'akshaya patra', 'helpline', 'relief fund', 'pm cares', 'cm relief',
      'temple', 'church', 'mosque', 'gurudwara', 'religious', 'tithe',
      'zakat', 'offering', 'contribution',
    ],
  },
  {
    name: 'Taxes & Government',
    icon: 'briefcase',
    color: '#475569',
    keywords: [
      'tax', 'income tax', 'gst', 'tds', 'advance tax', 'self assessment',
      'challan', 'e-filing', 'itr', 'form 16', 'pan', 'aadhar',
      'stamp duty', 'registration', 'government', 'govt', 'municipal',
      'passport', 'driving license', 'rto', 'fine', 'penalty', 'court fee',
    ],
  },
  {
    name: 'Pets',
    icon: 'heart',
    color: '#84CC16',
    keywords: [
      'pet', 'dog', 'cat', 'puppy', 'kitten', 'veterinary', 'vet',
      'pet shop', 'pet store', 'pet food', 'pedigree', 'whiskas', 'royal canin',
      'drools', 'pet grooming', 'pet boarding', 'supertails', 'heads up for tails',
      'marshalls', 'petshop', 'aquarium', 'bird', 'fish',
    ],
  },
  {
    name: 'Kids & Baby',
    icon: 'user',
    color: '#F472B6',
    keywords: [
      'baby', 'kid', 'child', 'toddler', 'infant', 'newborn',
      'firstcry', 'hopscotch', 'babyhug', 'mothercare', 'chicco',
      'pampers', 'huggies', 'mamy poko', 'diaper', 'formula', 'cerelac',
      'toy', 'toys', 'hamleys', 'lego', 'barbie', 'hot wheels',
      'play school', 'daycare', 'creche', 'nursery',
    ],
  },
  {
    name: 'Gifts',
    icon: 'gift',
    color: '#F43F5E',
    keywords: [
      'gift', 'present', 'birthday', 'anniversary', 'wedding', 'festival',
      'diwali', 'christmas', 'eid', 'holi', 'rakhi', 'valentine',
      'ferns n petals', 'fnp', 'igp', 'archies', 'hallmark', 'winni',
      'flower', 'bouquet', 'cake', 'chocolate', 'gift card', 'voucher',
    ],
  },
  {
    name: 'Other',
    icon: 'folder',
    color: '#9CA3AF',
    keywords: [],
  },
];

// ============================================================
// INCOME CATEGORIES
// ============================================================

export const INCOME_CATEGORIES: CategoryConfig[] = [
  {
    name: 'Salary',
    icon: 'briefcase',
    color: '#22C55E',
    keywords: [
      'salary', 'wage', 'payroll', 'pay', 'income', 'credited',
      'monthly salary', 'neft credit', 'rtgs credit', 'employer',
      'company', 'corp', 'pvt ltd', 'private limited', 'llp',
      'payslip', 'emolument', 'compensation', 'remuneration',
    ],
  },
  {
    name: 'Freelance',
    icon: 'laptop',
    color: '#06B6D4',
    keywords: [
      'freelance', 'freelancer', 'contract', 'consulting', 'consultant',
      'client payment', 'project payment', 'gig', 'upwork', 'fiverr',
      'toptal', 'freelancer.com', 'remote', 'hourly', 'milestone',
    ],
  },
  {
    name: 'Business',
    icon: 'briefcase',
    color: '#8B5CF6',
    keywords: [
      'business', 'revenue', 'sales', 'invoice', 'customer payment',
      'client', 'merchant', 'vendor', 'b2b', 'commercial', 'trade',
      'profit', 'receipt', 'collection', 'settlement',
    ],
  },
  {
    name: 'Investment Returns',
    icon: 'trending-up',
    color: '#10B981',
    keywords: [
      'dividend', 'capital gain', 'stock sale', 'mutual fund redemption',
      'fd maturity', 'rd maturity', 'bond interest', 'coupon',
      'investment return', 'portfolio', 'redemption', 'sip return',
    ],
  },
  {
    name: 'Interest',
    icon: 'percent',
    color: '#F59E0B',
    keywords: [
      'interest', 'interest credit', 'savings interest', 'fd interest',
      'rd interest', 'bank interest', 'deposit interest',
    ],
  },
  {
    name: 'Refund',
    icon: 'rotate-ccw',
    color: '#10B981',
    keywords: [
      'refund', 'reversal', 'cashback', 'return', 'cancel', 'cancelled',
      'reimbursement', 'money back', 'credit back', 'refunded',
      'returned', 'chargeback',
    ],
  },
  {
    name: 'Cashback',
    icon: 'gift',
    color: '#EC4899',
    keywords: [
      'cashback', 'cash back', 'reward', 'bonus', 'offer', 'promotion',
      'paytm cashback', 'phonepe reward', 'gpay reward', 'cred reward',
      'scratch card', 'lucky draw', 'referral bonus', 'signup bonus',
    ],
  },
  {
    name: 'Rent Received',
    icon: 'home',
    color: '#A855F7',
    keywords: [
      'rent received', 'rental income', 'tenant', 'lease payment',
      'property income', 'house rent', 'flat rent', 'room rent',
    ],
  },
  {
    name: 'Gift',
    icon: 'gift',
    color: '#F43F5E',
    keywords: [
      'gift', 'present', 'birthday gift', 'wedding gift', 'family',
      'relative', 'friend', 'parent', 'spouse', 'received from',
    ],
  },
  {
    name: 'Other Income',
    icon: 'plus-circle',
    color: '#9CA3AF',
    keywords: [],
  },
];

// ============================================================
// SMS PARSING & CATEGORIZATION
// ============================================================

export interface ParsedTransaction {
  amount: number;
  type: 'expense' | 'income';
  category: string;
  categoryIcon: string;
  categoryColor: string;
  title: string;
  merchant?: string;
}

/**
 * Parse amount from SMS text
 */
export const parseAmount = (text: string): number | null => {
  // Match various amount formats
  const patterns = [
    /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{2})?)/i,
    /(?:amount|amt)[:\s]*([\d,]+(?:\.\d{2})?)/i,
    /([\d,]+(?:\.\d{2})?)\s*(?:rs\.?|inr|₹)/i,
    /(?:debited|credited|paid|received)[^0-9]*([\d,]+(?:\.\d{2})?)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const amount = parseFloat(match[1].replace(/,/g, ''));
      if (!isNaN(amount) && amount > 0) {
        return amount;
      }
    }
  }
  return null;
};

/**
 * Determine if transaction is expense or income
 */
export const determineTransactionType = (text: string): 'expense' | 'income' => {
  const lowerText = text.toLowerCase();

  // Income indicators
  const incomePatterns = [
    /credited/i,
    /received/i,
    /deposited/i,
    /credit[^\s]*card/i,
    /refund/i,
    /cashback/i,
    /salary/i,
    /bonus/i,
    /interest\s*credit/i,
    /reversal/i,
    /cr\b/i,
  ];

  // Expense indicators
  const expensePatterns = [
    /debited/i,
    /debit/i,
    /paid/i,
    /spent/i,
    /purchase/i,
    /payment/i,
    /withdrawn/i,
    /withdrawal/i,
    /dr\b/i,
    /transferred\s*(?:to|from)/i,
  ];

  // Check income first
  for (const pattern of incomePatterns) {
    if (pattern.test(lowerText)) {
      // Make sure it's not a debit card reference
      if (/debit\s*card|atm/i.test(lowerText)) continue;
      return 'income';
    }
  }

  // Default to expense
  return 'expense';
};

/**
 * Extract merchant name from SMS
 */
export const extractMerchant = (text: string): string | null => {
  const lowerText = text.toLowerCase();

  // Try to find merchant in common patterns
  const patterns = [
    /(?:at|to|from|@)\s+([A-Za-z0-9\s&'-]+?)(?:\s+via|\s+on|\s*\.|$)/i,
    /(?:paid\s+to|received\s+from)\s+([A-Za-z0-9\s&'-]+)/i,
    /(?:upi|imps|neft)\s+(?:to|from)\s+([A-Za-z0-9\s@&'-]+)/i,
    /([A-Za-z]+@[a-z]+)/i, // UPI ID
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      let merchant = match[1].trim();
      // Clean up merchant name
      merchant = merchant.replace(/[^A-Za-z0-9\s&'-]/g, '').trim();
      if (merchant.length > 2 && merchant.length < 50) {
        return merchant;
      }
    }
  }
  return null;
};

/**
 * Find best matching category for a transaction
 */
export const findCategory = (
  text: string,
  transactionType: 'expense' | 'income'
): CategoryConfig => {
  const lowerText = text.toLowerCase();
  const categories = transactionType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  let bestMatch: CategoryConfig | null = null;
  let bestScore = 0;

  for (const category of categories) {
    let score = 0;
    for (const keyword of category.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        // Longer keyword matches are more specific
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = category;
    }
  }

  // Return best match or "Other" category
  if (bestMatch && bestScore > 0) {
    return bestMatch;
  }

  // Return default category
  return transactionType === 'expense'
    ? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
    : INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1];
};

/**
 * Parse an SMS message and return transaction data
 */
export const parseSMS = (smsText: string): ParsedTransaction | null => {
  const amount = parseAmount(smsText);
  if (!amount) return null;

  const type = determineTransactionType(smsText);
  const merchant = extractMerchant(smsText);
  const category = findCategory(smsText, type);

  // Generate title
  let title = merchant || category.name;
  if (title.length > 30) {
    title = title.substring(0, 27) + '...';
  }

  return {
    amount,
    type,
    category: category.name,
    categoryIcon: category.icon,
    categoryColor: category.color,
    title,
    merchant: merchant || undefined,
  };
};

/**
 * Get all available expense categories
 */
export const getExpenseCategories = () => EXPENSE_CATEGORIES.filter(c => c.keywords.length > 0);

/**
 * Get all available income categories
 */
export const getIncomeCategories = () => INCOME_CATEGORIES.filter(c => c.keywords.length > 0);

/**
 * Manually categorize with a category name
 */
export const getCategoryByName = (
  name: string,
  type: 'expense' | 'income'
): CategoryConfig | null => {
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return categories.find(c => c.name.toLowerCase() === name.toLowerCase()) || null;
};
