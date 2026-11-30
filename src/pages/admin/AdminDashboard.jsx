import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminHeader from '../../components/admin/AdminHeader'

// Import admin pages (we'll create these)
import DashboardOverview from './DashboardOverview'
import AllOrders from './orders/AllOrders'
import CreateOrder from './orders/CreateOrder'
import OrdersByStatus from './orders/OrdersByStatus'
import ClaimManagement from './ClaimManagement'
import FileManagement from './FileManagement'
import ActivityLogs from './ActivityLogs'
import AdminManagement from './AdminManagement'
import WebsiteSettings from './WebsiteSettings'
import CustomizeHomepage from './CustomizeHomepage'
import Notes from './Notes'
import PaymentProofs from './PaymentProofs'

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-[#f4f7fb] dark:bg-[#0b1220] overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 max-w-[1400px] w-full mx-auto">
          <Routes>
            <Route path="/" element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardOverview />} />
            <Route path="orders" element={<AllOrders />} />
            <Route path="orders/create" element={<CreateOrder />} />
            <Route path="orders/waiting" element={<OrdersByStatus status="MENUNGGU" />} />
            <Route path="orders/processing" element={<OrdersByStatus status="DIPROSES" />} />
            <Route path="orders/revision" element={<OrdersByStatus status="REVISI" />} />
            <Route path="orders/completed" element={<OrdersByStatus status="SELESAI" />} />
            <Route path="orders/cancelled" element={<OrdersByStatus status="DIBATALKAN" />} />
            <Route path="claims" element={<ClaimManagement />} />
            <Route path="files" element={<FileManagement />} />
            <Route path="logs" element={<ActivityLogs />} />
            <Route path="admins" element={<AdminManagement />} />
            <Route path="settings" element={<WebsiteSettings />} />
            <Route path="customize" element={<CustomizeHomepage />} />
            <Route path="notes" element={<Notes />} />
            <Route path="payment-proofs" element={<PaymentProofs />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
