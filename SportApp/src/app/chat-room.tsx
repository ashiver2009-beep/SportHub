import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useChat } from '../context/ChatContext';

type Message = {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
};

export default function ChatRoomScreen() {
  const router = useRouter();
  const { chatId, name, role } = useLocalSearchParams();
  const scrollRef = useRef<any>(null);

  const chatIdStr = String(chatId || 'default');
  const { messagesByChat, sendMessage } = useChat();

  // Стартовые сообщения только если в контексте их ещё нет
  const initialMessages: Message[] = [
    { id: '1', text: 'Добрый день! Хочу записаться на тренировку по футболу', sender: 'them', time: '10:15' },
    { id: '2', text: 'Привет! Конечно, когда вам удобно?', sender: 'me', time: '10:17' },
    { id: '3', text: 'Могу во вторник или среду, с утра', sender: 'them', time: '10:19' },
    { id: '4', text: 'Отлично, вторник в 10:00 подойдет?', sender: 'me', time: '10:20' },
    { id: '5', text: 'Да, подходит! Где проходит тренировка?', sender: 'them', time: '10:21' },
    { id: '6', text: 'На стадионе Динамо', sender: 'me', time: '10:22' },
  ];

  // Сообщения чата: из контекста, если есть, иначе стартовые
  const messages: Message[] = messagesByChat[chatIdStr]?.length
    ? messagesByChat[chatIdStr]
    : initialMessages;

  const [inputText, setInputText] = useState('');

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages.length]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const ok = sendMessage(chatIdStr, inputText);
    if (!ok) {
      Alert.alert('Лимит', 'Можно отправить не более 2 сообщений за 5 минут. Подождите немного.');
      return;
    }

    setInputText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleAttachTraining = () => {
    const ok = sendMessage(chatIdStr, '📅 Тренировка — Вт, 15 июля\n10:00-11:30 • Стадион Динамо\n1800 ₽');
    if (!ok) {
      Alert.alert('Лимит', 'Можно отправить не более 2 сообщений за 5 минут.');
      return;
    }
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const displayName = name ? String(name) : 'Собеседник';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Шапка */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{displayName.slice(0, 2).toUpperCase()}</Text></View>
          <View>
            <Text style={styles.headerName}>{displayName}</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.statusText}>Онлайн</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.menuBtn}>
          <Ionicons name="ellipsis-vertical" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          ref={scrollRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.dateLabel}>Сегодня, 14 июля</Text>

          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.sender === 'me' ? styles.myBubble : styles.theirBubble,
              ]}
            >
              <Text style={styles.messageText}>{msg.text}</Text>
              <Text style={styles.messageTime}>{msg.time}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Панель ввода */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.attachBtn} onPress={handleAttachTraining}>
            <Ionicons name="calendar-outline" size={22} color="#8892B0" />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            placeholder="Написать сообщение..."
            placeholderTextColor="#8892B0"
            value={inputText}
            onChangeText={setInputText}
          />

          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  backBtn: { padding: 4, marginRight: 10 },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,123,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { color: '#007BFF', fontWeight: 'bold', fontSize: 14 },
  headerName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#20C997', marginRight: 5 },
  statusText: { color: '#20C997', fontSize: 12 },
  menuBtn: { padding: 4 },
  messagesContainer: { flex: 1 },
  messagesContent: { padding: 16 },
  dateLabel: { color: '#8892B0', fontSize: 12, textAlign: 'center', marginBottom: 16 },
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 10 },
  myBubble: { alignSelf: 'flex-end', backgroundColor: '#007BFF', borderBottomRightRadius: 4 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.08)', borderBottomLeftRadius: 4 },
  messageText: { color: '#FFF', fontSize: 15, lineHeight: 20 },
  messageTime: { color: 'rgba(255,255,255,0.5)', fontSize: 11, alignSelf: 'flex-end', marginTop: 4 },
  inputBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#0A1C3A', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  attachBtn: { padding: 8, marginRight: 4 },
  textInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, color: '#FFF', fontSize: 15 },
  sendBtn: { marginLeft: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: '#007BFF', justifyContent: 'center', alignItems: 'center' },
});