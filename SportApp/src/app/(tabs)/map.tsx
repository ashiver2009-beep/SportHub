import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';

type Marker = {
  id: string;
  name: string;
  subtitle: string;
  type: 'trainer' | 'venue';
  rating?: number;
  lat: number;
  lng: number;
  initials: string;
};

const ALL_MARKERS: Marker[] = [
  // Тренеры
  { id: '1', name: 'Алексей Петров', subtitle: 'Футбол • 1.2 км от вас', type: 'trainer', rating: 4.9, lat: 55.7601, lng: 37.6021, initials: 'АП' },
  { id: '2', name: 'Мария Волкова', subtitle: 'Функциональный тренинг • 0.8 км', type: 'trainer', rating: 4.8, lat: 55.7522, lng: 37.5920, initials: 'МВ' },
  { id: '3', name: 'Илья Соколов', subtitle: 'Теннис • 2.1 км', type: 'trainer', rating: 4.7, lat: 55.7450, lng: 37.6150, initials: 'ИС' },

  // Площадки
  { id: 'v1', name: 'Sport Point', subtitle: 'Москва, ул. Спортивная, 12', type: 'venue', lat: 55.7080, lng: 37.5780, initials: 'SP' },
  { id: 'v2', name: 'Стадион Динамо', subtitle: 'Москва, ул. Динамо, 3', type: 'venue', lat: 55.7900, lng: 37.5590, initials: 'СД' },
  { id: 'v3', name: 'Корт №3', subtitle: 'Москва, пр-т Мира, 8', type: 'venue', lat: 55.7800, lng: 37.6300, initials: 'К3' },
  { id: 'v4', name: 'Уличная площадка', subtitle: 'Парк Горького • Бесплатно', type: 'venue', lat: 55.7300, lng: 37.6010, initials: 'УП' },
  { id: 'v5', name: 'Бесплатный корт', subtitle: 'Лужники • Бесплатно', type: 'venue', lat: 55.7150, lng: 37.5530, initials: 'БК' },
];

export default function MapScreen() {
  const router = useRouter();

  const [selectedMarker, setSelectedMarker] = useState<Marker | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'trainer' | 'venue'>('all');

  const q = search.toLowerCase().trim();

  const visibleMarkers = ALL_MARKERS.filter(m => {
    const matchesFilter = filter === 'all' || m.type === filter;
    const matchesSearch = !q || m.name.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <style>
        html, body, #map { margin: 0; padding: 0; height: 100%; background: #050B14; }
        .leaflet-popup-content-wrapper { background: #0A1C3A; color: #FFF; border-radius: 12px; }
        .leaflet-popup-tip { background: #0A1C3A; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script>
        var map = L.map('map').setView([55.7558, 37.6173], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map);

        var markers = ${JSON.stringify(visibleMarkers.map(m => ({
          id: m.id,
          lat: m.lat,
          lng: m.lng,
          name: m.name,
          subtitle: m.subtitle,
          type: m.type,
        })))};

        markers.forEach(function(m) {
          var iconColor = m.type === 'trainer' ? '#007BFF' : '#20C997';
          var icon = L.divIcon({
            className: '',
            html: '<div style="background:' + iconColor + ';width:32px;height:32px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:13px;">' + m.name.charAt(0) + '</div>',
            iconSize: [32, 32],
            iconAnchor: [16, 16]
          });

          var marker = L.marker([m.lat, m.lng], { icon: icon }).addTo(map);
          marker.bindPopup('<b>' + m.name + '</b><br>' + m.subtitle);
          marker.on('click', function() {
            window.ReactNativeWebView.postMessage(JSON.stringify({ id: m.id }));
          });
        });
      </script>
    </body>
    </html>
  `;

  const handleFilterPress = () => {
    Alert.alert('Фильтр', 'Показать на карте:', [
      { text: 'Все', onPress: () => setFilter('all') },
      { text: 'Только тренеры', onPress: () => setFilter('trainer') },
      { text: 'Только площадки', onPress: () => setFilter('venue') },
      { text: 'Отмена', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <WebView
        source={{ html: mapHtml }}
        style={StyleSheet.absoluteFill}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            const found = ALL_MARKERS.find(m => m.id === data.id);
            if (found) setSelectedMarker(found);
          } catch (e) {}
        }}
      />

      <SafeAreaView style={styles.topControls}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#8892B0" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Поиск на карте..."
            placeholderTextColor="#8892B0"
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={handleFilterPress}>
          <Ionicons name="options-outline" size={20} color="#FFF" />
        </TouchableOpacity>
      </SafeAreaView>

      {selectedMarker && (
        <View style={styles.bottomCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatar, selectedMarker.type === 'venue' && { backgroundColor: 'rgba(32,201,151,0.2)' }]}>
              <Text style={[styles.avatarText, selectedMarker.type === 'venue' && { color: '#20C997' }]}>
                {selectedMarker.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.trainerName}>{selectedMarker.name}</Text>
              <Text style={styles.trainerSport}>{selectedMarker.subtitle}</Text>
              <Text style={{ color: selectedMarker.type === 'trainer' ? '#007BFF' : '#20C997', fontSize: 12, marginTop: 4, fontWeight: '600' }}>
                {selectedMarker.type === 'trainer' ? 'Тренер' : 'Площадка'}
              </Text>
            </View>
            {selectedMarker.rating && (
              <View style={styles.ratingBox}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.ratingText}>{selectedMarker.rating}</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => {
              if (selectedMarker.type === 'trainer') router.push('/trainer-card');
              else router.push('/booking');
            }}
          >
            <Text style={styles.bookButtonText}>Подробнее</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },

  topControls: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 28, 58, 0.9)',
    borderRadius: 20,
    height: 44,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: '#FFF', fontSize: 15 },

  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  bottomCard: {
    position: 'absolute',
    bottom: 110,
    left: 20,
    right: 20,
    borderRadius: 24,
    padding: 20,
    backgroundColor: 'rgba(10, 28, 58, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 123, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { color: '#007BFF', fontWeight: 'bold', fontSize: 18 },
  trainerName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  trainerSport: { color: '#8892B0', fontSize: 14, marginTop: 4 },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  ratingText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  bookButton: {
    backgroundColor: '#007BFF',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  bookButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});