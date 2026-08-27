import MessageList from './MessageList';
import TypingIndicator from './TypingIndicator';
import MessageForm from './MessageForm';

export default function ChatMain({
  activeRoom,
  messages,
  typing,
  sendMessage,
  startTyping,
  stopTyping,
}) {
  return (
    <main className="chat-main">
      <div className="chat-header">
        <span id="active-room-name">
          {activeRoom ? `# ${activeRoom.name}` : 'Select a room'}
        </span>
      </div>
      <MessageList messages={messages} />
      <TypingIndicator text={typing} />
      <MessageForm
        disabled={!activeRoom}
        onSend={sendMessage}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
      />
    </main>
  );
}
