import { useEffect, useRef, useState } from 'react';

export default function MessageForm({ disabled, onSend, onStartTyping, onStopTyping }) {
  const [value, setValue] = useState('');
  const typingTimerRef = useRef(null);

  // Clean up any pending typing timer if the component unmounts mid-typing.
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  function onInput(e) {
    setValue(e.target.value);
    if (disabled) return;
    onStartTyping();
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(onStopTyping, 1500);
  }

  function onSubmit(e) {
    e.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue('');
    onStopTyping();
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  }

  return (
    <form id="message-form" className="message-form" onSubmit={onSubmit}>
      <input
        type="text"
        id="message-input"
        placeholder="Type a message... (use @ai to ask the AI)"
        autoComplete="off"
        disabled={disabled}
        value={value}
        onChange={onInput}
      />
      <button
        type="submit"
        id="send-btn"
        disabled={disabled || !value.trim()}
      >
        Send
      </button>
    </form>
  );
}
