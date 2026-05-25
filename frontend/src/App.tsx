import { Toaster } from "react-hot-toast";
import { LoginView } from "./components/LoginView";
import { HomeView } from "./components/HomeView";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppContent() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <HomeView /> : <LoginView />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "transparent",
            boxShadow: "none",
            padding: 0,
          },
        }}
      />
      <div className="app-shell">
        <AppContent />
      </div>
    </AuthProvider>
  );
}
