export type DateMood = 'chill' | 'romantic' | 'fun' | 'adventurous';
export type DateBudget = 'low' | 'medium' | 'high';
export type DateTimeOfDay = 'any' | 'morning' | 'afternoon' | 'evening';
export type DateActivity = 'indoor' | 'outdoor' | 'food' | 'creative';

export interface DatePreferences {
  mood: DateMood;
  budget: DateBudget;
  time: DateTimeOfDay;
  activity: DateActivity;
}

export interface DatePlanStep {
  label: string;
  spot: string;
  detail: string;
}

export interface CuratedDatePlan {
  id: string;
  title: string;
  tagline: string;
  moods: DateMood[];
  budgets: DateBudget[];
  times: Exclude<DateTimeOfDay, 'any'>[];
  activities: DateActivity[];
  estimatedCost: string;
  duration: string;
  accentEmoji: string;
  vibeNote: string;
  steps: [DatePlanStep, DatePlanStep, DatePlanStep];
  icebreaker: string;
}

export const MOOD_OPTIONS: Array<{ id: DateMood; label: string; emoji: string }> = [
  { id: 'chill', label: 'Chill', emoji: '😌' },
  { id: 'romantic', label: 'Romantic', emoji: '💗' },
  { id: 'fun', label: 'Fun', emoji: '😄' },
  { id: 'adventurous', label: 'Adventurous', emoji: '🚀' },
];

export const BUDGET_OPTIONS: Array<{ id: DateBudget; label: string; emoji: string }> = [
  { id: 'low', label: 'Low', emoji: '🪙' },
  { id: 'medium', label: 'Medium', emoji: '💳' },
  { id: 'high', label: 'High', emoji: '💎' },
];

export const TIME_OPTIONS: Array<{
  id: DateTimeOfDay;
  label: string;
  emoji: string;
}> = [
  { id: 'any', label: 'Any', emoji: '✨' },
  { id: 'morning', label: 'Morning', emoji: '🌅' },
  { id: 'afternoon', label: 'Afternoon', emoji: '☀️' },
  { id: 'evening', label: 'Evening', emoji: '🌙' },
];

export const ACTIVITY_OPTIONS: Array<{
  id: DateActivity;
  label: string;
  emoji: string;
}> = [
  { id: 'indoor', label: 'Indoor', emoji: '🏠' },
  { id: 'outdoor', label: 'Outdoor', emoji: '🌿' },
  { id: 'food', label: 'Food', emoji: '🍕' },
  { id: 'creative', label: 'Creative', emoji: '🎨' },
];

