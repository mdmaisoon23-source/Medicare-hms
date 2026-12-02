import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<PatientRegistration />} />
            <Route path="patients/list" element={<PatientList />} />
            <Route path="appointments" element={<AppointmentBooking />} />
            <Route path="appointments/list" element={<AppointmentList />} />
            <Route path="queue" element={<LiveTokenQueue />} />
            <Route path="billing" element={<BillingDesk />} />
          </Route>
          <Route path="login" element={<Login />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
}

// Placeholder components - will be replaced with full implementations
function Dashboard() { return <div className="p-6"><h1 className="text-2xl font-bold">Dashboard</h1><p>Reception dashboard - today's appointments, walk-in counter, live token queue</p></div>; }
function PatientRegistration() { return <div className="p-6"><h1 className="text-2xl font-bold">Patient Registration</h1><p>Register new patient and generate UHID</p></div>; }
function PatientList() { return <div className="p-6"><h1 className="text-2xl font-bold">Patient List</h1><p>View all registered patients</p></div>; }
function AppointmentBooking() { return <div className="p-6"><h1 className="text-2xl font-bold">Appointment Booking</h1><p>Book appointments with doctors</p></div>; }
function AppointmentList() { return <div className="p-6"><h1 className="text-2xl font-bold">Appointment List</h1><p>View and manage appointments</p></div>; }
function LiveTokenQueue() { return <div className="p-6"><h1 className="text-2xl font-bold">Live Token Queue</h1><p>View current token and next patient</p></div>; }
function BillingDesk() { return <div className="p-6"><h1 className="text-2xl font-bold">Billing Desk</h1><p>Create bills and collect payments</p></div>; }
function Login() { return <div className="p-6"><h1 className="text-2xl font-bold">Login</h1><p>Sign in to reception portal</p></div>; }

export default App;
