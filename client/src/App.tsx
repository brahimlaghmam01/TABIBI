import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";

import Home from "@/pages/Home";
import About from "@/pages/About";
import Search from "@/pages/Search";
import DoctorProfile from "@/pages/DoctorProfile";
import Booking from "@/pages/Booking";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import PatientDashboard from "@/pages/PatientDashboard";
import DoctorDashboard from "@/pages/DoctorDashboard";
import DoctorSchedule from "@/pages/DoctorSchedule";
import Settings from "@/pages/Settings";
import Messages from "@/pages/Messages";
import Notifications from "@/pages/Notifications";
import Subscriptions from "@/pages/Subscriptions";
import AdminDashboard from "@/pages/AdminDashboard";
import HomeVisit from "@/pages/HomeVisit";
import Teleconsultation from "@/pages/Teleconsultation";
import Prescriptions from "@/pages/Prescriptions";
import Payments from "@/pages/Payments";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/search" component={Search} />
      <Route path="/doctors" component={Search} />
      {/* Doctor specific routes BEFORE param catch-all */}
      <Route path="/doctor/dashboard" component={DoctorDashboard} />
      <Route path="/doctor/schedule" component={DoctorSchedule} />
      <Route path="/doctor/appointments" component={DoctorDashboard} />
      <Route path="/doctor/settings" component={Settings} />
      {/* Param routes AFTER specifics */}
      <Route path="/doctor/:id" component={DoctorProfile} />
      <Route path="/booking/:id" component={Booking} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/dashboard" component={PatientDashboard} />
      <Route path="/appointments" component={PatientDashboard} />
      <Route path="/settings" component={Settings} />
      <Route path="/messages" component={Messages} />
      <Route path="/conversations" component={Messages} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/subscriptions" component={Subscriptions} />
      <Route path="/payments" component={Payments} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/home-visit" component={HomeVisit} />
      <Route path="/teleconsultation" component={Teleconsultation} />
      <Route path="/prescriptions" component={Prescriptions} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