export const CURATED_DATE_PLANS: CuratedDatePlan[] = [
  {
    id: 'velvet-cinema-diner',
    title: 'Velvet Cinema & Neon Milkshakes',
    tagline: 'Indie film matinee followed by a late booth and shared fries.',
    moods: ['romantic', 'chill'],
    budgets: ['medium', 'high'],
    times: ['evening', 'afternoon'],
    activities: ['indoor', 'food'],
    estimatedCost: '$32 – $45',
    duration: '3 hrs',
    accentEmoji: '🎬',
    vibeNote: 'Main-character energy with cozy booth conversation.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Campus Indie Cinema',
        detail: 'Snag back-row velvet seats and share buttery popcorn.',
      },
      {
        label: 'Refuel',
        spot: 'Neon Corner Diner',
        detail: 'Order crispy fries and one strawberry milkshake with two straws.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Clocktower Walk',
        detail: 'Debate your movie ratings under the warm quad lamps.',
      },
    ],
    icebreaker: 'If our semester had a movie title, what would it be?',
  },
  {
    id: 'bookshop-matcha',
    title: 'Used Bookshop & Matcha Corner',
    tagline: 'Pick a paperback for each other, then trade notes over pastries.',
    moods: ['chill', 'romantic'],
    budgets: ['low', 'medium'],
    times: ['morning', 'afternoon'],
    activities: ['indoor', 'food', 'creative'],
    estimatedCost: '$18 – $28',
    duration: '2.5 hrs',
    accentEmoji: '☕',
    vibeNote: 'Unhurried, warm, and effortlessly thoughtful.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Campus Used Bookshop',
        detail: 'Secretly pick one book you think the other will love.',
      },
      {
        label: 'Refuel',
        spot: 'Window-Seat Matcha Cafe',
        detail: 'Warm cinnamon rolls, iced oat lattes, and book reveals.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Campus Greenhouse Bench',
        detail: 'Write a tiny dedication note inside the cover.',
      },
    ],
    icebreaker: 'Which fictional world would you move into tomorrow?',
  },
  {
    id: 'golden-polaroid-picnic',
    title: 'Golden Hour Polaroid Picnic',
    tagline: 'Candid instant snapshots across campus into a sunset lawn spread.',
    moods: ['romantic', 'adventurous'],
    budgets: ['low', 'medium'],
    times: ['afternoon', 'evening'],
    activities: ['outdoor', 'creative'],
    estimatedCost: '$16 – $30',
    duration: '2.5 hrs',
    accentEmoji: '📸',
    vibeNote: 'Instant keepsakes with golden sunset light.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Footbridge & Quad Arch',
        detail: 'Take six spontaneous instant photos with silly prompts.',
      },
      {
        label: 'Refuel',
        spot: 'Hilltop Lawn Blanket',
        detail: 'Fresh strawberries, sparkling lemonade, and bakery croissants.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Observatory Overlook',
        detail: 'Watch the campus lights flicker on while sharing earbuds.',
      },
    ],
    icebreaker: 'What is a tiny everyday moment that always makes your day?',
  },
  {
    id: 'arcade-gelato-duel',
    title: 'Retro Arcade & Gelato Wager',
    tagline: 'Co-op air hockey, claw-machine glory, and double-scoop gelato.',
    moods: ['fun', 'adventurous'],
    budgets: ['medium', 'low'],
    times: ['afternoon', 'evening'],
    activities: ['indoor', 'food'],
    estimatedCost: '$24 – $36',
    duration: '2.5 hrs',
    accentEmoji: '🕹️',
    vibeNote: 'Playful rivalry where everybody wins dessert.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Basement Retro Arcade',
        detail: 'Best-of-three air hockey where loser buys dessert.',
      },
      {
        label: 'Refuel',
        spot: 'Two-Scoop Gelato Cart',
        detail: 'Taste-test the boldest flavors and swap cones halfway.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Photo Strip Booth',
        detail: 'Four goofy poses to split and tuck in your phone case.',
      },
    ],
    icebreaker: 'What game or random skill are you secretly unbeatable at?',
  },
  {
    id: 'sunrise-bike-donuts',
    title: 'Sunrise Bike & Pink Box Donuts',
    tagline: 'Early campus trail cruise ending at the warmest bakery in town.',
    moods: ['adventurous', 'fun', 'chill'],
    budgets: ['low'],
    times: ['morning'],
    activities: ['outdoor', 'food'],
    estimatedCost: '$12 – $18',
    duration: '2 hrs',
    accentEmoji: '🚲',
    vibeNote: 'Fresh morning air before the rest of campus wakes up.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Riverside Bike Path',
        detail: 'Easy morning spin past the boathouse and blooming trees.',
      },
      {
        label: 'Refuel',
        spot: 'Corner Pink-Box Bakery',
        detail: 'Glazed crullers, strawberry sprinkles, and hot cocoa.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Sunny Amphitheater Steps',
        detail: 'Build a shared road-trip playlist in the morning sun.',
      },
    ],
    icebreaker: 'Are you a spontaneous road-tripper or a color-coded planner?',
  },
  {
    id: 'vinyl-pottery-rooftop',
    title: 'Vinyl Crate Dig & Ceramic Studio',
    tagline: 'Pick mystery records, paint matching mugs, then toast at dusk.',
    moods: ['romantic', 'fun'],
    budgets: ['high', 'medium'],
    times: ['afternoon', 'evening'],
    activities: ['creative', 'indoor'],
    estimatedCost: '$48 – $65',
    duration: '3.5 hrs',
    accentEmoji: '🎨',
    vibeNote: 'Hands-on memories you literally take home with you.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Indie Vinyl Shop',
        detail: 'Choose one surprise album for the other based on cover art.',
      },
      {
        label: 'Centerpiece',
        spot: 'Paint-Your-Own Mug Studio',
        detail: 'Design each other’s new go-to study mug.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Fairy-Light Rooftop Bistro',
        detail: 'Wood-fired flatbread and warm churros under string lights.',
      },
    ],
    icebreaker: 'What song instantly puts you in a main-character mood?',
  },
  {
    id: 'night-market-stargaze',
    title: 'Night Market & Rooftop Stargaze',
    tagline: 'Street-food grazing, fairy lights, and constellations from the lawn.',
    moods: ['adventurous', 'romantic'],
    budgets: ['medium', 'high'],
    times: ['evening'],
    activities: ['outdoor', 'food'],
    estimatedCost: '$30 – $48',
    duration: '3 hrs',
    accentEmoji: '🌌',
    vibeNote: 'Vibrant energy early, peaceful magic at the finish.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Campus Night Market',
        detail: 'Split dumplings, mango sticky rice, and iced Thai tea.',
      },
      {
        label: 'Detour',
        spot: 'Student Art Stalls',
        detail: 'Pick matching enamel pins or handmade zines.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Observatory Stargaze Lawn',
        detail: 'Cozy scarves, warm cider, and making up new constellations.',
      },
    ],
    icebreaker: 'If you could teleport anywhere for dinner tonight, where?',
  },
  {
    id: 'botanical-sketch-brunch',
    title: 'Botanical Sketch & Waffle Brunch',
    tagline: 'Doodle tropical leaves together before a sunlit waffle feast.',
    moods: ['chill', 'fun'],
    budgets: ['medium', 'high'],
    times: ['morning', 'afternoon'],
    activities: ['outdoor', 'creative', 'food'],
    estimatedCost: '$34 – $52',
    duration: '3 hrs',
    accentEmoji: '🌸',
    vibeNote: 'Bright, creative, and effortlessly photogenic.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Botanical Glasshouse',
        detail: 'Five-minute blind contour sketches of each other’s favorite plant.',
      },
      {
        label: 'Refuel',
        spot: 'Patio Waffle House',
        detail: 'Berry-topped Belgian waffles and fresh iced matcha.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Campus Farmers Market',
        detail: 'Grab a fresh mini bouquet and peach lemonade for the walk back.',
      },
    ],
    icebreaker: 'What is the funniest thing you’ve ever tried making from scratch?',
  },
  {
    id: 'candlelight-acoustic-tapas',
    title: 'Candlelit Acoustic Set & Tapas',
    tagline: 'Live student guitar harmonies paired with a tasting-plate dinner.',
    moods: ['romantic'],
    budgets: ['high'],
    times: ['evening'],
    activities: ['indoor', 'food'],
    estimatedCost: '$58 – $75',
    duration: '3 hrs',
    accentEmoji: '🎸',
    vibeNote: 'Elevated campus date night with unforgettable atmosphere.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Velvet Lounge Tasting Table',
        detail: 'Order four small plates to share and rate every bite.',
      },
      {
        label: 'Centerpiece',
        spot: 'Candlelit Student Acoustic Set',
        detail: 'Front-table seats beneath warm amber bulbs.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Midnight Dessert Walk',
        detail: 'Warm molten lava cake split right down the middle.',
      },
    ],
    icebreaker: 'What live concert would you time-travel to see?',
  },
  {
    id: 'campus-scavenger-boba',
    title: 'Campus Photo Quest & Boba Finale',
    tagline: 'Race through five campus landmarks and celebrate with brown-sugar boba.',
    moods: ['fun', 'adventurous'],
    budgets: ['low', 'medium'],
    times: ['morning', 'afternoon'],
    activities: ['outdoor', 'creative'],
    estimatedCost: '$14 – $22',
    duration: '2 hrs',
    accentEmoji: '🧋',
    vibeNote: 'High-energy laughs with zero awkward silence.',
    steps: [
      {
        label: 'Kickoff',
        spot: 'Campus Quad Fountain',
        detail: 'Create a 5-clue mini photo challenge across hidden campus spots.',
      },
      {
        label: 'Refuel',
        spot: 'Late-Afternoon Boba Bar',
        detail: 'Customize each other’s dream topping combo.',
      },
      {
        label: 'Wrap-Up',
        spot: 'Library Terrace Sunset',
        detail: 'Crown the best photo of the day and set it as the chat icon.',
      },
    ],
    icebreaker: 'What is the weirdest hidden corner on campus you’ve discovered?',
  },
];
