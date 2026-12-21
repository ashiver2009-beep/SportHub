import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const days = [
  { day: 'Пн', date: '16' },
  { day: 'Вт', date: '17' },
  { day: 'Ср', date: '18' },
  { day: 'Чт', date: '19' },
  { day: 'Пт', date: '20' },
  { day: 'Сб', date: '21' },
];

type SlotStatus = 'free' | 'busy';

type Slot = { time: string; status: SlotStatus; label: string };
type Request = { id: string; name: string; initials: string; date: string; day: string; time: string; status: 'pending' | 'accepted' | 'declined' };
type Rent = { id: string; name: string; initials: string; date: string; day: string; time: string };

const initialSlotsByDay: Record<string, Slot[]> = {
  '16': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'busy', label: 'Теннис • Корт 2' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'busy', label: 'Баскетбол • Зал 1' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
  '17': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'free', label: 'Свободный слот' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'free', label: 'Свободный слот' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
  '18': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'busy', label: 'Теннис • Корт 2' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'busy', label: 'Баскетбол • Зал 1' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
  '19': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'free', label: 'Свободный слот' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'free', label: 'Свободный слот' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
  '20': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'free', label: 'Свободный слот' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'free', label: 'Свободный слот' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
  '21': [
    { time: '09:00', status: 'free', label: 'Свободный слот' },
    { time: '11:00', status: 'free', label: 'Свободный слот' },
    { time: '13:00', status: 'free', label: 'Свободный слот' },
    { time: '15:00', status: 'free', label: 'Свободный слот' },
    { time: '17:00', status: 'free', label: 'Свободный слот' },
    { time: '19:00', status: 'free', label: 'Свободный слот' },
  ],
};

const initialRentRequests: Request[] = [
  { id: 'r1', name: 'Дмитрий С.', initials: 'ДС', date: '20 июня • 19:00', day: '20', time: '19:00', status: 'pending' },
  { id: 'r2', name: 'Алексей П.', initials: 'АП', date: '21 июня • 12:00', day: '21', time: '12:00', status: 'pending' },
];

