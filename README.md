# Project: DILEMMA - Dual Identity Life Management System

## Core Concept

An app that embodies the duality within every ambitious person:

- **LIGHT MODE (Day Self)**: Rest, recovery, relationships, self-care, normal life
- **DARK MODE (Night Self)**: Hustle, grind, work, mission mode, warrior mentality

The app uses **karma/balance symbolism** - every action in one mode affects the balance. The "dilemma" is finding equilibrium between grinding hard and living well.

**App Name**: DILEMMA
**Tagline**: "Balance Your Duality"

---

## Design Philosophy

### Visual Identity

- **Light Mode**: Warm, serene, zen-like (think morning sun, meditation, peace)
- **Dark Mode**: Electric, focused, intense (think midnight coding, deep work, flow state)
- **Core Symbol**: Karma wheel / Yin-Yang inspired balance indicator
- **Aesthetic**: Modern minimalist with dramatic mode transitions
- **Color Story**: Sunrise (light) ↔ Midnight (dark)

### Thematic Elements

- No copyrighted characters or symbols
- Original iconography inspired by duality concepts:
  - Day/Night
  - Sun/Moon
  - Calm/Storm
  - Rest/Action
  - Human/Warrior

---

## Tech Stack

### Frontend

- **Framework**: React Native (Expo)
- **UI Components**: React Native Reusables + custom themed components
- **State Management**: Zustand
- **Navigation**: React Navigation v6
- **Animations**: React Native Reanimated + Moti
- **Haptics**: expo-haptics
- **Gestures**: react-native-gesture-handler
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **Charts**: react-native-chart-kit
- **Icons**: Custom icon set + Lucide React Native

### Backend

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: Passport.js (OAuth) + JWT + bcrypt
- **OAuth Providers**: Google, GitHub
- **Validation**: Zod
- **CORS**: cors middleware
- **Rate Limiting**: express-rate-limit

---

## Database Schema (PostgreSQL with Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String?
  name          String
  username      String    @unique
  avatar        String?
  provider      String?
  providerId    String?

  // Profile stats
  currentMode      String  @default("light")  // "light" or "dark"
  totalLightTime   Int     @default(0)  // in seconds
  totalDarkTime    Int     @default(0)
  karmaBalance     Int     @default(0)  // -100 to +100 (negative = too much dark, positive = too much light)
  longestStreak    Int     @default(0)

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  tasks         Task[]
  habits        Habit[]
  habitLogs     HabitLog[]
  timeLogs      TimeLog[]
  dailyCheckins DailyCheckin[]
  circuitBreakers CircuitBreaker[]
}

enum Mode {
  LIGHT  // Day self - rest, life, balance
  DARK   // Night self - hustle, work, grind
}

model Task {
  id          String    @id @default(uuid())
  userId      String
  mode        Mode
  title       String
  completed   Boolean   @default(false)
  priority    Int       @default(0)  // 1-5
  order       Int       @default(0)
  createdAt   DateTime  @default(now())
  completedAt DateTime?

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum HabitType {
  NEGATIVE  // Bad habits - drains karma
  POSITIVE  // Good habits - builds karma
}

model Habit {
  id           String     @id @default(uuid())
  userId       String
  name         String
  type         HabitType
  mode         Mode       // Which mode this habit belongs to
  icon         String?
  karmaImpact  Int        @default(0)  // How much this affects balance
  replacements String[]   // Healthy alternatives
  color        String     @default("#666666")
  createdAt    DateTime   @default(now())

  user         User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  logs         HabitLog[]

  @@unique([userId, name])
}

model HabitLog {
  id          String   @id @default(uuid())
  userId      String
  habitId     String
  loggedAt    DateTime @default(now())
  notes       String?
  karmaChange Int      @default(0)  // Karma gained or lost

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  habit       Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
}

model TimeLog {
  id          String   @id @default(uuid())
  userId      String
  mode        Mode
  startTime   DateTime
  endTime     DateTime?
  duration    Int?     // in seconds
  energyLevel Int?     // 1-5

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model DailyCheckin {
  id          String   @id @default(uuid())
  userId      String
  date        DateTime @default(now())
  mode        Mode
  timeOfDay   String   // "morning" or "evening"
  mood        Int      // 1-5
  energy      Int      // 1-5
  notes       String?

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, date, timeOfDay, mode])
}

