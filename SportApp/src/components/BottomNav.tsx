import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { BlurView } from 'expo-blur';


export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname(); 

  // Массив с вкладками
  const navItems = [
    { name: 'Главная', icon: 'home', route: '/athlete' },
    { name: 'Карта', icon: 'map-outline', route: '/map' },
    { name: 'Чаты', icon: 'chatbubble-ellipses-outline', route: '/chats' },
    { name: 'Профиль', icon: 'person-outline', route: '/profile' },
  ];

  return (
    <BlurView intensity={30} tint="dark" style={styles.floatingNav}>
      {navItems.map((item) => {
        const isActive = pathname === item.route; 
        return (
          <TouchableOpacity 
            key={item.name} 
            style={styles.navItem}
            onPress={() => router.push(item.route as any)}
          >
            <View style={[styles.iconContainer, isActive && styles.activeIconBg]}>
              <Ionicons name={item.icon as any} size={22} color={isActive ? '#FFF' : '#8892B0'} />
            </View>
            <Text style={[styles.navText, isActive && styles.navTextActive]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  floatingNav: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 45, 
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.05)', 
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  iconContainer: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  activeIconBg: { backgroundColor: '#007BFF' },
  navText: { fontSize: 11, color: '#8892B0', marginTop: 2 },
  navTextActive: { color: '#FFF', fontWeight: 'bold' }
});