export default function VenueScreen() {
  const [activeDay, setActiveDay] = useState('18');
  const [slotsByDay, setSlotsByDay] = useState<Record<string, Slot[]>>(initialSlotsByDay);
  const [requests, setRequests] = useState<Request[]>(initialRentRequests);
  const [rents, setRents] = useState<Rent[]>([]);
  const [activeTab, setActiveTab] = useState<'requests' | 'rents'>('requests');

  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [revenueGoal, setRevenueGoal] = useState(28400);
  const [goalInput, setGoalInput] = useState('28400');
  const [slotsPerWeek, setSlotsPerWeek] = useState(20);

  const pricePerSlot = Math.ceil(revenueGoal / Math.max(1, slotsPerWeek));
  const slots = slotsByDay[activeDay] || [];

  // Переключить слот вручную
  const toggleSlot = (time: string) => {
    setSlotsByDay((prev) => ({
      ...prev,
      [activeDay]: (prev[activeDay] || []).map((s) =>
        s.time === time
          ? {
              ...s,
              status: s.status === 'free' ? 'busy' : 'free',
              label: s.status === 'free' ? 'Занято вами' : 'Свободный слот',
            }
          : s
      ),
    }));
  };

  // Обработка заявки с подтверждением
  const handleRequest = (req: Request, accept: boolean) => {
    Alert.alert(
      accept ? 'Подтвердить аренду?' : 'Отклонить заявку?',
      `${req.name} — ${accept ? 'подтвердить бронь на ' : 'отклонить заявку на '}${req.date}?`,
      [
        { text: 'Нет', style: 'cancel' },
        {
          text: accept ? 'Да, подтвердить' : 'Да, отклонить',
          style: accept ? 'default' : 'destructive',
          onPress: () => {
            setRequests((prev) =>
              prev.map((r) => (r.id === req.id ? { ...r, status: accept ? 'accepted' : 'declined' } : r))
            );

            if (accept) {
              setRents((prev) => [
                ...prev,
                {
                  id: req.id,
                  name: req.name,
                  initials: req.initials,
                  date: req.date,
                  day: req.day,
                  time: req.time,
                },
              ]);

              // Отмечаем слот как занятый
              setSlotsByDay((prev) => ({
                ...prev,
                [req.day]: (prev[req.day] || []).map((s) =>
                  s.time === req.time ? { ...s, status: 'busy', label: `${req.name} • аренда` } : s
                ),
              }));

              Alert.alert('Аренда подтверждена', `${req.name} добавлен в список аренд.`);
            } else {
              Alert.alert('Заявка отклонена', `Заявка от ${req.name} отклонена.`);
            }
          },
        },
      ]
    );
  };

  // Отмена аренды
  const cancelRent = (rent: Rent) => {
    Alert.alert('Отменить аренду?', `Вы уверены, что хотите отменить аренду для ${rent.name}?`, [
      { text: 'Нет', style: 'cancel' },
      {
        text: 'Да, отменить',
        style: 'destructive',
        onPress: () => {
          setRents((prev) => prev.filter((r) => r.id !== rent.id));
          setRequests((prev) =>
            prev.map((r) => (r.id === rent.id ? { ...r, status: 'pending' } : r))
          );
          // Освобождаем слот
          setSlotsByDay((prev) => ({
            ...prev,
            [rent.day]: (prev[rent.day] || []).map((s) =>
              s.time === rent.time ? { ...s, status: 'free', label: 'Свободный слот' } : s
            ),
          }));
          Alert.alert('Аренда отменена', `Слот ${rent.time} освобождён.`);
        },
      },
    ]);
  };

  const saveGoal = () => {
    const parsed = parseInt(goalInput.replace(/\D/g, ''), 10);
    if (!parsed || parsed < 1000) {
      Alert.alert('Ошибка', 'Введите сумму не меньше 1000 ₽');
      return;
    }
    setRevenueGoal(parsed);
    setGoalModalVisible(false);
    Alert.alert('План сохранён', `Цель выручки: ${parsed} ₽`);
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingSub}>Sport Point • Площадка</Text>
            <Text style={styles.greetingTitle}>Загрузка</Text>
          </View>
          <TouchableOpacity style={styles.calendarIconBtn}>
            <Ionicons name="calendar-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Статистика */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>76%</Text>
            <Text style={styles.statLabel}>Сегодня</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{rents.length + 12}</Text>
            <Text style={styles.statLabel}>Бронирований</Text>
          </View>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => {
              setGoalInput(String(revenueGoal));
              setGoalModalVisible(true);
            }}
          >
            <Text style={styles.statValue}>{revenueGoal} ₽</Text>
            <Text style={styles.statLabel}>Выручка (цель)</Text>
          </TouchableOpacity>
        </View>

        {/* Дни */}
        <View style={styles.daysCard}>
          <View style={styles.daysHeader}>
            <Text style={styles.daysTitle}>Июнь 2025</Text>
            <TouchableOpacity>
              <Text style={styles.todayBtn}>Сегодня</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.daysRow}>
            {days.map((d) => (
              <TouchableOpacity
                key={d.date}
                style={[styles.dayItem, activeDay === d.date && styles.dayItemActive]}
                onPress={() => setActiveDay(d.date)}
              >
                <Text style={[styles.dayName, activeDay === d.date && styles.dayTextActive]}>{d.day}</Text>
                <Text style={[styles.dayDate, activeDay === d.date && styles.dayTextActive]}>{d.date}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Легенда */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#20C997' }]} />
            <Text style={styles.legendText}>Свободно</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#007BFF' }]} />
            <Text style={styles.legendText}>Занято</Text>
          </View>
        </View>

        {/* Слоты */}
        <View style={styles.slotsGrid}>
          {slots.map((slot) => (
            <TouchableOpacity
              key={slot.time}
              style={[styles.slotCard, slot.status === 'busy' && styles.slotCardBusy]}
              onPress={() => toggleSlot(slot.time)}
            >
              <Text style={styles.slotTime}>{slot.time}</Text>
              <Text style={styles.slotLabel}>{slot.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Вкладки Заявки / Аренды */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'requests' && styles.tabBtnActive]}
            onPress={() => setActiveTab('requests')}
          >
            <Text style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}>
              Заявки ({pendingRequests.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'rents' && styles.tabBtnActive]}
            onPress={() => setActiveTab('rents')}
          >
            <Text style={[styles.tabText, activeTab === 'rents' && styles.tabTextActive]}>
              Аренды ({rents.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'requests' ? (
          pendingRequests.length === 0 ? (
            <Text style={styles.emptyText}>Нет новых заявок</Text>
          ) : (
            pendingRequests.map((r) => (
              <View key={r.id} style={styles.requestCard}>
                <View style={styles.reqAvatar}>
                  <Text style={styles.reqAvatarText}>{r.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reqName}>{r.name}</Text>
                  <Text style={styles.reqDate}>{r.date}</Text>
                </View>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => handleRequest(r, true)}>
                  <Ionicons name="checkmark" size={18} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.declineBtn} onPress={() => handleRequest(r, false)}>
                  <Ionicons name="close" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            ))
          )
        ) : rents.length === 0 ? (
          <Text style={styles.emptyText}>Пока нет подтверждённых аренд</Text>
        ) : (
          rents.map((rent) => (
            <View key={rent.id} style={styles.requestCard}>
              <View style={styles.reqAvatar}>
                <Text style={styles.reqAvatarText}>{rent.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.reqName}>{rent.name}</Text>
                <Text style={styles.reqDate}>{rent.date}</Text>
              </View>
              <TouchableOpacity style={styles.cancelRentBtn} onPress={() => cancelRent(rent)}>
                <Ionicons name="close" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Модалка плана */}
      <Modal visible={goalModalVisible} transparent animationType="slide" onRequestClose={() => setGoalModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>План выручки площадки</Text>
              <TouchableOpacity onPress={() => setGoalModalVisible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Желаемая выручка (₽)</Text>
            <TextInput
              style={styles.modalInput}
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="numeric"
            />

            <View style={styles.rowBetween}>
              <Text style={styles.modalLabel}>Слотов в неделю</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setSlotsPerWeek(Math.max(1, slotsPerWeek - 1))}
                >
                  <Text style={styles.stepText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{slotsPerWeek}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setSlotsPerWeek(Math.min(100, slotsPerWeek + 1))}
                >
                  <Text style={styles.stepText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.calcBox}>
              <Text style={styles.calcLine}>
                Стоимость одного слота: <Text style={styles.calcStrong}>{pricePerSlot} ₽</Text>
              </Text>
            </View>

            <TouchableOpacity style={styles.saveGoalBtn} onPress={saveGoal}>
              <Text style={styles.saveGoalBtnText}>Сохранить план</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greetingSub: { color: '#8892B0', fontSize: 14, marginBottom: 4 },
  greetingTitle: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  calendarIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statValue: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { color: '#8892B0', fontSize: 11 },

  daysCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  daysHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  daysTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  todayBtn: { color: '#007BFF', fontSize: 13, fontWeight: '600' },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayItem: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14 },
  dayItemActive: { backgroundColor: '#007BFF' },
  dayName: { color: '#8892B0', fontSize: 12, marginBottom: 6 },
  dayDate: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  dayTextActive: { color: '#FFF' },

  legendRow: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: '#8892B0', fontSize: 12 },

  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  slotCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  slotCardBusy: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  slotTime: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  slotLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },

  tabsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tabBtnActive: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  tabText: { color: '#8892B0', fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: '#FFF' },

  emptyText: { color: '#8892B0', textAlign: 'center', marginTop: 10 },

  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  reqAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(32,201,151,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reqAvatarText: { color: '#20C997', fontWeight: 'bold' },
  reqName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  reqDate: { color: '#8892B0', fontSize: 12, marginTop: 2 },
  acceptBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#20C997',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  declineBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  cancelRentBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,107,107,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#0A1C3A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  modalLabel: { color: '#A0B0C0', fontSize: 14, marginBottom: 8 },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  stepValue: { color: '#FFF', fontSize: 18, fontWeight: 'bold', minWidth: 28, textAlign: 'center' },
  calcBox: {
    backgroundColor: 'rgba(0,123,255,0.12)',
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,123,255,0.3)',
  },
  calcLine: { color: '#A0B0C0', fontSize: 14 },
  calcStrong: { color: '#FFF', fontWeight: 'bold' },
  saveGoalBtn: { backgroundColor: '#007BFF', paddingVertical: 16, borderRadius: 20, alignItems: 'center', marginTop: 8 },
  saveGoalBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});