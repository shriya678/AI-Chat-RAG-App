import { useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';

export default function MessageList({ messages }) {
  const { user } = useAuth();
  const containerRef = useRef(null);

  // Auto-scroll to the newest message whenever the list changes.
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div id="messages" className="messages" ref={containerRef}>
      {messages.map((msg) => {
        if (msg._system) {
          return (
            <div
              key={msg._id}
              style={{
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                padding: '0.25rem',
              }}
            >
              {msg.text}
            </div>
          );
        }

        const isOwn = msg.username === user?.username;
        const classes = ['message'];
        if (msg.isAI) classes.push('ai');
        else if (isOwn) classes.push('own');
        else classes.push('other');

        return (
          <div key={msg._id} className={classes.join(' ')}>
            <div className="message-meta">
              {msg.isAI ? 'AI Assistant' : msg.username}
            </div>
            <div className="message-bubble">{msg.text}</div>
          </div>
        );
      })}
    </div>
  );
}