model CircuitBreaker {
  id          String   @id @default(uuid())
  userId      String
  mode        Mode     // Which mode to lock (usually DARK)
  startTime   String   // "22:00"
  endTime     String   // "06:00"
  enabled     Boolean  @default(true)
  message     String   @default("Rest is part of the journey")

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## API Endpoints

### Authentication

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
GET    /api/auth/google
GET    /api/auth/google/callback
GET    /api/auth/github
GET    /api/auth/github/callback
GET    /api/auth/me
POST   /api/auth/logout
```

### Profile

```
GET    /api/profile              - Get user profile with stats
PATCH  /api/profile              - Update profile
POST   /api/profile/switch       - Switch mode (Light ↔ Dark)
GET    /api/profile/stats        - Detailed statistics
GET    /api/profile/karma        - Get karma balance and history
```

### Tasks

```
GET    /api/tasks                - Get tasks (query: ?mode=light/dark)
POST   /api/tasks                - Create task
PATCH  /api/tasks/:id            - Update task
DELETE /api/tasks/:id            - Delete task
PATCH  /api/tasks/:id/complete   - Toggle completion
```

### Habits

```
GET    /api/habits               - Get habits (query: ?type=negative/positive)
POST   /api/habits               - Create habit
PATCH  /api/habits/:id           - Update habit
DELETE /api/habits/:id           - Delete habit
POST   /api/habits/:id/log       - Log habit (updates karma)
GET    /api/habits/:id/streak    - Get streak
GET    /api/habits/balance       - Get habit balance for karma wheel
```

### Time Tracking

```
GET    /api/time-logs/active     - Get active timer
POST   /api/time-logs/start      - Start timer
POST   /api/time-logs/stop       - Stop timer
GET    /api/time-logs/weekly     - Weekly breakdown
GET    /api/time-logs/balance    - Time balance between modes
```

### Daily Check-ins

```
POST   /api/checkins             - Create check-in
GET    /api/checkins/today       - Today's check-ins
GET    /api/checkins/streak      - Check-in streak
```

### Circuit Breakers

```
GET    /api/circuit-breakers     - Get breakers
POST   /api/circuit-breakers     - Create breaker
PATCH  /api/circuit-breakers/:id - Update breaker
DELETE /api/circuit-breakers/:id - Delete breaker
GET    /api/circuit-breakers/check - Check if locked
```

### Dashboard

```
GET    /api/dashboard/overview   - Overall stats
GET    /api/dashboard/balance    - Light vs Dark balance
GET    /api/dashboard/karma      - Karma trends
GET    /api/dashboard/habits     - Habit patterns
GET    /api/dashboard/weekly     - Weekly review
```

---

## App Structure & Screens

### Navigation Flow

```
Auth Stack (if not logged in)
├── Welcome Screen (Animated intro)
├── Login Screen
└── Register Screen

Main Stack (after login)
├── Profile Screen (HOME) ⭐
│   ├── Identity Display
│   ├── Karma Balance Indicator
│   ├── Active Timer
│   └── Mode Switch Button
├── Tasks Screen
│   ├── Light Mode Tasks
│   └── Dark Mode Tasks
├── Habits Screen ☯️ (KARMA WHEEL) ⭐
│   ├── Balance Visualization
│   ├── Negative Habits (left side)
│   └── Positive Habits (right side)
├── Dashboard Screen
│   ├── Time Balance
│   ├── Karma Trends
│   └── Weekly Review
└── Settings Screen
    ├── Profile settings
    ├── Circuit Breakers
    └── Notifications
```

---

## Screen Designs

### 1. Profile Screen (HOME PAGE) ⭐

**Layout:**

```
┌─────────────────────────────────────┐
│  [⚙️]        DILEMMA         [🔔]   │
├─────────────────────────────────────┤
│                                      │
│  ┌────────────────────────────────┐ │
│  │   [IDENTITY CARD]              │ │
│  │                                │ │
│  │   ┌──────┐                     │ │
│  │   │ 👤   │   @username         │ │
│  │   │Avatar│   Name              │ │
│  │   └──────┘                     │ │
│  │                                │ │
│  │   Current: DARK MODE 🌙         │ │
│  │   Active: 02:34:12             │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌─── KARMA BALANCE ───────────────┐ │
│  │                                │ │
│  │      ☯️                         │ │
│  │   [========│=========]          │ │
│  │   LIGHT    │    DARK            │ │
│  │   42%      │    58%             │ │
│  │                                │ │
│  │   Balance: Slightly Dark       │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌─── TODAY'S PROGRESS ───────────┐ │
│  │  ✓ Morning meditation           │ │
│  │  ✓ Complete work sprint         │ │
│  │  ⚪ Evening walk                 │ │
│  │  ⚪ Code review                  │ │
│  └────────────────────────────────┘ │
│                                      │
│  ┌─── CURRENT STREAKS ────────────┐ │
│  │  🔥 7 days - No smoking         │ │
│  │  ⚡ 3 days - Daily exercise      │ │
│  └────────────────────────────────┘ │
│                                      │
│  [SWITCH MODE] 🌓                   │
│                                      │
└─────────────────────────────────────┘
```

**Key Features:**

- **Identity Card**: Shows current mode, timer, user info
- **Karma Balance**: Visual indicator of light/dark balance
- **Quick Tasks**: Preview of today's tasks
- **Streak Display**: Current habit streaks
- **Mode Switch**: Animated transformation button

---

### 2. Habits Screen (KARMA WHEEL) ☯️ ⭐

**This is the centerpiece of habit management**

**Layout:**

```
┌─────────────────────────────────────┐
│         HABIT BALANCE                │
├─────────────────────────────────────┤
│                                      │
│          [KARMA WHEEL]               │
│                                      │
│        ⚫ NEGATIVE ◯ POSITIVE        │
│           ╱    ☯️    ╲              │
│          ╱            ╲             │
│    ┌─────┐          ┌─────┐        │
│    │ 🚬  │          │ 💪  │        │
│    │Smoke│          │ Gym │        │
│    │ -5  │          │ +5  │        │
│    └─────┘          └─────┘        │
│                                      │
│    ┌─────┐          ┌─────┐        │
│    │ 📱  │          │ 📚  │        │
│    │Scroll│         │Read │        │
│    │ -3  │          │ +3  │        │
│    └─────┘          └─────┘        │
│                                      │
│  [─────────☯️─────────]             │
│  -50 ←  Balance  → +50              │
│      Current: +12                    │
│                                      │
│  💡 Tip: Balance is key to growth   │
│                                      │
└─────────────────────────────────────┘
```

**Karma Wheel Concept:**

- **Center**: Large ☯️ symbol that rotates based on balance
- **Left Side**: Negative habits (red/dark tones)
- **Right Side**: Positive habits (green/light tones)
- **Balance Bar**: Shows current karma (-100 to +100)
- **Interactive**: Tap habit to log it
  - Negative habits: Wheel tilts left (darker)
  - Positive habits: Wheel tilts right (lighter)

**Visual Feedback:**

- Wheel **pulses** when you log a habit
- **Smooth rotation** animation as balance changes
- **Color gradient** on the balance bar
- **Haptic feedback** when logging

**Balance States:**

```
-100 to -50: "Severely Imbalanced - Focus on positives"
-49 to -20:  "Tilting Dark - Add healthy habits"
-19 to +19:  "Balanced - Great work!" ☯️
+20 to +49:  "Tilting Light - Don't forget to push"
+50 to +100: "Too Much Rest - Time to grind"
```

---

### 3. Mode Switch Animation

When user switches mode:

1. Screen **dims** with fade effect
2. Sun 🌞 transforms to Moon 🌙 (or vice versa)
3. **Whoosh sound** + haptic feedback
4. Theme **transitions** smoothly (0.8s animation)
5. Timer **automatically starts** for new mode
6. Toast: "Welcome to [MODE] mode"

---

## Design System

### Color Palette

**Light Mode (Day Self)**

```typescript
const lightColors = {
  background: "#FFF9F0", // Warm white
  card: "#FFFFFF",
  primary: "#FF9F43", // Sunrise orange
  secondary: "#FFD93D", // Golden yellow
  text: "#2C3E50",
  textSecondary: "#7F8C8D",
  accent: "#FEE4CA",
  success: "#6BCF7F",
  shadow: "rgba(0,0,0,0.08)",
  karma: {
    positive: "#00D2A0", // Teal green
    negative: "#FF6B6B", // Soft red
    neutral: "#95A5A6", // Gray
  },
};
```

**Dark Mode (Night Self)**

```typescript
const darkColors = {
  background: "#0D1117", // Deep dark
  card: "#161B22",
  primary: "#58A6FF", // Electric blue
  secondary: "#8B5CF6", // Purple accent
  text: "#E6EDF3",
  textSecondary: "#8B949E",
  accent: "#21262D",
  danger: "#F85149",
  success: "#3FB950",
  shadow: "rgba(88, 166, 255, 0.15)",
  karma: {
    positive: "#3FB950", // Bright green
    negative: "#F85149", // Bright red
    neutral: "#6E7681", // Gray
  },
};
```

### Typography

**Light Mode**

- Headings: Poppins (rounded, friendly)
- Body: Inter
- Weights: 400-600

**Dark Mode**

- Headings: Space Grotesk (modern, techy)
- Body: IBM Plex Sans
- Weights: 500-700

### Icon System

Create custom icon set:

- **Mode Icons**: Sun ☀️ / Moon 🌙
- **Habits**:
  - Negative: 🚬 📱 🎮 🍺 (red tint)
  - Positive: 💪 📚 🧘 💧 😴 (green tint)
- **Karma**: ☯️ (center symbol)
- **Balance**: ⚖️
- **Streak**: 🔥
- **Timer**: ⏱️

---

## Key Components

### 1. Karma Wheel Component

```typescript
<KarmaWheel
  balance={12}  // -100 to +100
  negativeHabits={[...]}
  positiveHabits={[...]}
  onHabitLog={(habitId, type) => {}}
  animated={true}
/>
```

**Features:**

- Rotates based on balance (-90° to +90°)
- Glows when balanced (☯️ in center pulses)
- Tilts dramatically when imbalanced
- Smooth physics-based rotation

### 2. Balance Bar

```typescript
<BalanceBar value={12} min={-100} max={100} showLabels={true} gradient={true} />
```

**Visual:**

```
[🔴━━━━━━━━●━━━━━━━━🟢]
      -50    12    +50
```

### 3. Habit Card

```typescript
<HabitCard
  name="Morning Run"
  type="positive"
  karmaImpact={+5}
  streak={7}
  lastLogged="2 hours ago"
  onLog={() => {}}
  mode="light"
/>
```

### 4. Mode Switch Button

```typescript
<ModeSwitchButton
  currentMode="dark"
  onSwitch={async () => {}}
  loading={false}
/>
```

**Design:**

- Large circular button
- Shows current mode icon
- Smooth rotation animation on press
- Gradient background

### 5. Identity Card

```typescript
<IdentityCard
  mode="dark"
  username="@nightowl"
  avatar="url"
  activeTimer="02:34:12"
  karmaBalance={12}
/>
```

---

## Default Data

### On User Registration

**Modes (2)**

1. **Light Mode** - Day self
2. **Dark Mode** - Night self

**Default Tasks**

_Light Mode:_

- "Morning meditation"
- "Healthy breakfast"
- "Evening walk"
- "Call family/friend"

_Dark Mode:_

- "Deep work session"
- "Complete main project task"
- "Learn something new"
- "Review daily progress"

**Default Negative Habits**

- Doomscrolling 📱 (karma: -3)
- Excessive Gaming 🎮 (karma: -4)
- Smoking 🚬 (karma: -5)
- Drinking 🍺 (karma: -4)
- Junk Food 🍔 (karma: -2)

**Default Positive Habits**

- Exercise 💪 (karma: +5)
- Reading 📚 (karma: +3)
- Meditation 🧘 (karma: +4)
- Hydration 💧 (karma: +2)
- 8+ Hours Sleep 😴 (karma: +5)

---

## Karma System Logic

### Karma Calculation

```typescript
// Base karma: 0
// Range: -100 to +100

// When habit logged:
if (habit.type === "NEGATIVE") {
  karma -= habit.karmaImpact;
  // Show warning if karma drops below -50
} else {
  karma += habit.karmaImpact;
  // Celebrate if karma reaches +50
}

// Decay over time (optional):
// Karma slowly drifts toward 0 (1 point per day)
// This prevents stagnation
```

### Balance Recommendations

```typescript
const getRecommendation = (karma: number) => {
  if (karma < -50) return "Focus on building positive habits";
  if (karma < -20) return "Add more healthy activities";
  if (karma > 50) return "Don't forget to push yourself";
  if (karma > 20) return "Balance is good, keep it up";
  return "Perfect balance ☯️";
};
```

### Habit Replacement Logic

```typescript
// When negative habit logged:
const replacements = {
  doomscrolling: [
    { activity: "Read 1 page", karma: +2 },
    { activity: "5 min walk", karma: +3 },
    { activity: "Drink water", karma: +1 },
  ],
  smoking: [
    { activity: "Deep breathing", karma: +3 },
    { activity: "Chew gum", karma: +1 },
    { activity: "Quick workout", karma: +4 },
  ],
  // ... etc
};

// Show modal with replacements after logging negative habit
```

---

## Animations

### 1. Mode Switch Animation

```typescript
const modeSwitch = async () => {
  // 1. Fade to black (300ms)
  await Animated.timing(opacity, {
    toValue: 0,
    duration: 300,
  }).start();

  // 2. Rotate icon (Sun → Moon)
  await Animated.spring(rotation, {
    toValue: 180,
    tension: 40,
    friction: 8,
  }).start();

  // 3. Change theme
  setTheme(newMode);

  // 4. Fade back in (300ms)
  await Animated.timing(opacity, {
    toValue: 1,
    duration: 300,
  }).start();

  // 5. Haptic
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
};
```

### 2. Karma Wheel Rotation

```typescript
// Smooth rotation based on balance
const rotation = useSharedValue(0);

useEffect(() => {
  // Map karma (-100 to +100) to rotation (-90° to +90°)
  const targetRotation = (karma / 100) * 90;

  rotation.value = withSpring(targetRotation, {
    damping: 15,
    stiffness: 100,
  });
}, [karma]);
```

### 3. Habit Log Effect

```typescript
// When habit logged:
const logEffect = () => {
  // Pulse effect
  Animated.sequence([
    Animated.spring(scale, { toValue: 1.2 }),
    Animated.spring(scale, { toValue: 1.0 }),
  ]).start();

  // Particle burst (positive habit)
  if (type === "positive") {
    showParticles("green", 20);
  } else {
    showParticles("red", 10);
  }

  // Haptic
  Haptics.notificationAsync(
    type === "positive"
      ? Haptics.NotificationFeedbackType.Success
      : Haptics.NotificationFeedbackType.Warning
  );
};
```

### 4. Balance Bar Fill

```typescript
// Smooth fill animation
const fillWidth = useSharedValue(50); // Start at center

useEffect(() => {
  // Map karma to percentage (0-100%)
  const percentage = ((karma + 100) / 200) * 100;

  fillWidth.value = withTiming(percentage, {
    duration: 500,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
}, [karma]);
```

---

## Zustand Stores

### Auth Store

```typescript
interface AuthState {
  user: User | null;
  currentMode: "light" | "dark";
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  switchMode: (mode: "light" | "dark") => Promise<void>;
  logout: () => void;
}
```

### Karma Store

```typescript
interface KarmaState {
  balance: number; // -100 to +100
  history: Array<{ date: Date; balance: number }>;
  updateKarma: (change: number) => void;
  getRecommendation: () => string;
  getBalanceState: () => "balanced" | "dark" | "light";
}
```

### Habit Store

```typescript
interface HabitState {
  habits: Habit[];
  negativeHabits: Habit[];
  positiveHabits: Habit[];
  logHabit: (habitId: string) => Promise<void>;
  getStreak: (habitId: string) => number;
  getReplacements: (habitId: string) => string[];
}
```

### Timer Store

```typescript
interface TimerState {
  activeTimer: {
    mode: "light" | "dark";
    startTime: Date;
    elapsed: number;
  } | null;
  startTimer: (mode: string) => void;
  stopTimer: () => Promise<void>;
  tick: () => void;
}
```

### Theme Store

```typescript
interface ThemeState {
  mode: "light" | "dark";
  colors: typeof lightColors | typeof darkColors;
  setMode: (mode: "light" | "dark") => void;
}
```

---

## MVP Implementation Priority

### Phase 1 (Days 1-2): Foundation

- ✅ Backend (Express + Prisma + Auth)
- ✅ Database schema with karma system
- ✅ React Native setup
- ✅ Theme system (light/dark)
- ✅ Navigation

### Phase 2 (Days 3-4): Core Features

- ✅ Profile screen (home)
- ✅ Mode switching with animation
- ✅ Tasks CRUD
- ✅ Time tracking
- ✅ Basic karma calculation

### Phase 3 (Days 5-6): Habits & Karma

- ✅ Karma wheel UI
- ✅ Habits screen with balance
- ✅ Habit logging
- ✅ Streak tracking
- ✅ Replacement suggestions
- ✅ Karma animations

### Phase 4 (Day 7): Polish

- ✅ Dashboard
- ✅ Circuit breaker
- ✅ Smooth animations
- ✅ Final UI polish

---

## Special Features

### 1. Karma Wheel Physics

- Realistic rotation with inertia
- Tilts more dramatically as imbalance increases
- "Wobbles" when logging habits
- Glows when perfectly balanced

### 2. Mode Transition

- Smooth color interpolation
- Icon morphing (Sun ↔ Moon)
- Background blur effect during transition
- Sound effect (subtle, optional)

### 3. Habit Replacement Modal

When negative habit logged:

```
┌─────────────────────────────┐
│  ⚠️ NEGATIVE HABIT LOGGED   │
│                              │
│  Smoking (-5 karma)         │
│                              │
│  Replace with:              │
│                              │
│  [Deep Breathing] +3 💚      │
│  [Drink Water] +1 💚         │
│  [Quick Walk] +4 💚          │
│                              │
│  [Maybe Later]              │
└─────────────────────────────┘
```

### 4. Balance Alerts

- **Too Dark**: "You've been grinding hard. Take a break?"
- **Too Light**: "Feeling rested? Time to tackle goals?"
- **Balanced**: "Perfect harmony ☯️"

---

## Success Criteria

MVP is complete when:

- ✅ User can register/login (OAuth + email)
- ✅ Profile screen is home with identity card
- ✅ Smooth mode switching (light ↔ dark)
- ✅ Complete theme transformation
- ✅ Tasks work per mode
- ✅ **Karma wheel displays and rotates based on balance**
- ✅ **Habits screen shows yin-yang balance**
- ✅ Habit logging updates karma in real-time
- ✅ Replacement suggestions appear
- ✅ Streaks calculate correctly
- ✅ Time tracked per mode
- ✅ Circuit breaker works
- ✅ Dashboard shows analytics
- ✅ App feels premium and smooth

---

## Build Instructions

1. **Design system first**: Colors, typography, theme switching
2. **Profile screen**: Make it beautiful and functional
3. **Karma wheel**: This is the signature feature - nail it
4. **Mode switching**: Smooth, dramatic, satisfying
5. **Habits system**: Logging, karma updates, replacements
6. **Animations**: 60fps, physics-based where appropriate
7. **Testing**: Ensure theme switching is flawless
8. **Polish**: Haptics, sounds, micro-interactions

Generate complete, production-ready code for DILEMMA. Focus on:

- **Original design** (no copyright issues)
- **Karma wheel** as the centerpiece of habits
- **Smooth duality** between light and dark modes
- **Premium feel** with animations and polish
- **Balance metaphor** throughout the app

The user should feel like they're managing their inner duality in a beautiful, meaningful way.
