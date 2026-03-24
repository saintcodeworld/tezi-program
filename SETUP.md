# Logistics Load Optimizer - Setup Guide

## 🚀 What's New

This refactored version includes:
- ✅ **Three.js 3D Visualization** - Interactive 3D truck loading views
- ✅ **Framer Motion** - Smooth animations throughout the UI
- ✅ **Firebase Authentication** - Secure user authentication
- ✅ **Zustand State Management** - Clean and efficient state handling
- ✅ **Proper Tailwind CSS** - No more CDN, fully configured
- ✅ **Modern Architecture** - Component-based structure with proper separation

## 📋 Prerequisites

- Node.js (v18+ recommended)
- npm or yarn
- Firebase project (for authentication)
- Google Gemini API key (for AI invoice generation)

## 🔧 Installation

1. **Clone and install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure Environment Variables:**
   
   Create a `.env` file in the root directory:
   ```env
   # Firebase Configuration
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   # Gemini AI (optional, for invoice generation)
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Firebase Setup:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use existing
   - Enable Email/Password authentication in Authentication section
   - Copy your config values to `.env`
   - *Note: Users can now register directly in the app!*

4. **Start Development Server:**
   ```bash
   npm run dev
   ```

5. **Access the Application:**
   - Open http://localhost:3000
   - **Sign up** for a new account (click "Don't have an account? Sign up")
   - Or **sign in** with existing credentials
   - Or click "Use Demo Credentials" (demo@example.com / demo123) *
   
   *Note: Demo credentials require you to create this user in Firebase first

## 🎨 Key Features

### 3D Truck Visualization
- Interactive 3D models of truck loading
- Orbit controls to rotate and zoom
- Real-time item highlighting
- Layer-by-layer view with slider control

### Authentication
- Firebase-based secure authentication
- User registration and sign-in
- Optional display name on registration
- Protected routes
- Session management with Zustand

### Smart Packing Algorithm
- 3D bin packing optimization
- Weight distribution
- Heavy-on-bottom logic
- OOG (Out of Gauge) detection

### AI Invoice Generation
- Google Gemini AI integration
- Automatic invoice creation
- Excel export
- PDF printing

## 📂 Project Structure

```
LogistcisOptim/
├── components/
│   ├── AuthPage.tsx           # Login/auth page
│   ├── ResultsDashboard.tsx   # Results overview with KPIs
│   ├── TruckVisualizer3D.tsx  # 3D truck visualization
│   └── TruckVisualizer.tsx    # Original 2D (legacy)
├── store/
│   ├── authStore.ts           # Auth state (Zustand)
│   └── appStore.ts            # App state (Zustand)
├── services/
│   ├── packingAlgorithm.ts    # 3D packing logic
│   └── geminiService.ts       # AI invoice generation
├── lib/
│   └── firebase.ts            # Firebase configuration
├── types.ts                    # TypeScript definitions
├── constants.ts                # App constants
└── App.tsx                     # Main app component
```

## 🔑 Getting Started

You have three options:

1. **Create a new account** (Recommended)
   - Click "Don't have an account? Sign up"
   - Enter your email, password, and optional display name
   - Account is created instantly via Firebase

2. **Use demo credentials**
   - Email: `demo@example.com`
   - Password: `demo123`
   - **⚠️ Note:** You must first create this user in Firebase Console

3. **Sign in with existing account**
   - Use your Firebase credentials

## 🛠️ Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🐛 Troubleshooting

### Peer Dependency Warnings
- Use `npm install --legacy-peer-deps` if you see React 19 warnings
- Three.js packages are compatible but may show peer dep warnings

### Firebase Auth Not Working
- Verify all Firebase env variables are set correctly
- Check that Email/Password auth is enabled in Firebase Console
- For sign-up: Ensure Firebase project allows new registrations
- For demo login: Create demo user in Firebase Console first

### 3D View Not Rendering
- Check browser WebGL support
- Clear browser cache
- Check console for Three.js errors

## 📝 Notes

- The original 2D visualizer is kept as `TruckVisualizer.tsx` for reference
- 3D visualizer is now the default (`TruckVisualizer3D.tsx`)
- Authentication can be easily swapped to other providers
- Invoice generation requires Gemini API key (optional feature)

## 🚀 Next Steps

1. Set up your Firebase project
2. Configure environment variables
3. Create test users
4. Upload Excel packing lists or use demo data
5. Explore 3D visualization features
6. Generate AI invoices

Enjoy your modernized logistics optimizer! 🎉
