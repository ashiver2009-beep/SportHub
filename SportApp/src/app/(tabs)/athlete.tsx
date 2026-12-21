import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, SafeAreaView, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Circle } from 'react-native-svg';
import { useBookings } from '../../context/BookingContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const allTrainers = [
  { id: '1', name: 'Мария Волкова', sport: 'Функциональный тренинг', price: 1500, initials: 'МВ' },
  { id: '2', name: 'Илья Соколов', sport: 'Теннис', price: 2500, initials: 'ИС' },
  { id: '3', name: 'Анна Смирнова', sport: 'Йога', price: 1200, initials: 'АС' },
  { id: '4', name: 'Дмитрий Орлов', sport: 'Качалка', price: 2000, initials: 'ДО' },
  { id: '5', name: 'Сергей Петров', sport: 'Футбол', price: 1800, initials: 'СП' },
  { id: '6', name: 'Егор Смирнов', sport: 'Баскетбол', price: 1700, initials: 'ЕС' },
  { id: '7', name: 'Алексей Бокс', sport: 'Бокс', price: 2200, initials: 'АБ' },
  { id: '8', name: 'Ольга Бег', sport: 'Бег', price: 1300, initials: 'ОБ' },
  { id: '9', name: 'Никита Плав', sport: 'Плавание', price: 1900, initials: 'НП' },
];

const allVenues = [
  { id: 'v1', name: 'Sport Point', address: 'Москва, ул. Спортивная, 12', price: 1200, initials: 'SP', isFree: false },
  { id: 'v2', name: 'Стадион Динамо', address: 'Москва, ул. Динамо, 3', price: 1800, initials: 'СД', isFree: false },
  { id: 'v3', name: 'Корт №3', address: 'Москва, пр-т Мира, 8', price: 900, initials: 'К3', isFree: false },
  { id: 'v4', name: 'Уличная площадка', address: 'Москва, Парк Горького', price: 0, initials: 'УП', isFree: true },
  { id: 'v5', name: 'Бесплатный корт', address: 'Москва, Лужники', price: 0, initials: 'БК', isFree: true },
];

type PlanStatus = 'visited' | 'missed' | 'planned';

type PlanItem = {
  id: string;
  dayKey: string;
  dayTitle: string;
  title: string;
  status: PlanStatus;
};

type BookingCandidate = {
  id: string;
  name: string;
  type: 'trainer' | 'venue';
  price: number;
};

const SPORTS = [
  'Все',
  'Функциональный тренинг',
  'Теннис',
  'Йога',
  'Качалка',
  'Футбол',
  'Баскетбол',
  'Бокс',
  'Плавание',
  'Бег',
];

