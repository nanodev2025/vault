import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import RoleBasedLayout from './components/layouts/RoleBasedLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import HomePage from './pages/HomePage'
import TeamPage from './pages/TeamPage'
import DocsPage from './pages/DocsPage'
import SchedulePage from './pages/SchedulePage'
import RequestsPage from './pages/RequestsPage'
import InvitationPage from './pages/InvitationPage'
import InviteAcceptPage from './pages/InviteAcceptPage'
import LoginPage from './pages/LoginPage'
import OnboardingPage from './pages/OnboardingPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        path="/app/*"
        element={
          <ProtectedRoute>
            <RoleBasedLayout />
          </ProtectedRoute>
        }>
        <Route index element={<HomePage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="docs" element={<DocsPage />} />
        <Route path="planning" element={<SchedulePage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="invitations" element={<InvitationPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>
      <Route path="/invite/:token" element={<InviteAcceptPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
