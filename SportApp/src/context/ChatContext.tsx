import React, { createContext, useState, useContext } from 'react';

type Message = {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
};

type ChatItem = {
  id: string;
  name: string;
  role: string;
  last: string;
  time: string;
  unread: number;
  initials: string;
};

type ChatContextType = {
  messagesByChat: Record<string, Message[]>;
  chats: ChatItem[];
  sendMessage: (chatId: string, text: string) => boolean;
  canSendMessage: () => boolean;
  markChatRead: (chatId: string) => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const LIMIT = 2;
const WINDOW_MS = 5 * 60 * 1000;

const INITIAL_CHATS: ChatItem[] = [
  { id: '1', name: 'Илья Соколов', role: 'Тренер', last: 'Отлично, до встречи в среду!', time: '10:22', unread: 2, initials: 'ИС' },
  { id: '2', name: 'Мария Волкова', role: 'Тренер', last: 'Смотрите мою программу', time: 'Вчера', unread: 0, initials: 'МВ' },
  { id: '3', name: 'Sport Point', role: 'Площадка', last: 'Тренировка подтверждена', time: 'Вчера', unread: 1, initials: 'SP' },
  { id: '4', name: 'Денис Орлов', role: 'Спортсмен', last: 'Понял, с расходами', time: 'Пн', unread: 0, initials: 'ДО' },
  { id: '5', name: 'Анна Кузнецова', role: 'Спортсмен', last: 'Спасибо за тренировку!', time: 'Вс', unread: 0, initials: 'АК' },
];

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>({});
  const [sentTimestamps, setSentTimestamps] = useState<number[]>([]);
  const [chats, setChats] = useState<ChatItem[]>(INITIAL_CHATS);

  const canSendMessage = () => {
    const now = Date.now();
    const recent = sentTimestamps.filter(ts => now - ts < WINDOW_MS);
    setSentTimestamps(recent);
    return recent.length < LIMIT;
  };

  const sendMessage = (chatId: string, text: string) => {
    if (!canSendMessage()) return false;

    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'me',
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessagesByChat(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), newMessage],
    }));

    setSentTimestamps(prev => [...prev, Date.now()]);
    return true;
  };

  const markChatRead = (chatId: string) => {
    setChats(prev =>
      prev.map(c => (c.id === chatId ? { ...c, unread: 0 } : c))
    );
  };

  return (
    <ChatContext.Provider value={{ messagesByChat, chats, sendMessage, canSendMessage, markChatRead }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within a ChatProvider');
  return ctx;
}