export default function AthleteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addBooking, addVenueBooking } = useBookings();

  const [activeDay, setActiveDay] = useState(weekDays[0].fullDate);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllTrainers, setShowAllTrainers] = useState(false);
  const [showAllVenues, setShowAllVenues] = useState(false);

  const [trainerSportFilter, setTrainerSportFilter] = useState<string>('Все');
  const [venueTypeFilter, setVenueTypeFilter] = useState<'all' | 'free' | 'paid'>('all');

  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [planItems, setPlanItems] = useState<PlanItem[]>([
    { id: 'p1', dayKey: 'Пн 15', dayTitle: 'Пн, 15 июля', title: 'Тренировка 1', status: 'visited' },
    { id: 'p2', dayKey: 'Ср 17', dayTitle: 'Ср, 17 июля', title: 'Тренировка 2', status: 'visited' },
    { id: 'p3', dayKey: 'Пт 19', dayTitle: 'Пт, 19 июля', title: 'Тренировка 3', status: 'missed' },
  ]);
  const [customCount, setCustomCount] = useState('');
  const [perDayGlobal, setPerDayGlobal] = useState<number>(1);

  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [bookingCandidate, setBookingCandidate] = useState<BookingCandidate | null>(null);
  const [bookingDate, setBookingDate] = useState(weekDays[0].fullDate);
  const [bookingTime, setBookingTime] = useState('10:00');

  const timeSlots = ['10:00', '11:30', '15:00', '16:30', '18:30', '20:00'];

  const visitedCount = planItems.filter((i) => i.status === 'visited').length;
  const planPercent = planItems.length ? Math.round((visitedCount / planItems.length) * 100) : 0;

  const updatePlanStatus = (id: string, status: PlanStatus) => {
    setPlanItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const buildPlanItems = (daysCount: number, perDay: number): PlanItem[] => {
    const items: PlanItem[] = [];
    let idx = 0;
    for (let d = 0; d < daysCount; d++) {
      const baseDate = new Date();
      baseDate.setDate(baseDate.getDate() + d);
      const dayShort = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][baseDate.getDay()];
      const dayNum = baseDate.getDate();
      const month = baseDate.toLocaleDateString('ru-RU', { month: 'long' });
      const dayKey = `${dayShort} ${dayNum}`;
      const dayTitle = `${dayShort}, ${dayNum} ${month}`;

      for (let k = 0; k < Math.max(1, perDay); k++) {
        idx++;
        items.push({
          id: `p${idx}`,
          dayKey,
          dayTitle,
          title: `Тренировка ${idx}`,
          status: 'planned',
        });
      }
    }
    return items;
  };

  const changePlanCount = (total: number, perDay = perDayGlobal) => {
    const days = Math.max(1, Math.ceil(total / Math.max(1, perDay)));
    setPlanItems(buildPlanItems(days, perDay));
  };

  const applyCustomCount = () => {
    const n = parseInt(customCount, 10);
    if (!n || n < 1 || n > 50) {
      Alert.alert('Ошибка', 'Введите число от 1 до 50');
      return;
    }
    changePlanCount(n, perDayGlobal);
    setCustomCount('');
  };

  const changeDayCount = (dayKey: string, count: number) => {
    setPlanItems((prev) => {
      const others = prev.filter((i) => i.dayKey !== dayKey);
      const base = prev.find((i) => i.dayKey === dayKey);
      if (!base) return prev;
      const dayItems: PlanItem[] = [];
      for (let k = 0; k < count; k++) {
        dayItems.push({
          id: `${dayKey}-${k}-${Date.now()}`,
          dayKey,
          dayTitle: base.dayTitle,
          title: `Тренировка (${k + 1})`,
          status: 'planned',
        });
      }
      return [...others, ...dayItems].sort((a, b) => a.dayKey.localeCompare(b.dayKey));
    });
  };

  const query = searchQuery.toLowerCase().trim();

  const filteredTrainers = allTrainers.filter((trainer) => {
    const matchesQuery =
      !query ||
      trainer.name.toLowerCase().includes(query) ||
      trainer.sport.toLowerCase().includes(query) ||
      trainer.price.toString().includes(query);
    const matchesSport = trainerSportFilter === 'Все' || trainer.sport === trainerSportFilter;
    return matchesQuery && matchesSport;
  });

  const filteredVenues = allVenues.filter((venue) => {
    const matchesQuery =
      !query ||
      venue.name.toLowerCase().includes(query) ||
      venue.address.toLowerCase().includes(query) ||
      venue.price.toString().includes(query);
    const matchesFilter =
      venueTypeFilter === 'all' ||
      (venueTypeFilter === 'free' && venue.isFree) ||
      (venueTypeFilter === 'paid' && !venue.isFree);
    return matchesQuery && matchesFilter;
  });

  const visibleTrainers = showAllTrainers ? filteredTrainers : filteredTrainers.slice(0, 2);
  const visibleVenues = showAllVenues ? filteredVenues : filteredVenues.slice(0, 2);

  const handleFilterPress = () => {
    Alert.alert('Фильтр площадок', 'Выберите тип площадок', [
      { text: 'Все', onPress: () => setVenueTypeFilter('all') },
      { text: 'Бесплатные', onPress: () => setVenueTypeFilter('free') },
      { text: 'Платные', onPress: () => setVenueTypeFilter('paid') },
      { text: 'Отмена', style: 'cancel' },
    ]);
  };

  const handleTrainerFilterPress = () => {
    const buttons: any[] = SPORTS.map((sport) => ({
      text: sport,
      onPress: () => setTrainerSportFilter(sport),
    }));
    buttons.push({ text: 'Отмена', style: 'cancel', onPress: () => {} });
    Alert.alert('Фильтр тренеров', 'Выберите вид спорта', buttons);
  };

  const handleVenueFilterPress = () => {
    Alert.alert('Фильтр площадок', 'Выберите тип площадок', [
      { text: 'Все', onPress: () => setVenueTypeFilter('all') },
      { text: 'Бесплатные', onPress: () => setVenueTypeFilter('free') },
      { text: 'Платные', onPress: () => setVenueTypeFilter('paid') },
      { text: 'Отмена', style: 'cancel' },
    ]);
  };

  const openBooking = (candidate: BookingCandidate) => {
    setBookingCandidate(candidate);
    setBookingDate(activeDay);
    setBookingTime('10:00');
    setBookingModalVisible(true);
  };

  const handleBookTrainer = (trainer: any) => {
    openBooking({ id: trainer.id, name: trainer.name, type: 'trainer', price: trainer.price });
  };

  const handleBookVenue = (venue: any) => {
    openBooking({ id: venue.id, name: venue.name, type: 'venue', price: venue.price });
  };

  const confirmBooking = () => {
    if (!bookingCandidate) return;

    const dateStr = new Date(bookingDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const dayShort = new Date(bookingDate).toLocaleDateString('ru-RU', { weekday: 'short' });
    const dayNum = new Date(bookingDate).getDate();
    const dayKey = `${dayShort} ${dayNum}`;

    setPlanItems((prev) => [
      ...prev,
      {
        id: 'p' + Date.now(),
        dayKey,
        dayTitle: dateStr,
        title: `${bookingCandidate.name} • ${bookingTime}`,
        status: 'planned',
      },
    ]);

    if (bookingCandidate.type === 'trainer') {
      addBooking({
        id: Date.now().toString(),
        trainerName: bookingCandidate.name,
        date: dateStr,
        time: bookingTime,
        price: bookingCandidate.price,
        status: 'confirmed',
      });
    } else {
      addVenueBooking({
        id: Date.now().toString(),
        trainerName: bookingCandidate.name,
        date: dateStr,
        time: bookingTime,
        price: bookingCandidate.price,
        status: 'confirmed',
      });
    }

    setBookingModalVisible(false);

    Alert.alert(
      'Успешно!',
      `Вы записаны: ${bookingCandidate.name} на ${dateStr} в ${bookingTime}`,
      [
        { text: 'ОК' },
        { text: 'Мои записи', onPress: () => router.push('/my-bookings') },
      ]
    );
  };

  const groupedPlan: Record<string, PlanItem[]> = {};
  planItems.forEach((item) => {
    if (!groupedPlan[item.dayKey]) groupedPlan[item.dayKey] = [];
    groupedPlan[item.dayKey].push(item);
  });

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="light" />
      <LinearGradient colors={['#050B14', '#0F1A2E', '#050B14']} style={styles.backgroundGradient} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingSub}>Доброе утро,</Text>
              <Text style={styles.greetingTitle}>Алексей</Text>
            </View>
            <TouchableOpacity style={styles.avatarPlaceholder} onPress={() => router.push('/(tabs)/profile')}>
              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>А</Text>
            </TouchableOpacity>
          </View>

          <BlurView intensity={20} tint="dark" style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#8892B0" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Тренер, спорт, цена или площадка"
              placeholderTextColor="#8892B0"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity onPress={handleFilterPress}>
              <Ionicons name="options-outline" size={20} color="#007BFF" />
            </TouchableOpacity>
          </BlurView>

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

          <TouchableOpacity activeOpacity={0.85} onPress={() => setPlanModalVisible(true)}>
            <LinearGradient colors={['#0A1C3A', '#1A3C9A']} style={styles.banner}>
              <View>
                <Text style={styles.bannerSub}>МОЙ ПЛАН ТРЕНИРОВОК</Text>
                <Text style={styles.bannerTitle}>{planItems.length} тренировок</Text>
                <Text style={styles.bannerDesc}>Отличный темп — продолжайте!</Text>
              </View>
              <View style={{ width: 70, height: 70, justifyContent: 'center', alignItems: 'center' }}>
                <Svg width="70" height="70" viewBox="0 0 70 70">
                  <Circle cx="35" cy="35" r="30" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                  <Circle
                    cx="35"
                    cy="35"
                    r="30"
                    stroke="#20C997"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 30}
                    strokeDashoffset={2 * Math.PI * 30 * (1 - planPercent / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 35 35)"
                  />
                </Svg>
                <Text style={{ position: 'absolute', color: '#FFF', fontWeight: 'bold', fontSize: 16 }}>{planPercent}%</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.myBookingsBtn} onPress={() => router.push('/my-bookings')}>
            <View style={styles.myBookingsLeft}>
              <View style={styles.myBookingsIcon}>
                <Ionicons name="calendar-outline" size={22} color="#007BFF" />
              </View>
              <View>
                <Text style={styles.myBookingsTitle}>Мои записи</Text>
                <Text style={styles.myBookingsSubtitle}>Посмотреть и отменить тренировки</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8892B0" />
          </TouchableOpacity>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Тренеры рядом</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={handleTrainerFilterPress}>
                <Ionicons name="filter-outline" size={20} color="#007BFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowAllTrainers((prev) => !prev)}>
                <Text style={styles.seeAll}>{showAllTrainers ? 'Скрыть' : 'Все'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {visibleTrainers.length === 0 ? (
            <Text style={{ color: '#8892B0', textAlign: 'center', marginTop: 20 }}>Тренеры не найдены</Text>
          ) : (
            visibleTrainers.map((trainer) => (
              <BlurView key={trainer.id} intensity={15} tint="dark" style={styles.glassCard}>
                <View style={styles.avatarCircle}><Text style={styles.avatarText}>{trainer.initials}</Text></View>
                <View style={styles.cardInfo}>
                  <Text style={styles.trainerName} numberOfLines={1}>{trainer.name}</Text>
                  <Text style={styles.trainerSport} numberOfLines={1}>{trainer.sport}</Text>
                  <Text style={styles.trainerPrice}>{trainer.price} ₽/час</Text>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={styles.chatButton} onPress={() => router.push('/(tabs)/chats')}>
                    <Ionicons name="chatbubble-outline" size={18} color="#007BFF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.bookButton} onPress={() => handleBookTrainer(trainer)}>
                    <Text style={styles.bookButtonText}>Записаться</Text>
                  </TouchableOpacity>
                </View>
              </BlurView>
            ))
          )}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Площадки рядом</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={handleVenueFilterPress}>
                <Ionicons name="filter-outline" size={20} color="#007BFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowAllVenues((prev) => !prev)}>
                <Text style={styles.seeAll}>{showAllVenues ? 'Скрыть' : 'Все'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {visibleVenues.length === 0 ? (
            <Text style={{ color: '#8892B0', textAlign: 'center', marginTop: 20 }}>Площадки не найдены</Text>
          ) : (
            visibleVenues.map((venue) => (
              <BlurView key={venue.id} intensity={15} tint="dark" style={styles.glassCard}>
                <View style={styles.avatarCircle}><Text style={styles.avatarText}>{venue.initials}</Text></View>
                <View style={styles.cardInfo}>
                  <Text style={styles.trainerName} numberOfLines={1}>{venue.name}</Text>
                  <Text style={styles.trainerSport} numberOfLines={1}>{venue.address}</Text>
                  <Text style={styles.trainerPrice}>
                    {venue.isFree ? 'Бесплатно' : `${venue.price} ₽/час`}
                  </Text>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={styles.chatButton} onPress={() => router.push('/(tabs)/chats')}>
                    <Ionicons name="chatbubble-outline" size={18} color="#007BFF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.bookButtonSmall} onPress={() => handleBookVenue(venue)}>
                    <Text style={styles.bookButtonText}>Бронь</Text>
                  </TouchableOpacity>
                </View>
              </BlurView>
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal visible={planModalVisible} transparent animationType="slide" onRequestClose={() => setPlanModalVisible(false)}>
        <View style={[styles.modalOverlay, { paddingTop: insets.top + 16 }]}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>План тренировок</Text>
              <TouchableOpacity onPress={() => setPlanModalVisible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              <Text style={styles.modalSub}>Выберите количество тренировок или введите своё число</Text>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={styles.countPickerRow}>
                  {[3, 4, 5, 10, 20].map((n) => (
                    <TouchableOpacity
                      key={n}
                      style={[styles.countPickerBtn, planItems.length === n && styles.countPickerBtnActive]}
                      onPress={() => changePlanCount(n, perDayGlobal)}
                    >
                      <Text style={[styles.countPickerText, planItems.length === n && styles.countPickerTextActive]}>
                        {n}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.customCountRow}>
                <TextInput
                  style={styles.customCountInput}
                  value={customCount}
                  onChangeText={setCustomCount}
                  placeholder="Своё число"
                  placeholderTextColor="#6C7A8F"
                  keyboardType="numeric"
                />
                <TouchableOpacity style={styles.customCountBtn} onPress={applyCustomCount}>
                  <Text style={styles.customCountBtnText}>OK</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSub}>Сколько тренировок в день (для всех дней)</Text>
              <View style={styles.perDayRow}>
                {[1, 2, 3].map((n) => (
                  <TouchableOpacity
                    key={n}
                    style={[styles.perDayBtn, perDayGlobal === n && styles.perDayBtnActive]}
                    onPress={() => {
                      setPerDayGlobal(n);
                      changePlanCount(Math.max(n * 7, planItems.length), n);
                    }}
                  >
                    <Text style={[styles.perDayText, perDayGlobal === n && styles.perDayTextActive]}>по {n}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalProgressRow}>
                <Text style={styles.modalPercent}>{planPercent}%</Text>
                <Text style={styles.modalCount}>{visitedCount} из {planItems.length}</Text>
              </View>

              {Object.keys(groupedPlan).map((dayKey) => (
                <View key={dayKey} style={styles.dayGroup}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.dayGroupTitle}>{groupedPlan[dayKey][0].dayTitle}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert(
                          'Тренировок в день',
                          `Сколько тренировок в день (${groupedPlan[dayKey][0].dayTitle})?`,
                          [1, 2, 3].map((n) => ({
                            text: `${n}`,
                            onPress: () => changeDayCount(dayKey, n),
                          }))
                        );
                      }}
                    >
                      <Text style={{ color: '#007BFF', fontSize: 13 }}>Изменить</Text>
                    </TouchableOpacity>
                  </View>

                  {groupedPlan[dayKey].map((item) => (
                    <View key={item.id} style={styles.planRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.planTitle}>{item.title}</Text>
                        <Text
                          style={[
                            styles.planStatus,
                            item.status === 'visited' && { color: '#20C997' },
                            item.status === 'missed' && { color: '#FF6B6B' },
                          ]}
                        >
                          {item.status === 'visited' ? 'Посещено' : item.status === 'missed' ? 'Пропущено' : 'Ожидается'}
                        </Text>
                      </View>
                      <View style={styles.planActions}>
                        <TouchableOpacity
                          style={[styles.statusBtn, item.status === 'visited' && styles.statusBtnDone]}
                          onPress={() => updatePlanStatus(item.id, 'visited')}
                        >
                          <Ionicons name="checkmark" size={18} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.statusBtn, item.status === 'missed' && styles.statusBtnMissed]}
                          onPress={() => updatePlanStatus(item.id, 'missed')}
                        >
                          <Ionicons name="close" size={18} color="#FFF" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setPlanModalVisible(false)}>
              <Text style={styles.modalCloseBtnText}>Готово</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={bookingModalVisible} transparent animationType="slide" onRequestClose={() => setBookingModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Запись на тренировку</Text>
              <TouchableOpacity onPress={() => setBookingModalVisible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            {bookingCandidate && (
              <View style={styles.bookingCandidateCard}>
                <Text style={styles.planTitle}>{bookingCandidate.name}</Text>
                <Text style={styles.planDay}>
                  {bookingCandidate.type === 'trainer' ? 'Тренер' : 'Площадка'} • {bookingCandidate.price} ₽
                </Text>
              </View>
            )}

            <Text style={styles.modalSub}>Выберите дату</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {weekDays.slice(0, 14).map((item) => (
                <TouchableOpacity
                  key={item.fullDate}
                  style={[styles.bookingDateCard, bookingDate === item.fullDate && styles.bookingDateCardActive]}
                  onPress={() => setBookingDate(item.fullDate)}
                >
                  <Text style={[styles.dayName, bookingDate === item.fullDate && styles.activeDayText]}>{item.day}</Text>
                  <Text style={[styles.dayDate, bookingDate === item.fullDate && styles.activeDayText]}>{item.date}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.modalSub}>Свободное время</Text>
            <View style={styles.timeGrid}>
              {timeSlots.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[styles.timeSlotBtn, bookingTime === slot && styles.timeSlotBtnActive]}
                  onPress={() => setBookingTime(slot)}
                >
                  <Text style={[styles.timeSlotText, bookingTime === slot && styles.timeSlotTextActive]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.modalCloseBtn} onPress={confirmBooking}>
              <Text style={styles.modalCloseBtnText}>Подтвердить запись</Text>
            </TouchableOpacity>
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

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { marginRight: 15 },
  greetingSub: { fontSize: 14, color: '#8892B0' },
  greetingTitle: { fontSize: 26, fontWeight: 'bold', color: '#FFF' },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingHorizontal: 20,
    height: 55,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#FFF' },

  calendarContainer: { marginBottom: 25, maxHeight: 80 },
  dayCard: {
    width: 60,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeDayCard: { backgroundColor: '#0A1C3A', borderColor: '#007BFF' },
  dayName: { fontSize: 14, color: '#8892B0', marginBottom: 8 },
  dayDate: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  activeDayText: { color: '#007BFF' },

  banner: {
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bannerSub: { color: '#20C997', fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 5 },
  bannerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  bannerDesc: { color: '#A0B0C0', fontSize: 13 },

  myBookingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 14,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(0,123,255,0.25)',
  },
  myBookingsLeft: { flexDirection: 'row', alignItems: 'center' },
  myBookingsIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(0,123,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  myBookingsTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  myBookingsSubtitle: { color: '#8892B0', fontSize: 12, marginTop: 2 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  seeAll: { color: '#007BFF', fontSize: 14, fontWeight: '600' },


    glassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 20,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(0,123,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,123,255,0.3)',
  },
  avatarText: { color: '#007BFF', fontWeight: 'bold', fontSize: 15 },
  cardInfo: { flex: 1, marginRight: 8 },
  trainerName: { fontSize: 15, fontWeight: 'bold', color: '#FFF' },
  trainerSport: { fontSize: 12, color: '#8892B0', marginTop: 2 },
  trainerPrice: { fontSize: 13, fontWeight: 'bold', color: '#007BFF', marginTop: 4 },

  actionButtons: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  chatButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(0,123,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookButton: {
    backgroundColor: '#007BFF',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    justifyContent: 'center',
  },
  bookButtonSmall: {
    backgroundColor: '#007BFF',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    justifyContent: 'center',
  },
  bookButtonText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
    modalContent: {
    backgroundColor: '#0A1C3A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    maxHeight: '92%',   // <-- добавить
    flexShrink: 1,      // <-- добавить
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  modalSub: { color: '#8892B0', fontSize: 13, marginBottom: 14 },

  countPickerRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'nowrap' },
  countPickerBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countPickerBtnActive: { backgroundColor: '#007BFF' },
  countPickerText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  countPickerTextActive: { color: '#FFF' },

  customCountRow: { flexDirection: 'row', gap: 8, marginBottom: 16, alignItems: 'center' },
  customCountInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FFF',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  customCountBtn: { backgroundColor: '#007BFF', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14 },
  customCountBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },

  perDayRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  perDayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  perDayBtnActive: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  perDayText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  perDayTextActive: { color: '#FFF' },

  modalProgressRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 16, gap: 12 },
  modalPercent: { fontSize: 40, fontWeight: 'bold', color: '#20C997' },
  modalCount: { fontSize: 14, color: '#A0B0C0' },

  dayGroup: { marginBottom: 12 },
  dayGroupTitle: { color: '#007BFF', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },

  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  planTitle: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  planDay: { color: '#8892B0', fontSize: 12, marginTop: 2 },
  planStatus: { color: '#8892B0', fontSize: 12, marginTop: 4, fontWeight: '600' },
  planActions: { flexDirection: 'row', gap: 8 },
  statusBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBtnDone: { backgroundColor: '#20C997' },
  statusBtnMissed: { backgroundColor: '#FF6B6B' },

  modalCloseBtn: {
    backgroundColor: '#007BFF',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 12,
  },
  modalCloseBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  bookingCandidateCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,123,255,0.25)',
  },

  bookingDateCard: {
    width: 56,
    height: 76,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  bookingDateCardActive: { backgroundColor: '#0A1C3A', borderColor: '#007BFF' },

  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  timeSlotBtn: {
    width: '31%',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  timeSlotBtnActive: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  timeSlotText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  timeSlotTextActive: { color: '#FFF', fontWeight: 'bold' },
}); 