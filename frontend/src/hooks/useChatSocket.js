import { useEffect, useRef, useState, useCallback } from 'react';
import { createSocket } from '../socket';
import { api } from '../api';

// Owns the socket, the messages array for the current room, and the typing
// indicator string. Components read/emit through the returned interface.
export function useChatSocket(token, activeRoomId) {
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(null);
  const socketRef = useRef(null);

  // Socket lifecycle: create on token, tear down on unmount / token change.
  useEffect(() => {
    if (!token) return;
    const socket = createSocket(token);
    socketRef.current = socket;

    socket.on('connect_error', (err) => {
      const AUTH_ERRORS = ['Authentication required', 'Invalid token', 'User no longer exists'];
      if (AUTH_ERRORS.includes(err.message)) {
        sessionStorage.clear();
        window.location.reload();
      } else {
        console.error('Socket error:', err.message);
      }
    });

    socket.on('message:new', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('room:user_joined', ({ username }) => {
      setMessages((prev) => [...prev, systemLine(`${username} joined the room`)]);
    });

    socket.on('room:user_left', ({ username }) => {
      setMessages((prev) => [...prev, systemLine(`${username} left the room`)]);
    });

    socket.on('typing:start', ({ username }) => setTyping(`${username} is typing...`));
    socket.on('typing:stop', () => setTyping(null));

    socket.on('ai:typing', () => setTyping('AI Assistant is typing...'));

    socket.on('ai:token', ({ delta }) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last._streaming) {
          // Append delta to the in-progress bubble.
          return [...prev.slice(0, -1), { ...last, text: last.text + delta }];
        }
        // First token: create the bubble.
        return [
          ...prev,
          { _streaming: true, _id: 'streaming', isAI: true, username: 'AI Assistant', text: delta },
        ];
      });
    });

    socket.on('ai:done', (msg) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        // Replace the streaming bubble with the authoritative server message.
        if (last && last._streaming) {
          return [...prev.slice(0, -1), { ...msg, isAI: true }];
        }
        // No tokens streamed (rare): append fresh.
        return [...prev, { ...msg, isAI: true }];
      });
      setTyping(null);
    });

    socket.on('ai:error', ({ message }) => {
      setMessages((prev) => {
        // Discard any partial bubble; append a system-style error line.
        const filtered = prev.filter((m) => !m._streaming);
        return [...filtered, systemLine(`AI error: ${message}`)];
      });
      setTyping(null);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // Room switching: leave old, join new, reset state, load history.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !activeRoomId) {
      setMessages([]);
      setTyping(null);
      return;
    }

    let cancelled = false;
    socket.emit('room:join', { roomId: activeRoomId });
    setMessages([]);
    setTyping(null);

    api
      .get(`/api/rooms/${activeRoomId}/messages`)
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch((err) => console.error('Failed to load history:', err));

    return () => {
      cancelled = true;
      socket.emit('room:leave', { roomId: activeRoomId });
    };
  }, [activeRoomId]);

  const sendMessage = useCallback((text) => {
    if (!activeRoomId) return;
    socketRef.current?.emit('message:send', { roomId: activeRoomId, text });
  }, [activeRoomId]);

  const startTyping = useCallback(() => {
    if (!activeRoomId) return;
    socketRef.current?.emit('typing:start', { roomId: activeRoomId });
  }, [activeRoomId]);

  const stopTyping = useCallback(() => {
    if (!activeRoomId) return;
    socketRef.current?.emit('typing:stop', { roomId: activeRoomId });
  }, [activeRoomId]);

  return { messages, typing, sendMessage, startTyping, stopTyping };
}

function systemLine(text) {
  return { _system: true, _id: `sys-${Date.now()}-${Math.random()}`, text };
}
