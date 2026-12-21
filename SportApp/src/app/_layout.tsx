import { Stack } from 'expo-router';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '../context/BookingContext';
import { UserProvider } from '../context/UserContext';
import { ChatProvider } from '../context/ChatContext';

const MyDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#050B14',
  },
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider value={MyDarkTheme}>
        <ChatProvider>
          <UserProvider>
            <BookingProvider>
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: 'slide_from_right',
                  animationDuration: 150,
                  contentStyle: { backgroundColor: '#050B14' },
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="login" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="trainer-card" />
                <Stack.Screen name="booking" />
                <Stack.Screen name="my-bookings" />
              </Stack>
            </BookingProvider>
          </UserProvider>
        </ChatProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
