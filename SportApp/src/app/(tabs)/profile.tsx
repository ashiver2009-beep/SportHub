import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Alert, Modal, TextInput, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '../../context/UserContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { selectedRole } = useUser();

  const isTrainer = selectedRole === 'Тренер';
  const isVenue = selectedRole === 'Площадка';

  // Общие данные
  const [name, setName] = useState(
    isTrainer ? 'Иван Иванов' : isVenue ? 'Sport Point' : 'Иван Смирнов'
  );
  const [email, setEmail] = useState(
    isTrainer ? 'ivan@trainer.ru' : isVenue ? 'info@sportpoint.ru' : 'ivan@email.com'
  );
  const [city, setCity] = useState('Москва');
  const [phone, setPhone] = useState('+7 (999) 123-45-67');

  // Тренер
  const [sport, setSport] = useState('Теннис');
  const [pricePerHour, setPricePerHour] = useState('2500');
  const [experience, setExperience] = useState('8 лет');

  // Площадка
  const [address, setAddress] = useState('Москва, ул. Спортивная, 12');
  const [venueType, setVenueType] = useState<'paid' | 'free'>('paid');
  const [slotPrice, setSlotPrice] = useState('1200');
  const [workHours, setWorkHours] = useState('09:00–21:00');

  // Модалки
  const [editVisible, setEditVisible] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  // Временные значения
  const [editName, setEditName] = useState(name);
  const [editEmail, setEditEmail] = useState(email);
  const [editCity, setEditCity] = useState(city);
  const [editPhone, setEditPhone] = useState(phone);
  const [editSport, setEditSport] = useState(sport);
  const [editPricePerHour, setEditPricePerHour] = useState(pricePerHour);
  const [editExperience, setEditExperience] = useState(experience);
  const [editAddress, setEditAddress] = useState(address);
  const [editVenueType, setEditVenueType] = useState<'paid' | 'free'>(venueType);
  const [editSlotPrice, setEditSlotPrice] = useState(slotPrice);
  const [editWorkHours, setEditWorkHours] = useState(workHours);

  // Настройки
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  const initials = name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const openEdit = () => {
    setEditName(name);
    setEditEmail(email);
    setEditCity(city);
    setEditPhone(phone);
    setEditSport(sport);
    setEditPricePerHour(pricePerHour);
    setEditExperience(experience);
    setEditAddress(address);
    setEditVenueType(venueType);
    setEditSlotPrice(slotPrice);
    setEditWorkHours(workHours);
    setEditVisible(true);
  };

  const saveEdit = () => {
    if (!editName.trim() || !editEmail.trim()) {
      Alert.alert('Ошибка', 'Имя и Email не могут быть пустыми');
      return;
    }
    setName(editName.trim());
    setEmail(editEmail.trim());
    setCity(editCity.trim());
    setPhone(editPhone.trim());

    if (isTrainer) {
      setSport(editSport.trim());
      setPricePerHour(editPricePerHour.trim());
      setExperience(editExperience.trim());
    }
    if (isVenue) {
      setAddress(editAddress.trim());
      setVenueType(editVenueType);
      setSlotPrice(editSlotPrice.trim());
      setWorkHours(editWorkHours.trim());
    }

    setEditVisible(false);
    Alert.alert('Готово', 'Профиль обновлён');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Профиль</Text>

        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {isTrainer ? 'Тренер' : isVenue ? 'Площадка' : 'Спортсмен'}
            </Text>
          </View>
        </View>

        {/* Статистика — разная для ролей */}
        <View style={styles.statsContainer}>
          {isTrainer && (
            <>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>24</Text>
                <Text style={styles.statLabel}>Клиентов</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>8</Text>
                <Text style={styles.statLabel}>Тренировок</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>4.9★</Text>
                <Text style={styles.statLabel}>Рейтинг</Text>
              </View>
            </>
          )}
          {isVenue && (
            <>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>76%</Text>
                <Text style={styles.statLabel}>Загрузка</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>14</Text>
                <Text style={styles.statLabel}>Брони</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>28 400 ₽</Text>
                <Text style={styles.statLabel}>Выручка</Text>
              </View>
            </>
          )}
          {!isTrainer && !isVenue && (
            <>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>32</Text>
                <Text style={styles.statLabel}>Записи</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>5</Text>
                <Text style={styles.statLabel}>Тренеров</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>48</Text>
                <Text style={styles.statLabel}>Часов</Text>
              </View>
            </>
          )}
        </View>

        {/* Дополнительная информация для роли */}
        {isTrainer && (
          <View style={styles.infoBox}>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Вид спорта: </Text>{sport}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Цена за час: </Text>{pricePerHour} ₽</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Опыт: </Text>{experience}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Город: </Text>{city}</Text>
          </View>
        )}

        {isVenue && (
          <View style={styles.infoBox}>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Название: </Text>{name}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Адрес: </Text>{address}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Тип: </Text>{venueType === 'free' ? 'Уличная / бесплатная' : 'Платная'}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>Стоимость слота: </Text>{venueType === 'free' ? 'Бесплатно' : `${slotPrice} ₽`}</Text>
            <Text style={styles.infoLine}><Text style={styles.infoLabel}>График: </Text>{workHours}</Text>
          </View>
        )}

        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={openEdit}>
            <View style={styles.menuLeft}>
              <Ionicons name="person-outline" size={22} color="#8892B0" />
              <Text style={styles.menuText}>Редактировать профиль</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4A5D78" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setGuideVisible(true)}>
            <View style={styles.menuLeft}>
              <Ionicons name="help-circle-outline" size={22} color="#8892B0" />
              <Text style={styles.menuText}>Как пользоваться</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4A5D78" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setSettingsVisible(true)}>
            <View style={styles.menuLeft}>
              <Ionicons name="settings-outline" size={22} color="#8892B0" />
              <Text style={styles.menuText}>Настройки</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#4A5D78" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.replace('/login')}>
            <View style={styles.menuLeft}>
              <Ionicons name="log-out-outline" size={22} color="#FF6B6B" />
              <Text style={[styles.menuText, { color: '#FF6B6B' }]}>Выйти</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* МОДАЛКА РЕДАКТИРОВАНИЯ */}
      <Modal visible={editVisible} transparent animationType="slide" onRequestClose={() => setEditVisible(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView style={{ maxHeight: '90%' }} contentContainerStyle={{ paddingBottom: 20 }}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Редактировать профиль</Text>
                <TouchableOpacity onPress={() => setEditVisible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Имя / Название</Text>
              <TextInput style={styles.input} value={editName} onChangeText={setEditName} />

              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={editEmail} onChangeText={setEditEmail} keyboardType="email-address" autoCapitalize="none" />

              <Text style={styles.label}>Город</Text>
              <TextInput style={styles.input} value={editCity} onChangeText={setEditCity} />

              <Text style={styles.label}>Телефон</Text>
              <TextInput style={styles.input} value={editPhone} onChangeText={setEditPhone} keyboardType="phone-pad" />

              {isTrainer && (
                <>
                  <Text style={styles.label}>Вид спорта</Text>
                  <TextInput style={styles.input} value={editSport} onChangeText={setEditSport} />

                  <Text style={styles.label}>Цена за час (₽)</Text>
                  <TextInput style={styles.input} value={editPricePerHour} onChangeText={setEditPricePerHour} keyboardType="numeric" />

                  <Text style={styles.label}>Опыт</Text>
                  <TextInput style={styles.input} value={editExperience} onChangeText={setEditExperience} />
                </>
              )}

              {isVenue && (
                <>
                  <Text style={styles.label}>Адрес</Text>
                  <TextInput style={styles.input} value={editAddress} onChangeText={setEditAddress} />

                  <Text style={styles.label}>Тип площадки</Text>
                  <View style={styles.typeRow}>
                    <TouchableOpacity
                      style={[styles.typeBtn, editVenueType === 'paid' && styles.typeBtnActive]}
                      onPress={() => setEditVenueType('paid')}
                    >
                      <Text style={styles.typeBtnText}>Платная</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.typeBtn, editVenueType === 'free' && styles.typeBtnActive]}
                      onPress={() => setEditVenueType('free')}
                    >
                      <Text style={styles.typeBtnText}>Уличная</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.label}>Стоимость слота (₽)</Text>
                  <TextInput style={styles.input} value={editSlotPrice} onChangeText={setEditSlotPrice} keyboardType="numeric" />

                  <Text style={styles.label}>График работы</Text>
                  <TextInput style={styles.input} value={editWorkHours} onChangeText={setEditWorkHours} />
                </>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
                <Text style={styles.saveBtnText}>Сохранить</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* ТУТОРИАЛ */}
      <Modal visible={guideVisible} transparent animationType="fade" onRequestClose={() => setGuideVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Как пользоваться</Text>
              <TouchableOpacity onPress={() => setGuideVisible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            {isTrainer ? (
              <>
                <Text style={styles.guideTitle}>1. Смотрите заявки</Text>
                <Text style={styles.guideText}>Во вкладке «Заявки» принимайте или отклоняйте запросы. После принятия тренировка появляется в расписании.</Text>
                <Text style={styles.guideTitle}>2. Ведите расписание</Text>
                <Text style={styles.guideText}>Нажимайте на карточку тренировки, чтобы увидеть место, адрес и дистанцию.</Text>
                <Text style={styles.guideTitle}>3. Цель по заработку</Text>
                <Text style={styles.guideText}>Нажмите на блок дохода, чтобы задать сумму, срок и число тренировок. Приложение само посчитает цену одного занятия.</Text>
              </>
            ) : isVenue ? (
              <>
                <Text style={styles.guideTitle}>1. Управляйте слотами</Text>
                <Text style={styles.guideText}>Нажимайте на слоты, чтобы переключать «Свободно/Занято». Заявки на аренду подтверждайте во вкладке ниже.</Text>
                <Text style={styles.guideTitle}>2. План выручки</Text>
                <Text style={styles.guideText}>Нажмите на «Выручка (цель)», укажите сумму и число слотов в неделю — приложение посчитает стоимость одного слота.</Text>
                <Text style={styles.guideTitle}>3. Общайтесь в чате</Text>
                <Text style={styles.guideText}>В чатах уточняйте детали аренды с тренерами и спортсменами.</Text>
              </>
            ) : (
              <>
                <Text style={styles.guideTitle}>1. Найдите тренера или площадку</Text>
                <Text style={styles.guideText}>На главной используйте поиск, фильтры или карту.</Text>
                <Text style={styles.guideTitle}>2. Запишитесь на тренировку</Text>
                <Text style={styles.guideText}>Выберите дату и время. Записи можно отменить в «Моих записях».</Text>
                <Text style={styles.guideTitle}>3. Следите за планом</Text>
                <Text style={styles.guideText}>Нажимайте на блок «План на неделю», отмечайте посещения — проценты пересчитаются.</Text>
              </>
            )}

            <TouchableOpacity style={styles.saveBtn} onPress={() => setGuideVisible(false)}>
              <Text style={styles.saveBtnText}>Понятно</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* НАСТРОЙКИ */}
      <Modal visible={settingsVisible} transparent animationType="slide" onRequestClose={() => setSettingsVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Настройки</Text>
              <TouchableOpacity onPress={() => setSettingsVisible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingText}>Push-уведомления</Text>
              <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ false: '#2A3A52', true: '#007BFF' }} thumbColor="#FFF" />
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingText}>Email-рассылка</Text>
              <Switch value={emailEnabled} onValueChange={setEmailEnabled} trackColor={{ false: '#2A3A52', true: '#007BFF' }} thumbColor="#FFF" />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={() => setSettingsVisible(false)}>
              <Text style={styles.saveBtnText}>Готово</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 20 },
  profileHeader: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(0, 123, 255, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 2, borderColor: '#007BFF' },
  avatarText: { color: '#007BFF', fontSize: 28, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginBottom: 5 },
  email: { fontSize: 14, color: '#8892B0' },
  roleBadge: { marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(0,123,255,0.15)' },
  roleBadgeText: { color: '#007BFF', fontSize: 12, fontWeight: 'bold' },

  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', paddingVertical: 15, borderRadius: 16, alignItems: 'center', marginHorizontal: 5 },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#FFF', marginBottom: 5 },
  statLabel: { fontSize: 12, color: '#8892B0' },

  infoBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 18, padding: 16, marginBottom: 20 },
  infoLine: { color: '#FFF', fontSize: 14, marginBottom: 8 },
  infoLabel: { color: '#8892B0' },

  menuContainer: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuText: { color: '#FFF', fontSize: 16, marginLeft: 15 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#0A1C3A', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#A0B0C0', fontSize: 14, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, color: '#FFF', fontSize: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  saveBtn: { backgroundColor: '#007BFF', paddingVertical: 16, borderRadius: 20, alignItems: 'center', marginTop: 18 },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  guideTitle: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginTop: 10, marginBottom: 4 },
  guideText: { color: '#8892B0', fontSize: 13, lineHeight: 19 },

  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  settingText: { color: '#FFF', fontSize: 15 },

  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#007BFF' },
  typeBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
});