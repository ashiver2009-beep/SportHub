import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

export default function TrainerCardScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Фото тренера */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=1000&auto=format&fit=crop' }} 
            style={styles.image} 
          />
          <LinearGradient colors={['transparent', '#0A1C3A']} style={styles.gradientOverlay} />
          
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Информация */}
        <View style={styles.content}>
          <Text style={styles.sport}>ТРЕНЕР ПО ТЕННИСУ</Text>
          <View style={styles.titleRow}>
            <Text style={styles.name}>Илья Соколов</Text>
            <View style={styles.ratingBox}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>4.9</Text>
            </View>
          </View>
          
          <Text style={styles.location}>Москва • 1.8 км от вас</Text>
          
          <View style={styles.divider} />
          
          <View style={styles.priceRow}>
            <View>
              <Text style={styles.priceLabel}>Стоимость занятия</Text>
              <Text style={styles.price}>2 500 ₽ <Text style={styles.priceSub}>/ час</Text></Text>
            </View>
            <View style={styles.verifiedBox}>
              <Ionicons name="shield-checkmark" size={16} color="#20C997" />
              <Text style={styles.verifiedText}>Проверен</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>О тренере</Text>
          <Text style={styles.description}>
            Тренер ITF с 8-летним опытом. Помогаю поставить технику, улучшить подачу и получать удовольствие от игры.
          </Text>
        </View>
      </ScrollView>

      {/* Кнопки внизу */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.chatBtn} onPress={() => router.push('/chats')}>
          <Ionicons name="chatbubble-outline" size={20} color="#007BFF" />
          <Text style={styles.chatBtnText}>Написать</Text>
        </TouchableOpacity>
        
        {/* Кнопка перехода на Оформление записи */}
        <TouchableOpacity style={styles.bookBtn} onPress={() => router.push('/booking')}>
          <Text style={styles.bookBtnText}>Записаться</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A1C3A' },
  imageContainer: { height: 400, position: 'relative' },
  image: { width: '100%', height: '100%' },
  gradientOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 150 },
  backBtn: { position: 'absolute', top: 60, left: 20, backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 20 },
  content: { padding: 24, marginTop: -40 },
  sport: { color: '#007BFF', fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  ratingBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  ratingText: { color: '#FFF', fontWeight: 'bold', marginLeft: 5 },
  location: { color: '#8892B0', marginTop: 8 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 20 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { color: '#8892B0', fontSize: 12, marginBottom: 4 },
  price: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  priceSub: { fontSize: 14, color: '#8892B0', fontWeight: 'normal' },
  verifiedBox: { flexDirection: 'row', alignItems: 'center' },
  verifiedText: { color: '#20C997', marginLeft: 4, fontWeight: 'bold' },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  description: { color: '#8892B0', lineHeight: 22 },
  bottomBar: { flexDirection: 'row', padding: 20, gap: 15, backgroundColor: '#0A1C3A' },
  chatBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,123,255,0.1)', paddingVertical: 16, borderRadius: 16, gap: 8 },
  chatBtnText: { color: '#007BFF', fontWeight: 'bold', fontSize: 16 },
  bookBtn: { flex: 1, backgroundColor: '#007BFF', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 16 },
  bookBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});