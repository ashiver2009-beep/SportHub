import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, TouchableOpacity, useWindowDimensions, Text } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, Easing, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '../../context/UserContext';
import { useChat } from '../../context/ChatContext';

function CustomTabBar({ state }: any) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { selectedRole } = useUser();
  const { chats } = useChat();

  // Считаем непрочитанные для текущей роли
  const roleChats = chats.filter(chat => {
    if (selectedRole === 'Спортсмен') return chat.role !== 'Спортсмен';
    if (selectedRole === 'Тренер') return chat.role !== 'Тренер';
    return chat.role !== 'Площадка';
  });
  const unreadCount = roleChats.reduce((sum, c) => sum + (c.unread || 0), 0);

  let TABS = [];
  if (selectedRole === 'Тренер') {
    TABS = [
      { name: 'trainer', icon: 'briefcase', outlineIcon: 'briefcase-outline' },
      { name: 'chats', icon: 'chatbubble-ellipses', outlineIcon: 'chatbubble-ellipses-outline' },
      { name: 'profile', icon: 'person', outlineIcon: 'person-outline' },
    ];
  } else if (selectedRole === 'Площадка') {
    TABS = [
      { name: 'venue', icon: 'business', outlineIcon: 'business-outline' },
      { name: 'chats', icon: 'chatbubble-ellipses', outlineIcon: 'chatbubble-ellipses-outline' },
      { name: 'profile', icon: 'person', outlineIcon: 'person-outline' },
    ];
  } else {
    TABS = [
      { name: 'athlete', icon: 'home', outlineIcon: 'home-outline' },
      { name: 'map', icon: 'map', outlineIcon: 'map-outline' },
      { name: 'chats', icon: 'chatbubble-ellipses', outlineIcon: 'chatbubble-ellipses-outline' },
      { name: 'profile', icon: 'person', outlineIcon: 'person-outline' },
    ];
  }

  const tabWidth = (width - 40) / TABS.length;

  const activeIndex = TABS.findIndex(t => t.name === state.routes[state.index].name);
  const currentIndex = activeIndex !== -1 ? activeIndex : 0;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: withTiming(currentIndex * tabWidth, { duration: 250, easing: Easing.out(Easing.quad) }) },
      ],
    };
  });

  return (
    <Animated.View
      entering={FadeInDown.duration(600).springify()}
      style={[styles.tabBarContainer, { bottom: Math.max(insets.bottom, 15), width: width - 40 }]}
    >
      <View style={styles.background} />

      <Animated.View style={[styles.activeCircle, { width: tabWidth }, animatedStyle]}>
        <View style={styles.blueCircle} />
      </Animated.View>

      <View style={styles.tabsRow}>
        {TABS.map((tab) => {
          const isFocused = state.routes[state.index].name === tab.name;

          const onPress = () => {
            if (!isFocused) {
              router.navigate(`/(tabs)/${tab.name}` as any);
            }
          };

          return (
            <TouchableOpacity key={tab.name} onPress={onPress} style={styles.tabItem} activeOpacity={0.8}>
              <View style={styles.iconWrapper}>
                <Ionicons
                  name={(isFocused ? tab.icon : tab.outlineIcon) as any}
                  size={26}
                  color={isFocused ? '#FFF' : '#8892B0'}
                />
                {tab.name === 'chats' && unreadCount > 0 && (
                  <View style={styles.chatBadge}>
                    <Text style={styles.chatBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { backgroundColor: '#050B14' },
      }}
    >
      <Tabs.Screen name="athlete" />
      <Tabs.Screen name="map" />
      <Tabs.Screen name="chats" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="trainer" />
      <Tabs.Screen name="venue" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    left: 20,
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
  },
  background: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0A1C3A',
  },
  tabsRow: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    zIndex: 2,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCircle: {
    position: 'absolute',
    top: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  blueCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007BFF',
  },
  chatBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  chatBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});