import { useAuth } from './AuthContext';
import AuthScreen from './components/AuthScreen';
import ChatScreen from './components/ChatScreen';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return user ? <ChatScreen /> : <AuthScreen />;
}
