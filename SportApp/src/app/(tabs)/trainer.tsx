import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';

const getNext30Days = () => {
  const days = [];
  const weekDayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    days.push({
      fullDate: date.toISOString(),
      day: weekDayNames[date.getDay()],
      date: date.getDate().toString(),
    });
  }
  return days;
};

const weekDays = getNext30Days();

const initialRequests = [
  { id: '1', name: 'Алексей Смирнов', initials: 'АС', text: 'Хочет записаться на завтра', time: '10:00 - 11:30', status: 'pending' },
  { id: '2', name: 'Мария Волкова', initials: 'МВ', text: 'Функциональный тренинг', time: '14:00 - 15:00', status: 'pending' },
];

type ScheduleItem = {
  id: string;
  time: string;
  clientName: string;
  details: string;
  venue: string;
  address: string;
  distance: string;
};

const initialSchedule: ScheduleItem[] = [
  { id: 's1', time: '18:30', clientName: 'Алексей Романов', details: 'Корт №3 • 60 мин', venue: 'Корт №3', address: 'Москва, пр-т Мира, 8', distance: '1.8 км от вас' },
  { id: 's2', time: '16:30', clientName: 'Дмитрий Соколов', details: 'Бокс • 90 мин', venue: 'Зал «Ринг»', address: 'Москва, ул. Спортивная, 5', distance: '2.4 км от вас' },
];

