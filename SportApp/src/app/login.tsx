import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../context/UserContext';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { selectedRole, setSelectedRole } = useUser();

  // 1. Берем роль из параметров адреса, если там пусто — из памяти, если и там пусто — Спортсмен
  const initialRole = params.role ? String(params.role) : (selectedRole || 'Спортсмен');
  const [activeRole, setActiveRole] = useState(initialRole);

  // 2. Если параметры изменились (например, перешли с другого экрана), обновляем
  useEffect(() => {
    if (params.role) {
      const roleFromParams = String(params.role);
      setActiveRole(roleFromParams);
      setSelectedRole(roleFromParams);
    }
  }, [params.role]);

  // 3. При клике на вкладку вручную — меняем и визуал, и память
  const handleTabClick = (role: string) => {
    setActiveRole(role);
    setSelectedRole(role);
  };

  // 4. Обработка кнопки "Войти"
    const handleLogin = () => {
    if (activeRole === 'Спортсмен') {
      router.replace('/athlete');
    } else if (activeRole === 'Тренер') {
      router.replace('/trainer');
    } else if (activeRole === 'Площадка') {
      router.replace('/venue');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Шапка с кнопкой Назад и Логотипом */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        
        <View style={styles.logoContainer}>
          <View style={[styles.logoShapeBlue, { backgroundColor: '#007BFF' }]} />
          <View style={[styles.logoShapeGreen, { backgroundColor: '#20C997' }]} />
          <Text style={styles.logoText}>СпортХаб</Text>
        </View>
      </View>

      {/* Обертка для центрирования формы */}
      <View style={styles.formWrapper}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Войти в аккаунт</Text>
          <Text style={styles.subtitle}>Продолжайте двигаться к своим целям.</Text>

          {/* Переключатель ролей */}
          <View style={styles.tabs}>
            <TouchableOpacity 
              style={[styles.tab, activeRole === 'Спортсмен' && styles.activeTab]} 
              onPress={() => handleTabClick('Спортсмен')}
            >
              <Text style={activeRole === 'Спортсмен' ? styles.tabTextActive : styles.tabText}>Спортсмен</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.tab, activeRole === 'Тренер' && styles.activeTab]} 
              onPress={() => handleTabClick('Тренер')}
            >
              <Text style={activeRole === 'Тренер' ? styles.tabTextActive : styles.tabText}>Тренер</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.tab, activeRole === 'Площадка' && styles.activeTab]} 
              onPress={() => handleTabClick('Площадка')}
            >
              <Text style={activeRole === 'Площадка' ? styles.tabTextActive : styles.tabText}>Площадка</Text>
            </TouchableOpacity>
          </View>

          {/* Поля ввода */}
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#A0B0C0" style={styles.inputIcon} />
            <TextInput style={styles.input} placeholder="alex@sample.ru" placeholderTextColor="#6C7A8F" keyboardType="email-address" autoCapitalize="none" />
          </View>
          
          <Text style={styles.label}>Пароль</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#A0B0C0" style={styles.inputIcon} />
            <TextInput style={styles.input} placeholder="........" secureTextEntry placeholderTextColor="#6C7A8F" />
            <Ionicons name="eye-outline" size={20} color="#A0B0C0" style={styles.eyeIcon} />
          </View>

          {/* Кнопка Войти */}
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Войти</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerButton} onPress={() => console.log('Регистрация')}>
            <Text style={styles.registerText}>
              Нет аккаунта? <Text style={styles.registerTextBold}>Зарегистрироваться</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A1C3A', paddingHorizontal: 24, paddingTop: 20 },
  header: { flexDirection: 'row', alignItems: 'center' },
  backButton: { marginRight: 15, padding: 5 },
  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoShapeBlue: { width: 14, height: 24, borderRadius: 6, marginRight: -6, zIndex: 2 },
  logoShapeGreen: { width: 14, height: 24, borderRadius: 6, marginRight: 10 },
  logoText: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  
  formWrapper: { flex: 1, justifyContent: 'center' },
  formContainer: { width: '100%' },
  
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFF', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#A0B0C0', marginBottom: 30 },
  
  tabs: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4, marginBottom: 30 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: 'rgba(255,255,255,0.15)' },
  tabText: { color: '#A0B0C0', fontWeight: '500', fontSize: 15 },
  tabTextActive: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },

  label: { fontSize: 14, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 12, marginBottom: 20, paddingHorizontal: 15 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 16, color: '#FFF' },
  eyeIcon: { marginLeft: 10 },

  loginButton: { 
    backgroundColor: '#007BFF', 
    paddingVertical: 18, 
    borderRadius: 30, 
    alignItems: 'center', 
    marginTop: 10 
  },
  loginButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  registerButton: { marginTop: 20, alignItems: 'center' },
  registerText: { color: '#A0B0C0', fontSize: 14 },
  registerTextBold: { fontWeight: 'bold', color: '#007BFF' }
});