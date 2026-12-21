import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '../../context/UserContext';
import { useChat } from '../../context/ChatContext';

const FILTER_TO_ROLE: Record<string, string | null> = {
  'Все': null,
  'Тренеры': 'Тренер',
  'Площадки': 'Площадка',
};

export default function ChatsScreen() {
  const router = useRouter();
  const { selectedRole } = useUser();
  const { chats, canSendMessage, markChatRead } = useChat();

  const [filter, setFilter] = useState('Все');
  const [search, setSearch] = useState('');

  const openChat = (chat: any) => {
    const unreadInChat = chat.unread || 0;
    if (unreadInChat > 0) {
      markChatRead(chat.id);
    }

    if (!canSendMessage()) {
      Alert.alert('Лимит', 'Вы временно не можете отправлять сообщения (не более 2 за 5 минут).');
    }

    router.push({
      pathname: '/chat-room',
      params: { chatId: chat.id, name: chat.name, role: chat.role },
    });
  };

  const roleFilter = FILTER_TO_ROLE[filter];

  const filteredChats = chats.filter(chat => {
    const matchesRole = selectedRole === 'Спортсмен'
      ? chat.role !== 'Спортсмен'
      : selectedRole === 'Тренер'
      ? chat.role !== 'Тренер'
      : chat.role !== 'Площадка';

    const matchesFilter = !roleFilter || chat.role === roleFilter;

    const matchesSearch =
      chat.name.toLowerCase().includes(search.toLowerCase()) ||
      chat.last.toLowerCase().includes(search.toLowerCase());

    return matchesRole && matchesFilter && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Чаты</Text>
          <TouchableOpacity style={styles.newChatBtn}>
            <Ionicons name="create-outline" size={22} color="#007BFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#8892B0" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Поиск по сообщениям"
            placeholderTextColor="#8892B0"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.filtersRow}>
          {['Все', 'Тренеры', 'Площадки'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, filter === tab && styles.filterTabActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterText, filter === tab && styles.filterTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {filteredChats.length === 0 ? (
          <Text style={styles.emptyText}>У вас пока нет переписок</Text>
        ) : (
          filteredChats.map((chat) => (
            <TouchableOpacity
              key={chat.id}
              style={styles.chatCard}
              onPress={() => openChat(chat)}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{chat.initials}</Text>
              </View>

              <View style={styles.chatInfo}>
                <Text style={styles.chatName}>{chat.name}</Text>
                <Text style={styles.chatLast} numberOfLines={1}>{chat.last}</Text>
              </View>

              <View style={styles.chatMeta}>
                <Text style={styles.chatTime}>{chat.time}</Text>
                {chat.unread > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{chat.unread}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  newChatBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,123,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 30, paddingHorizontal: 20, height: 50, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF', fontSize: 16 },
  filtersRow: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  filterTab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)' },
  filterTabActive: { backgroundColor: '#007BFF' },
  filterText: { color: '#8892B0', fontSize: 14, fontWeight: '600' },
  filterTextActive: { color: '#FFF' },
  emptyText: { color: '#8892B0', textAlign: 'center', marginTop: 60, fontSize: 16 },
  chatCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,123,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarText: { color: '#007BFF', fontWeight: 'bold', fontSize: 16 },
  chatInfo: { flex: 1 },
  chatName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  chatLast: { color: '#8892B0', fontSize: 13, marginTop: 4 },
  chatMeta: { alignItems: 'flex-end' },
  chatTime: { color: '#8892B0', fontSize: 12 },
  unreadBadge: { marginTop: 6, backgroundColor: '#007BFF', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
});