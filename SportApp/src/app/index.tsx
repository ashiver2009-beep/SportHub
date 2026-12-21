import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '../context/UserContext'; 

export default function WelcomeScreen() {
  const router = useRouter();
  const { setSelectedRole } = useUser(); 

  // <-- Обновленная функция: сохраняем роль и передаем её в адресную строку
  const handleRoleSelect = (role: string) => {
    setSelectedRole(role); // Сохраняем в память
    // Переходим на логин и передаем роль прямо в адресе
    router.push({ pathname: '/login', params: { role: role } }); 
  };

  return (
    <LinearGradient
      colors={['#051022', '#0A1C3A', '#102F63']}
      style={styles.background}
    >
      <StatusBar style="light" />
      
      {/* Фоновые круги */}
      <View style={styles.bgCircleLarge} />
      <View style={styles.bgCircleSmall} />

      <SafeAreaView style={styles.container}>
        
        {/* Шапка с логотипом */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={[styles.logoShapeBlue, { backgroundColor: '#007BFF' }]} />
            <View style={[styles.logoShapeGreen, { backgroundColor: '#20C997' }]} />
          </View>
          <Text style={styles.logoText}>СпортХаб</Text>
        </View>

        {/* Блок с текстом */}
        <View style={styles.titleContainer}>
          <Text style={styles.slogan}>ТВОЙ СПОРТ. ТВОИ ЛЮДИ.</Text>
          <Text style={styles.title}>Двигайся{"\n"}вместе с нами</Text>
          <Text style={styles.subtitle}>Тренеры, площадки и тренировки — в одном приложении.</Text>
        </View>

        {/* Кнопки */}
        <View style={styles.buttonsContainer}>
          
          <TouchableOpacity style={styles.whiteButton} onPress={() => handleRoleSelect('Спортсмен')}>
            <View style={styles.iconCircleWhite}>
               <Ionicons name="tennisball-outline" size={22} color="#007BFF" />
            </View>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.whiteButtonTitle}>Я Спортсмен/ка</Text>
              <Text style={styles.whiteButtonSubtitle}>Найти тренировку</Text>
            </View>
            <Ionicons name="arrow-forward" size={22} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.transparentButton} onPress={() => handleRoleSelect('Тренер')}>
            <View style={styles.iconCircle}>
               <Ionicons name="person-outline" size={22} color="#FFF" />
            </View>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.transparentButtonTitle}>Я Тренер/ша</Text>
              <Text style={styles.transparentButtonSubtitle}>Найти клиентов</Text>
            </View>
            <Ionicons name="arrow-forward" size={22} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.transparentButton} onPress={() => handleRoleSelect('Площадка')}>
            <View style={styles.iconCircle}>
               <Ionicons name="business-outline" size={22} color="#FFF" />
            </View>
            <View style={styles.buttonTextContainer}>
              <Text style={styles.transparentButtonTitle}>Я Площадка</Text>
              <Text style={styles.transparentButtonSubtitle}>Управлять арендой</Text>
            </View>
            <Ionicons name="arrow-forward" size={22} color="#FFF" />
          </TouchableOpacity>

        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  bgCircleLarge: {
    position: 'absolute',
    top: -50,
    right: -150,
    width: 450,
    height: 450,
    borderRadius: 225,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  bgCircleSmall: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 50, 
  },
  logoContainer: {
    flexDirection: 'row',
    marginRight: 12,
  },
  logoShapeBlue: {
    width: 14,
    height: 24,
    borderRadius: 6,
    marginRight: -6,
    zIndex: 2,
  },
  logoShapeGreen: {
    width: 14,
    height: 24,
    borderRadius: 6,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  titleContainer: {
    marginBottom: 40, 
  },
  slogan: {
    fontSize: 11,
    color: '#20C997',
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  title: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFF',
    lineHeight: 46,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#A0B0C0',
    lineHeight: 24,
    paddingRight: 20,
  },
  buttonsContainer: {
    gap: 12, 
  },
  whiteButton: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  transparentButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconCircleWhite: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  buttonTextContainer: {
    flex: 1,
  },
  whiteButtonTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#000',
  },
  whiteButtonSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  transparentButtonTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FFF',
  },
  transparentButtonSubtitle: {
    fontSize: 13,
    color: '#A0B0C0',
    marginTop: 2,
  },
});