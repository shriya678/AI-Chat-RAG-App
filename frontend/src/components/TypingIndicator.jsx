export default function TypingIndicator({ text }) {
  return (
    <div
      id="typing-indicator"
      className={`typing-indicator ${text ? '' : 'hidden'}`}
    >
      {text}
    </div>
  );
}
