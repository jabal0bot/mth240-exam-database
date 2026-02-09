# Frontend Guide

This document describes the frontend architecture, structure, and development practices for Arkived.

## Tech Stack

- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Routing**: React Router v7.9.1
- **Styling**: Tailwind CSS 4.0.0
- **TypeScript**: 5.9.3
- **Math Rendering**: KaTeX 0.16.28
- **Icons**: Lucide React 0.562.0
- **UI Components**: Radix UI primitives
- **Animations**: Framer Motion (for IBP Premium)
- **Dependencies**: 30+ packages total

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── analysis/     # Analysis-specific components
│   │   ├── auth/         # Authentication components
│   │   ├── ibp/          # IBP Premium components (6 files)
│   │   │   ├── IBPBriefingPage.tsx
│   │   │   ├── IBPOverview.tsx
│   │   │   ├── IBPType1.tsx
│   │   │   ├── IBPType2.tsx
│   │   │   ├── IBPType3.tsx
│   │   │   └── IBPFinder.tsx
│   │   └── ui/           # Base UI components (Radix)
│   ├── contexts/         # React Context providers
│   │   └── AuthContext.tsx
│   ├── data/             # Static data and presets
│   │   ├── midtermPresets.ts
│   │   ├── techniqueMetadata.ts (894 lines)
│   │   └── ibpTypes.ts   # IBP 3-Type metadata
│   ├── hooks/            # Custom React hooks
│   │   ├── use-mobile.ts
│   │   └── useApi.ts
│   ├── layouts/          # Page layouts
│   │   └── CourseLayout.tsx
│   ├── lib/              # Utility libraries
│   │   ├── api.ts        # API client
│   │   ├── midtermStorage.ts
│   │   └── utils.ts
│   ├── pages/            # Page components
│   │   ├── course/       # Course-related pages
│   │   │   ├── CoursePractice.tsx  # Index card UI
│   │   │   └── ...
│   │   ├── DashboardPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── UpgradePage.tsx
│   ├── sections/         # Landing page sections
│   ├── types/            # TypeScript type definitions
│   │   ├── analysis.ts
│   │   └── midterm.ts
│   ├── utils/            # Utility functions
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## Routing Structure

### Route Configuration

```typescript
// App.tsx
<BrowserRouter>
  <Routes>
    {/* Public routes */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/login" element={<LoginPage />} />

    {/* Protected routes */}
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    <Route path="/upgrade" element={<ProtectedRoute><UpgradePage /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

    {/* Course routes (nested) */}
    <Route path="/course/:slug" element={<ProtectedRoute><CourseLayout /></ProtectedRoute>}>
      <Route index element={<CourseHome />} />
      <Route path="analysis" element={<CourseAnalysis />} />
      <Route path="analysis/chapter/:chapterId" element={<CourseAnalysisChapter />} />
      <Route path="analysis/:topicId" element={<TopicAnalysisDetail />} />
      <Route path="practice" element={<CoursePractice />} />
      <Route path="archive" element={<CourseArchive />} />
      <Route path="archive/midterm/:difficulty" element={<CourseMidterm />} />
      <Route path="question/:id" element={<QuestionPage />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
</BrowserRouter>
```

### Route Protection

```typescript
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === 'true';

  if (isLoading) {
    return <div className="min-h-screen bg-paper-cream flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated && !isDemo) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

## State Management

### AuthContext

Global authentication state using React Context:

```typescript
// contexts/AuthContext.tsx
interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  login: (token: string) => void;
  logout: () => void;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // Validate token on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('session');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const isValid = await validateToken(token);
      if (isValid) {
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('session');
      }
      setIsLoading(false);
    };

    checkAuthStatus();
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Usage in components
const { isAuthenticated, user, logout } = useAuth();
```

### Local State

Component-level state using `useState` and `useEffect`:

```typescript
export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    const load = async () => {
      const me = await apiGet<{ user: User }>('/api/auth/me');
      setUser(me.user);
      
      const courseResp = await apiGet<{ courses: Course[] }>('/api/courses');
      setCourses(courseResp.courses);
    };
    load();
  }, []);

  return (/* ... */);
}
```

## API Client

### Configuration

```typescript
// lib/api.ts
export const API_URL = import.meta.env.VITE_API_URL || '';

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('session');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}
```

### Usage

```typescript
// In components
const courses = await apiGet<{ courses: Course[] }>('/api/courses');

