import { useAuth } from '../AuthContext';
import RoomList from './RoomList';

export default function Sidebar({ activeRoom, onSelectRoom }) {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span id="current-username">{user?.username}</span>
        <button id="logout-btn" title="Logout" onClick={logout}>⏻</button>
      </div>
      <div className="sidebar-section">
        <h3>Rooms</h3>
        <RoomList activeRoom={activeRoom} onSelectRoom={onSelectRoom} />
      </div>
      {/* DocumentsSection lands in Phase 6 */}
    </aside>
  );
}
