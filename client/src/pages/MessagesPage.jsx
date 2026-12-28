// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Avatar } from '../components/UI';
import ChatWindow from '../components/ChatWindow';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export default function MessagesPage() {
  const [searchParams] = useSearchParams();
  const initialPeerId = searchParams.get('peer');
  const groupOrderId = searchParams.get('group');

  const { onlineUsers } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [selectedPeer, setSelectedPeer] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/messages/conversations');
        let list = data.conversations || [];

        if (initialPeerId && !list.some((c) => c.peer?._id === initialPeerId)) {
          try {
            const supRes = await api.get(`/suppliers/${initialPeerId}`);
            if (supRes.data?.supplier) {
              list = [
                {
                  peer: supRes.data.supplier,
                  lastMessage: 'Start a conversation',
                  unreadCount: 0,
                },
                ...list,
              ];
            }
          } catch {
            // ignore if peer is a buyer not in /suppliers
          }
        }

        setConversations(list);
        if (initialPeerId) {
          const found = list.find((c) => c.peer?._id === initialPeerId);
          if (found) setSelectedPeer(found.peer);
        } else if (list.length > 0) {
          setSelectedPeer(list[0].peer);
        }
      } catch {
        // ignore
      }
    })();
  }, [initialPeerId]);

  return (
    <DashboardLayout
      title="Messages"
      subtitle="Realtime direct communication between buyers and suppliers"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-220px)] min-h-[520px]">
        {/* Conversation List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-forest/10 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-forest/10 bg-cream/60 font-bold text-sm text-forest-dark flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-forest" />
            Conversations
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-forest/5">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-muted">
                No conversations yet. Visit a supplier or group purchase to start chatting.
              </div>
            ) : (
              conversations.map((conv) => {
                const peer = conv.peer;
                const active = selectedPeer?._id === peer?._id;
                const isOnline = onlineUsers.includes(peer?._id);

                return (
                  <button
                    key={peer?._id}
                    type="button"
                    onClick={() => setSelectedPeer(peer)}
                    className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition ${
                      active ? 'bg-mint/50' : 'hover:bg-cream'
                    }`}
                  >
                    <Avatar name={peer?.businessName || peer?.name} online={isOnline} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-forest-dark truncate">
                          {peer?.businessName || peer?.name}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-leaf-fresh text-white text-[10px] font-bold">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-muted truncate mt-0.5">
                        {conv.lastMessage}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Chat */}
        <div className="lg:col-span-8 h-full min-h-[400px]">
          <ChatWindow peer={selectedPeer} groupOrderId={groupOrderId} />
        </div>
      </div>
    </DashboardLayout>
  );
}