const result = await apiPost<{ success: boolean }>('/api/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});
```

## Styling with Tailwind CSS

### Custom Theme

```css
/* index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --paper-cream: #F9F7F4;
    --paper-aged: #F5F1E8;
    --ink-black: #1A1A1A;
    --pencil-gray: #6B7280;
    --blueprint-navy: #1E3A5F;
    --stamp-red: #C1272D;
  }
}
```

### Component Styling

```typescript
// Using Tailwind classes
<div className="min-h-screen bg-paper-cream">
  <h1 className="font-serif text-5xl text-ink-black">
    Topic Analysis
  </h1>
  <p className="font-sans text-pencil-gray">
    Frequency analysis of exam topics
  </p>
</div>

// Conditional classes
<button className={`
  px-4 py-2 
  ${isActive ? 'bg-blueprint-navy text-white' : 'bg-gray-200 text-gray-700'}
  hover:opacity-80 transition-opacity
`}>
  Click me
</button>
```

### Custom Components

```typescript
// components/ui/button.tsx (Radix UI + Tailwind)
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-blueprint-navy text-white hover:bg-ink-black",
        outline: "border border-ink-black bg-transparent hover:bg-paper-aged",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
```

## Key Pages

### Landing Page (`/`)

- Public-facing homepage
- Hero section with value proposition
- Topic breakdown preview
- Study flow explanation
- Contact form

### Dashboard (`/dashboard`)

- Protected route
- Course list with stats
- Quick actions (upgrade, profile)
- Credit balance display

### Course Home (`/course/:slug`)

- Course overview
- Navigation to analysis, practice, archive
- Exam stats

### Course Analysis (`/course/:slug/analysis`)

- Chapter-level frequency analysis
- Costs 2 credits
- Interactive chapter cards
- Scatter layout design

### Practice (`/course/:slug/practice`)

- Index card UI with topic selection cards
- Engineering Library aesthetic
- Credit deduction per question (1 credit each)
- Technique-based practice
- Question bundles (1 credit per question)
- Customizable filters

### IBP Premium (`/course/:slug/ibp/:topicId`) - NEW

- Premium briefing system with 3-Type classification
- Engineering Binder aesthetic with tab navigation
- Tabs: Overview, Type 1, Type 2, Type 3, Finder
- Curated content from `worker/src/data/ibp-content.json`
- Type metadata from `frontend/src/data/ibpTypes.ts`
- Animated transitions with Framer Motion
- 6 components in `frontend/src/components/ibp/`

### Midterm Generator (`/course/:slug/archive/midterm/:difficulty`)

- Custom midterm generation
- Preset configurations
- Costs 2-4 credits based on difficulty

## Component Organization

### Reusable Components

```typescript
// components/Navbar.tsx
export default function Navbar({ credits, plan, userName }: NavbarProps) {
  return (
    <nav className="border-b border-ink-black/10">
      <div className="flex items-center justify-between px-8 py-4">
        <Link to="/dashboard">Arkived</Link>
        <div className="flex items-center gap-4">
          <span>{plan === 'unlimited' ? 'UNLIMITED' : `${credits} CREDITS`}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}
```

### Layout Components

```typescript
// layouts/CourseLayout.tsx
export default function CourseLayout() {
  const { slug } = useParams();
  
  return (
    <div className="min-h-screen bg-paper-cream">
      <Navbar />
      <CourseNav slug={slug} />
      <main>
        <Outlet />  {/* Nested routes render here */}
      </main>
    </div>
  );
}
```

## Development Workflow

### Local Development

```bash
# Install dependencies
npm install

# Start dev server (with API proxy)
npm run dev

# Access at http://localhost:5173
```

### Vite Configuration

```typescript
// vite.config.ts
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://arkived.clawdbotinstaller.workers.dev',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
```

### Environment Variables

```bash
# .env.local
VITE_API_URL=http://localhost:8787  # For local worker development
# or leave empty to use proxy
```

## Build and Deployment

### Production Build

```bash
# Build for production
npm run build

# Output: dist/
# - index.html
# - assets/
#   - *.js
#   - *.css
```

### Deployment to Cloudflare Pages

```bash
# Build command
npm run build

# Output directory
dist

# Environment variables (Cloudflare Pages dashboard)
# None required (API_URL defaults to same origin)
```

## Best Practices

### 1. Type Safety

```typescript
// Define types for API responses
interface User {
  id: string;
  email: string;
  credits: number;
  plan: 'free' | 'starter' | 'unlimited';
}

// Use types in components
const [user, setUser] = useState<User | null>(null);
```

### 2. Error Handling

```typescript
try {
  const data = await apiGet('/api/courses');
  setCourses(data.courses);
} catch (error) {
  console.error('Failed to load courses:', error);
  setError('Failed to load courses. Please try again.');
}
```

### 3. Loading States

```typescript
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const load = async () => {
    setIsLoading(true);
    try {
      const data = await apiGet('/api/courses');
      setCourses(data.courses);
    } finally {
      setIsLoading(false);
    }
  };
  load();
}, []);

if (isLoading) return <LoadingSpinner />;
```

### 4. Accessibility

```typescript
<button
  onClick={handleClick}
  aria-label="Open analysis"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
>
  Analyze
</button>
```

### 5. Performance

```typescript
// Lazy load routes
const CourseAnalysis = lazy(() => import('./pages/course/CourseAnalysis'));

// Memoize expensive computations
const sortedCourses = useMemo(() => {
  return courses.sort((a, b) => b.examCount - a.examCount);
}, [courses]);

// Debounce search input
const debouncedSearch = useDebouncedCallback((value) => {
  setSearchQuery(value);
}, 300);
```

## Testing

### Manual Testing Checklist

- [ ] Login/logout flow
- [ ] Protected route redirection
- [ ] Credit deduction
- [ ] API error handling
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Accessibility (keyboard navigation, screen readers)

### Browser Testing

- Chrome/Edge (Chromium)
- Firefox
- Safari (macOS/iOS)

## Troubleshooting

### Common Issues

**Issue**: API requests fail with CORS error
- **Solution**: Check Vite proxy configuration or CORS settings in worker

**Issue**: Routes return 404 on refresh
- **Solution**: Ensure SPA fallback is configured in Cloudflare Pages

**Issue**: Styles not applying
- **Solution**: Check Tailwind configuration and ensure classes are not purged

**Issue**: Session not persisting
- **Solution**: Check localStorage and token validation logic

## Future Enhancements

1. **Progressive Web App (PWA)**: Add service worker for offline support
2. **Dark Mode**: Implement theme switching
3. **Internationalization**: Add multi-language support
4. **Analytics**: Track user behavior and feature usage
5. **Real-time Updates**: WebSocket for live notifications
6. **Optimistic UI**: Update UI before API confirmation
7. **Code Splitting**: Further optimize bundle size