export default function TrainerScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('schedule');
  const [activeDay, setActiveDay] = useState(weekDays[0].fullDate);
  const [requests, setRequests] = useState(initialRequests);
  const [schedule, setSchedule] = useState<ScheduleItem[]>(initialSchedule);

  const [selectedTraining, setSelectedTraining] = useState<ScheduleItem | null>(null);

  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [weeklyGoal, setWeeklyGoal] = useState(12500);
  const [goalInput, setGoalInput] = useState('12500');
  const [periodDays, setPeriodDays] = useState(7);
  const [sessionsPerWeek, setSessionsPerWeek] = useState(10);

  const completedSessions = 4;
  const earnedNow = 12500;

  const sessionsSafe = Math.max(1, sessionsPerWeek);
  const daysSafe = Math.max(1, periodDays);
  const pricePerSession = Math.ceil(weeklyGoal / sessionsSafe);
  const pricePerDay = Math.ceil(weeklyGoal / daysSafe);

  const handleRequest = (req: any, action: 'accept' | 'decline') => {
    const isAccept = action === 'accept';

    Alert.alert(
      isAccept ? 'Принять заявку?' : 'Отклонить заявку?',
      `Вы точно хотите ${isAccept ? 'принять' : 'отклонить'} заявку от ${req.name}?`,
      [
        { text: 'Нет', style: 'cancel' },
        {
          text: isAccept ? 'Да, принять' : 'Да, отклонить',
          style: isAccept ? 'default' : 'destructive',
          onPress: () => {
            setRequests(prev =>
              prev.map(r => (r.id === req.id ? { ...r, status: action } : r))
            );

            if (isAccept) {
              setSchedule(prev => [
                ...prev,
                {
                  id: 's' + Date.now(),
                  time: req.time.split(' - ')[0],
                  clientName: req.name,
                  details: req.text,
                  venue: 'Sport Point',
                  address: 'Москва, ул. Спортивная, 12',
                  distance: '1.2 км от вас',
                },
              ]);
            }

            Alert.alert(
              isAccept ? 'Заявка принята' : 'Заявка отклонена',
              `Заявка от ${req.name} ${isAccept ? 'принята и добавлена в расписание' : 'отклонена'}.`
            );
          },
        },
      ]
    );
  };

  const resetRequest = (id: string, name: string) => {
    setRequests(prev =>
      prev.map(r => (r.id === id ? { ...r, status: 'pending' } : r))
    );
    setSchedule(prev => prev.filter(s => s.clientName !== name));
    Alert.alert('Отменено', `Статус заявки от ${name} сброшен.`);
  };

  const selectedDayObj = weekDays.find(d => d.fullDate === activeDay);

  const saveGoal = () => {
    const parsed = parseInt(goalInput.replace(/\D/g, ''), 10);
    if (!parsed || parsed < 1000) {
      Alert.alert('Ошибка', 'Введите сумму цели не меньше 1000 ₽');
      return;
    }
    setWeeklyGoal(parsed);
    setGoalModalVisible(false);
    Alert.alert('Цель сохранена', `Новая цель: ${parsed} ₽ за ${periodDays} дн.`);
  };

  const closeGoalModal = () => {
    setGoalModalVisible(false);
  };

  // Ввод цифр с кастомной панели
  const handleDigit = (digit: string) => {
    setGoalInput(prev => {
      const clean = prev.replace(/\D/g, '');
      const next = clean + digit;
      return next.replace(/^0+(?=\d)/, '');
    });
  };

  const handleBackspace = () => {
    setGoalInput(prev => prev.slice(0, -1));
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="light" />
      <LinearGradient colors={['#050B14', '#0F1A2E', '#050B14']} style={styles.backgroundGradient} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <View>
              <Text style={styles.greetingSub}>Панель тренера</Text>
              <Text style={styles.greetingTitle}>Иван Иванов</Text>
            </View>
            <TouchableOpacity style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>ИИ</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity activeOpacity={0.85} onPress={() => {
            setGoalInput(String(weeklyGoal));
            setGoalModalVisible(true);
          }}>
            <LinearGradient
              colors={['#0A1C3A', '#1A3C9A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.incomeCard}
            >
              <View style={styles.incomeLeft}>
                <Text style={styles.incomeSub}>ДОХОД ЗА НЕДЕЛЮ</Text>
                <Text style={styles.incomeAmount}>{earnedNow} ₽</Text>
                <Text style={styles.incomeDesc}>{completedSessions} завершенные тренировки • Цель: {weeklyGoal} ₽</Text>
              </View>
              <View style={styles.incomeIconContainer}>
                 <Ionicons name="cash-outline" size={28} color="#20C997" />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'schedule' && styles.activeTabButton]}
              onPress={() => setActiveTab('schedule')}
            >
              <Text style={activeTab === 'schedule' ? styles.activeTabText : styles.tabText}>Расписание</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'requests' && styles.activeTabButton]}
              onPress={() => setActiveTab('requests')}
            >
              <Text style={activeTab === 'requests' ? styles.activeTabText : styles.tabText}>Заявки</Text>
              {requests.filter(r => r.status === 'pending').length > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{requests.filter(r => r.status === 'pending').length}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.calendarContainer}>
            {weekDays.map((item) => (
              <TouchableOpacity 
                key={item.fullDate} 
                style={[styles.dayCard, activeDay === item.fullDate && styles.activeDayCard]}
                onPress={() => setActiveDay(item.fullDate)}
              >
                <Text style={[styles.dayName, activeDay === item.fullDate && styles.activeDayText]}>{item.day}</Text>
                <Text style={[styles.dayDate, activeDay === item.fullDate && styles.activeDayText]}>{item.date}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {activeTab === 'schedule' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Расписание на {selectedDayObj?.date} {selectedDayObj?.day}</Text>
                <Text style={styles.sectionCount}>{schedule.length} занятия</Text>
              </View>

              {schedule.map((item) => (
                <TouchableOpacity key={item.id} onPress={() => setSelectedTraining(item)}>
                  <BlurView intensity={15} tint="dark" style={styles.glassCard}>
                    <View style={styles.timeBox}><Text style={styles.timeText}>{item.time}</Text></View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.clientName}>{item.clientName}</Text>
                      <Text style={styles.clientDetails}>{item.details}</Text>
                      <Text style={styles.venueHint}>📍 {item.venue} • {item.distance}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#4A5D78" />
                  </BlurView>
                </TouchableOpacity>
              ))}

              <TouchableOpacity style={styles.routeBtn} onPress={() => router.push('/(tabs)/map')}>
                <Ionicons name="map-outline" size={20} color="#FFF" />
                <Text style={styles.routeBtnText}>Посмотреть путь до места тренировки</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'requests' && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Новые заявки</Text>
              </View>

              {requests.length === 0 ? (
                <Text style={{ color: '#8892B0', textAlign: 'center', marginTop: 20 }}>Нет новых заявок</Text>
              ) : (
                requests.map((req) => (
                  <BlurView key={req.id} intensity={15} tint="dark" style={styles.glassCard}>
                    <View style={styles.avatarCircle}><Text style={styles.avatarTextSmall}>{req.initials}</Text></View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.clientName}>{req.name}</Text>
                      <Text style={styles.clientDetails}>{req.text}</Text>
                      <Text style={styles.requestTime}>Запрос: {req.time}</Text>

                      {req.status !== 'pending' && (
                        <View style={[
                          styles.statusBadge,
                          { backgroundColor: req.status === 'accept' ? 'rgba(32,201,151,0.2)' : 'rgba(255,107,107,0.2)' }
                        ]}>
                          <Text style={[
                            styles.statusBadgeText,
                            { color: req.status === 'accept' ? '#20C997' : '#FF6B6B' }
                          ]}>
                            {req.status === 'accept' ? 'Принята' : 'Отклонена'}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.actionButtons}>
                      {req.status === 'pending' ? (
                        <>
                          <TouchableOpacity style={styles.acceptBtn} onPress={() => handleRequest(req, 'accept')}>
                            <Ionicons name="checkmark" size={20} color="#FFF" />
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.declineBtn} onPress={() => handleRequest(req, 'decline')}>
                            <Ionicons name="close" size={20} color="#FFF" />
                          </TouchableOpacity>
                        </>
                      ) : (
                        <TouchableOpacity style={styles.cancelRequestBtn} onPress={() => resetRequest(req.id, req.name)}>
                          <Ionicons name="refresh" size={18} color="#FFF" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </BlurView>
                ))
              )}
            </View>
          )}

        </ScrollView>
      </SafeAreaView>

      {/* МОДАЛКА ПОДРОБНОСТЕЙ ТРЕНИРОВКИ */}
      <Modal visible={!!selectedTraining} transparent animationType="fade" onRequestClose={() => setSelectedTraining(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Детали тренировки</Text>
              <TouchableOpacity onPress={() => setSelectedTraining(null)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            {selectedTraining && (
              <>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Клиент: </Text>{selectedTraining.clientName}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Время: </Text>{selectedTraining.time}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Тренировка: </Text>{selectedTraining.details}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Место: </Text>{selectedTraining.venue}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Адрес: </Text>{selectedTraining.address}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Расстояние: </Text>{selectedTraining.distance}</Text>

                <TouchableOpacity style={styles.routeBtn} onPress={() => { setSelectedTraining(null); router.push('/(tabs)/map'); }}>
                  <Ionicons name="map-outline" size={20} color="#FFF" />
                  <Text style={styles.routeBtnText}>Показать маршрут на карте</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* МОДАЛКА ЦЕЛИ + СВОЯ СЕРАЯ ПАНЕЛЬ С ЦИФРАМИ И «ВВОД» */}
      <Modal visible={goalModalVisible} transparent animationType="slide" onRequestClose={closeGoalModal}>
        <View style={styles.goalOverlay}>
          <View style={styles.goalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Цель по заработку</Text>
                <TouchableOpacity onPress={closeGoalModal}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalLabel}>Желаемая сумма (₽)</Text>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.modalInput}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  showSoftInputOnFocus={false}
                  placeholder="12500"
                  placeholderTextColor="#6C7A8F"
                />
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={() => setGoalInput('')}
                >
                  <Ionicons name="close-circle" size={22} color="#8892B0" />
                </TouchableOpacity>
              </View>

              <View style={styles.presetsRow}>
                {[10000, 12500, 20000, 30000].map((sum) => (
                  <TouchableOpacity
                    key={sum}
                    style={[styles.presetBtn, weeklyGoal === sum && styles.presetBtnActive]}
                    onPress={() => setGoalInput(String(sum))}
                  >
                    <Text style={styles.presetText}>{sum} ₽</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.rowBetween}>
                <Text style={styles.modalLabel}>Срок (дней)</Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => setPeriodDays(Math.max(1, periodDays - 1))}>
                    <Text style={styles.stepText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepValue}>{periodDays}</Text>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => setPeriodDays(Math.min(30, periodDays + 1))}>
                    <Text style={styles.stepText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.rowBetween}>
                <Text style={styles.modalLabel}>Тренировок за период</Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => setSessionsPerWeek(Math.max(1, sessionsPerWeek - 1))}>
                    <Text style={styles.stepText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepValue}>{sessionsPerWeek}</Text>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => setSessionsPerWeek(Math.min(40, sessionsPerWeek + 1))}>
                    <Text style={styles.stepText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.calcBox}>
                <Text style={styles.calcLine}>Стоимость одного занятия: <Text style={styles.calcStrong}>{pricePerSession} ₽</Text></Text>
                <Text style={styles.calcLine}>Нужно в день: <Text style={styles.calcStrong}>{pricePerDay} ₽</Text></Text>
              </View>
            </ScrollView>
          </View>

          {/* КАСТОМНАЯ СЕРАЯ ПАНЕЛЬ С ЦИФРАМИ */}
          <View style={styles.keypad}>
            <View style={styles.keypadTopBar}>
              <TouchableOpacity onPress={closeGoalModal}>
                <Text style={styles.keypadCancel}>Отмена</Text>
              </TouchableOpacity>
              <Text style={styles.keypadTitle}>Ввод суммы</Text>
              <View style={{ width: 60 }} />
            </View>

            <View style={styles.keypadRow}>
              {['1', '2', '3'].map(d => (
                <TouchableOpacity key={d} style={styles.keyBtn} onPress={() => handleDigit(d)}>
                  <Text style={styles.keyText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.keypadRow}>
              {['4', '5', '6'].map(d => (
                <TouchableOpacity key={d} style={styles.keyBtn} onPress={() => handleDigit(d)}>
                  <Text style={styles.keyText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.keypadRow}>
              {['7', '8', '9'].map(d => (
                <TouchableOpacity key={d} style={styles.keyBtn} onPress={() => handleDigit(d)}>
                  <Text style={styles.keyText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.keypadRow}>
              <TouchableOpacity style={styles.keyBtn} onPress={handleBackspace}>
                <Ionicons name="backspace-outline" size={24} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.keyBtn} onPress={() => handleDigit('0')}>
                <Text style={styles.keyText}>0</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.keyEnterBtn} onPress={saveGoal}>
                <Text style={styles.keyEnterText}>Ввод</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#050B14' },
  backgroundGradient: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 10 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  greetingSub: { fontSize: 14, color: '#8892B0', marginBottom: 4 },
  greetingTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFF' },
  avatarPlaceholder: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  incomeCard: { borderRadius: 24, padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  incomeLeft: { flex: 1 },
  incomeSub: { color: '#20C997', fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  incomeAmount: { color: '#FFF', fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  incomeDesc: { color: '#A0B0C0', fontSize: 13 },
  incomeIconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(32, 201, 151, 0.15)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(32, 201, 151, 0.3)' },

  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 30, padding: 4, marginBottom: 20 },
  tabButton: { flex: 1, flexDirection: 'row', paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 25 },
  activeTabButton: { backgroundColor: '#FFF' },
  tabText: { color: '#8892B0', fontWeight: '600', fontSize: 15 },
  activeTabText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  badge: { backgroundColor: '#20C997', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },

  calendarContainer: { marginBottom: 25, maxHeight: 80 },
  dayCard: { width: 60, height: 80, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: 'transparent' },
  activeDayCard: { backgroundColor: '#0A1C3A', borderColor: '#007BFF' },
  dayName: { fontSize: 14, color: '#8892B0', marginBottom: 8 },
  dayDate: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  activeDayText: { color: '#007BFF' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  sectionCount: { fontSize: 14, color: '#007BFF', fontWeight: '600' },

  glassCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, marginBottom: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  
  timeBox: { width: 65, height: 50, borderRadius: 12, backgroundColor: 'rgba(0, 123, 255, 0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  timeText: { color: '#007BFF', fontWeight: 'bold', fontSize: 16 },
  cardInfo: { flex: 1 },
  clientName: { fontSize: 16, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  clientDetails: { fontSize: 13, color: '#8892B0' },
  venueHint: { fontSize: 12, color: '#20C997', marginTop: 4 },

  avatarCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0, 123, 255, 0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 15, borderWidth: 1, borderColor: 'rgba(0, 123, 255, 0.3)' },
  avatarTextSmall: { color: '#007BFF', fontWeight: 'bold', fontSize: 16 },
  requestTime: { fontSize: 13, color: '#20C997', fontWeight: '500', marginTop: 4 },

  statusBadge: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, alignSelf: 'flex-start' },
  statusBadgeText: { fontSize: 11, fontWeight: 'bold' },

  actionButtons: { flexDirection: 'row', gap: 8 },
  acceptBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#20C997', justifyContent: 'center', alignItems: 'center' },
  declineBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  cancelRequestBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },

  routeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,123,255,0.18)',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,123,255,0.35)',
    gap: 8,
  },
  routeBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#0A1C3A', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  modalLabel: { color: '#A0B0C0', fontSize: 14, marginBottom: 8 },
  modalInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, color: '#FFF', fontSize: 18, fontWeight: 'bold', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  clearBtn: { marginLeft: 8, padding: 6 },

  presetsRow: { flexDirection: 'row', gap: 8, marginBottom: 18, flexWrap: 'wrap' },
  presetBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)' },
  presetBtnActive: { backgroundColor: '#007BFF' },
  presetText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  stepText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  stepValue: { color: '#FFF', fontSize: 18, fontWeight: 'bold', minWidth: 28, textAlign: 'center' },
  calcBox: { backgroundColor: 'rgba(0,123,255,0.12)', borderRadius: 16, padding: 16, marginVertical: 12, borderWidth: 1, borderColor: 'rgba(0,123,255,0.3)' },
  calcLine: { color: '#A0B0C0', fontSize: 14, marginBottom: 6 },
  calcStrong: { color: '#FFF', fontWeight: 'bold' },

  detailRow: { color: '#FFF', fontSize: 15, marginBottom: 10, lineHeight: 22 },
  detailLabel: { color: '#8892B0', fontWeight: '600' },

  // Модалка цели + кастомная клавиатура
  goalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'space-between',
  },
  goalCard: {
    backgroundColor: '#0A1C3A',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    padding: 24,
    paddingTop: 40,
    maxHeight: '62%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  keypad: {
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 28,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  keypadTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  keypadCancel: { color: '#FF6B6B', fontSize: 16, fontWeight: '600' },
  keypadTitle: { color: '#8E8E93', fontSize: 14, fontWeight: '600' },

  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  keyBtn: {
    flex: 1,
    height: 52,
    backgroundColor: '#3A3A3C',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  keyText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '500',
  },
  keyEnterBtn: {
    flex: 1,
    height: 52,
    backgroundColor: '#0A84FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  keyEnterText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});