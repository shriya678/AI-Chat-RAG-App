import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useChatSocket } from '../hooks/useChatSocket';
import Sidebar from './Sidebar';
import ChatMain from './ChatMain';

export default function ChatScreen() {
  const { token } = useAuth();

  // Restore the last-selected room across page refreshes.
  const [activeRoom, setActiveRoom] = useState(() => {
    const saved = sessionStorage.getItem('activeRoom');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (activeRoom) sessionStorage.setItem('activeRoom', JSON.stringify(activeRoom));
    else sessionStorage.removeItem('activeRoom');
  }, [activeRoom]);

  const { messages, typing, sendMessage, startTyping, stopTyping } = useChatSocket(
    token,
    activeRoom?._id,
  );

  return (
    <div id="chat-screen" className="screen">
      <Sidebar activeRoom={activeRoom} onSelectRoom={setActiveRoom} />
      <ChatMain
        activeRoom={activeRoom}
        messages={messages}
        typing={typing}
        sendMessage={sendMessage}
        startTyping={startTyping}
        stopTyping={stopTyping}
      />
    </div>
  );
}
