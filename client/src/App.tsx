import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";

import Home from "@/pages/Home";
import Search from "@/pages/Search";
import DoctorProfile from "@/pages/DoctorProfile";
import Booking from "@/pages/Booking";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import PatientDashboard from "@/pages/PatientDashboard";
import DoctorDashboard from "@/pages/DoctorDashboard";
import DoctorSchedule from "@/pages/DoctorSchedule";
import Messages from "@/pages/Messages";
import Subscriptions from "@/pages/Subscriptions";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={Search} />
      <Route path="/doctors" component={Search} />
      <Route path="/doctor/:id" component={DoctorProfile} />
      <Route path="/booking/:id" component={Booking} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={PatientDashboard} />
      <Route path="/appointments" component={PatientDashboard} />
      <Route path="/doctor/dashboard" component={DoctorDashboard} />
      <Route path="/doctor/schedule" component={DoctorSchedule} />
      <Route path="/doctor/appointments" component={DoctorDashboard} />
      <Route path="/messages" component={Messages} />
      <Route path="/subscriptions" component={Subscriptions} />
      <Route path="/admin" component={AdminDashboard} />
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
