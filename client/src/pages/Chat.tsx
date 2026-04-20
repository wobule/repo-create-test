import { useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { getSocket } from '../socket';
import type { Message } from '../types';

export default function Chat() {
  const { user } = useAuthStore();
  const { loadRooms, loadFriends, appendMessage, setOnline, currentRoomId } = useChatStore();

  useEffect(() => {
    loadRooms();
    loadFriends();
  }, [loadRooms, loadFriends]);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();

    const onMessage = (msg: Message) => appendMessage(msg);
    const onPresence = (p: { userId: number; online: boolean }) =>
      setOnline(p.userId, p.online);

    socket.on('message:new', onMessage);
    socket.on('presence', onPresence);

    return () => {
      socket.off('message:new', onMessage);
      socket.off('presence', onPresence);
    };
  }, [user, appendMessage, setOnline]);

  return (
    <div className="h-full flex">
      <div className={`${currentRoomId ? 'hidden md:flex' : 'flex'} w-full md:w-80 shrink-0`}>
        <Sidebar />
      </div>
      <div className={`${currentRoomId ? 'flex' : 'hidden md:flex'} flex-1`}>
        <ChatWindow />
      </div>
    </div>
  );
}
