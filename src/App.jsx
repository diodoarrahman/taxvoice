import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

const LandingPage        = lazy(() => import('./pages/LandingPage'))
const LoginPage          = lazy(() => import('./pages/LoginPage'))
const RegisterPage       = lazy(() => import('./pages/RegisterPage'))
const PayTaxesPage       = lazy(() => import('./pages/PayTaxesPage'))
const SimulatorPage      = lazy(() => import('./pages/SimulatorPage'))
const KnowledgePage      = lazy(() => import('./pages/KnowledgePage'))
const CreatePostPage     = lazy(() => import('./pages/CreatePostPage'))
const KnowledgeDetailPage = lazy(() => import('./pages/KnowledgeDetailPage'))
const CommunityPage      = lazy(() => import('./pages/CommunityPage'))
const CommunityDetailPage = lazy(() => import('./pages/CommunityDetailPage'))
const ImpactPage         = lazy(() => import('./pages/ImpactPage'))
const ProfilePage        = lazy(() => import('./pages/ProfilePage'))
const NotFoundPage       = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="page-loader" aria-label="Memuat halaman…" />}>
          <Routes>
            {/* Public routes - tanpa sidebar */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Authenticated routes - dengan sidebar */}
            <Route element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>}>
              <Route path="/pay-taxes" element={<PayTaxesPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/knowledge/:id" element={<KnowledgeDetailPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/community/new" element={<CreatePostPage />} />
              <Route path="/community/:id" element={<CommunityDetailPage />} />
              <Route path="/impact" element={<ImpactPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
