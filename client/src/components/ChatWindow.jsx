// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useState, useEffect, useRef } from 'react';
import { Send, CheckCheck, ShieldCheck } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';
import Badge from './Badge';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDateTime } from '../utils/formatters';
import api from '../services/api';
import { toast } from 'sonner';

export default function ChatWindow({ peer, groupOrderId = null }) {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const peerId = peer?._id;
  const isOnline = peerId && onlineUsers.includes(peerId);

  useEffect(() => {
    if (!peerId) return;
    let active = true;
    const loadMessages = async () => {
      try {
        const { data } = await api.get('/messages', { params: { peerId } });
        if (active) setMessages(data.messages || []);
      } catch (err) {
        if (active) toast.error(err.message);
      }
    };
    loadMessages();
    const timer = setInterval(loadMessages, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [peerId]);

  useEffect(() => {
    if (!socket || !peerId) return;

    const handleNewMessage = (msg) => {
      const sId = msg.senderId?._id || msg.senderId;
      const rId = msg.receiverId?._id || msg.receiverId;
      if (
        (sId === peerId && rId === user?._id) ||
        (sId === user?._id && rId === peerId)
      ) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    };

    const handleTypingStart = ({ senderId }) => {
      if (senderId === peerId) setIsTyping(true);
    };
    const handleTypingStop = ({ senderId }) => {
      if (senderId === peerId) setIsTyping(false);
    };

    socket.on('message:new', handleNewMessage);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
    };
  }, [socket, peerId, user?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleInputChange = (val) => {
    setText(val);
    if (!socket || !peerId) return;
    socket.emit('typing:start', { receiverId: peerId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { receiverId: peerId });
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !peerId) return;
    setSending(true);
    try {
      const { data } = await api.post('/messages', {
        receiverId: peerId,
        message: text.trim(),
        groupOrderId,
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      setText('');
      socket?.emit('typing:stop', { receiverId: peerId });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  if (!peer) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-ink-muted">
        <p className="font-semibold text-forest-dark">Select a conversation</p>
        <p className="text-xs mt-1">Message suppliers or buyers directly in realtime.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-forest/10 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-forest/10 bg-cream/70 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={peer.businessName || peer.name} online={isOnline} />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-sm text-forest-dark">
                {peer.businessName || peer.name}
              </h4>
              {peer.isVerified && <ShieldCheck className="w-4 h-4 text-forest" />}
            </div>
            <p className="text-[11px] text-ink-muted">
              {isTyping ? (
                <span className="text-forest font-semibold">Typing...</span>
              ) : isOnline ? (
                <span className="text-leaf font-semibold">Online now</span>
              ) : (
                <span className="capitalize">{peer.role} • {peer.location}</span>
              )}
            </p>
          </div>
        </div>
        <Badge tone="green" className="capitalize">
          {peer.role}
        </Badge>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-cream/30">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-xs text-ink-muted">
            No messages yet. Say hello to start coordinating your bulk order!
          </div>
        ) : (
          messages.map((msg) => {
            const senderId = msg.senderId?._id || msg.senderId;
            const isMine = senderId === user?._id;
            return (
              <div
                key={msg._id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                    isMine
                      ? 'bg-forest text-white rounded-br-xs'
                      : 'bg-white border border-forest/10 text-ink rounded-bl-xs'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                      isMine ? 'text-mint/80' : 'text-ink-muted'
                    }`}
                  >
                    <span>{formatDateTime(msg.createdAt)}</span>
                    {isMine && <CheckCheck className="w-3 h-3" />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="p-3.5 border-t border-forest/10 bg-white flex items-center gap-2.5"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={`Message ${peer.businessName || peer.name}...`}
          className="vc-input flex-1"
        />
        <Button type="submit" loading={sending} disabled={!text.trim()}>
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
