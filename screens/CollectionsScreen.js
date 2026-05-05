import { useEffect, useState } from 'react';
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { supabase } from '../supabase';

export default function CollectionsScreen({ navigation }) {
  const [collections, setCollections] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  async function loadCollections() {
    const { data } = await supabase.from('collections').select('*').order('name');
    if (data) setCollections(data);
  }

  useEffect(() => {
    loadCollections();
    const unsubscribe = navigation.addListener('focus', loadCollections);
    return unsubscribe;
  }, [navigation]);

  async function onRefresh() {
    setRefreshing(true);
    await loadCollections();
    setRefreshing(false);
  }

  const filtered = filter === 'all' ? collections : collections.filter(c => c.collection_type === filter);

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {['all', 'set', 'player', 'team'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item}>
            <Text style={styles.itemType}>{item.collection_type.toUpperCase()}</Text>
            <Text style={styles.itemName}>{item.name}</Text>
            {item.year ? <Text style={styles.itemSub}>{item.year} • {item.manufacturer}</Text> : null}
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No collections yet. Add one!</Text>}
      />

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate('AddCollection')}
      >
        <Text style={styles.addBtnText}>+ Add Collection</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b2a' },
  filterRow: { flexDirection: 'row', padding: 12, gap: 8 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#1b2a3b' },
  filterActive: { backgroundColor: '#e63946' },
  filterText: { color: '#aaa', fontSize: 13 },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },
  item: { backgroundColor: '#1b2a3b', marginHorizontal: 12, marginBottom: 8, borderRadius: 12, padding: 16 },
  itemType: { fontSize: 10, color: '#e63946', fontWeight: 'bold', marginBottom: 4 },
  itemName: { fontSize: 18, color: '#fff', fontWeight: '600' },
  itemSub: { fontSize: 13, color: '#aaa', marginTop: 4 },
  empty: { color: '#aaa', textAlign: 'center', marginTop: 40, fontSize: 16 },
  addBtn: { margin: 16, backgroundColor: '#e63946', borderRadius: 12, padding: 16, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});