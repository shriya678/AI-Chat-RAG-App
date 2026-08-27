import { useEffect, useState } from 'react';
import { api } from '../api';

export default function RoomList({ activeRoom, onSelectRoom }) {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/rooms').then(setRooms).catch((err) => setError(err.message));
  }, []);

  async function onCreate() {
    const name = window.prompt('Room name:');
    if (!name?.trim()) return;
    try {
      const room = await api.post('/api/rooms', { name: name.trim() });
      setRooms((prev) => [...prev, room]);
    } catch (err) {
      window.alert(err.message);
    }
  }

  return (
    <>
      <ul id="room-list">
        {rooms.map((r) => (
          <li
            key={r._id}
            className={activeRoom?._id === r._id ? 'active' : ''}
            onClick={() => onSelectRoom(r)}
          >
            # {r.name}
          </li>
        ))}
      </ul>
      {error && <div className="error-msg">{error}</div>}
      <button id="create-room-btn" onClick={onCreate}>+ New Room</button>
    </>
  );
}
