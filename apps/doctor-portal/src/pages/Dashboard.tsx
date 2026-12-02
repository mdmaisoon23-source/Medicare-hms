import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";

export default function Dashboard() {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load dashboard stats from API
    setTimeout(() => setLoading(false), 500);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to MediCare HMS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Total Patients</h3>
          <p className="text-2xl font-bold">{loading ? <span className="animate-pulse">--</span> : stats.patients || 0}</p>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Today's Appointments</h3>
          <p className="text-2xl font-bold">{loading ? <span className="animate-pulse">--</span> : stats.appointments || 0}</p>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Pending Consultations</h3>
          <p className="text-2xl font-bold">{loading ? <span className="animate-pulse">--</span> : stats.consultations || 0}</p>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Revenue Today</h3>
          <p className="text-2xl font-bold">{loading ? <span className="animate-pulse">--</span> : stats.revenue || "₹0"}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button className="w-full px-4 py-2 text-left bg-indigo-50 text-indigo-700 rounded border border-indigo-100 hover:bg-indigo-100">Register Patient</button>
            <button className="w-full px-4 py-2 text-left bg-white text-gray-700 rounded border border-gray-200 hover:bg-gray-50">Book Appointment</button>
            <button className="w-full px-4 py-2 text-left bg-white text-gray-700 rounded border border-gray-200 hover:bg-gray-50">View Token Queue</button>
          </div>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <div className="text-sm">New patient registered</div>
              <span className="text-xs text-gray-400 ml-auto">5 min ago</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <div className="text-sm">Appointment booked</div>
              <span className="text-xs text-gray-400 ml-auto">12 min ago</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
