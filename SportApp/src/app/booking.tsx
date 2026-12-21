import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useBookings } from '../context/BookingContext';

export default function MyBookingsScreen() {
  const router = useRouter();
  const { bookings, venueBookings, removeBooking } = useBookings();

  // Объединяем записи к тренерам и брони площадок
  const allBookings = [...bookings, ...venueBookings];

  const handleCancel = (id: string) => {
    Alert.alert(
      'Отмена записи',
      'Вы уверены, что хотите отменить эту тренировку?',
      [
        { text: 'Нет', style: 'cancel' },
        {
          text: 'Да, отменить',
          style: 'destructive',
          onPress: () => removeBooking(id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/athlete')}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Мои записи</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {allBookings.length === 0 ? (
          <Text style={styles.emptyText}>У вас пока нет записей. Найдите тренера на главной!</Text>
        ) : (
          allBookings.map((item) => (
            <View key={item.id} style={styles.bookingCard}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}><Text style={styles.avatarText}>ИС</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.trainerName}>{item.trainerName}</Text>
                  <Text style={styles.sportText}>Теннис</Text>
                </View>
                <Text style={styles.priceText}>{item.price} ₽</Text>
              </View>
              
              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color="#8892B0" />
                  <Text style={styles.detailText}>{item.date}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color="#8892B0" />
                  <Text style={styles.detailText}>{item.time}</Text>
                </View>
              </View>

              <View style={styles.statusRow}>
                <View style={styles.statusBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#20C997" />
                  <Text style={styles.statusText}>Подтверждена</Text>
                </View>
                <TouchableOpacity onPress={() => handleCancel(item.id)}>
                  <Text style={styles.cancelText}>Отменить</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  content: { paddingHorizontal: 20 },
  emptyText: { color: '#8892B0', textAlign: 'center', marginTop: 50, fontSize: 16 },
  bookingCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0, 123, 255, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#007BFF', fontWeight: 'bold', fontSize: 16 },
  trainerName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  sportText: { color: '#8892B0', fontSize: 13, marginTop: 2 },
  priceText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  detailsRow: { flexDirection: 'row', gap: 20, marginBottom: 15 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { color: '#8892B0', fontSize: 14 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 15 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusText: { color: '#20C997', fontWeight: 'bold', fontSize: 14 },
  cancelText: { color: '#FF6B6B', fontSize: 14, fontWeight: 'bold' },
});