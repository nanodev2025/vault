import React from 'react'
import AdminLayout from './AdminLayout'
import MobileLayout from './MobileLayout'
import { useAuth } from '../../lib/auth'

export default function RoleBasedLayout() {
  const { profile } = useAuth()
  const isAdmin = profile?.role === 'admin'
  return isAdmin ? <AdminLayout /> : <MobileLayout />
}
