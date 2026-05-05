import { useEffect, useState } from 'react';
import {
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { supabase } from '../supabase';

export default function CardListScreen() {
  const [cards, setCards] = useState([]);
  const [collections, setCollections] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilter, setShowFilter] = useState('all'); // all, owned, needed
  const [filterPlayer, setFilterPlayer] = useState('');
  const [filterManufacturer, setFilterManufacturer] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [variantModal, setVariantModal] = useState(null);
  const [variantText, setVariantText] = useState('');

  async function loadData() {
    const { data: ownedData } = await supabase
      .from('owned_cards')
      .select('*, cards(*)');
    const { data: collectionData } = await supabase.from('collections').select('*');
    if (ownedData) setCards(ownedData);
    if (collectionData) setCollections(collectionData);
  }

  useEffect(() => { loadData(); }, []);

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  async function toggleOwned(item) {
    const newQty = item.quantity_owned >= item.quantity_needed
      ? 0
      : item.quantity_owned + 1;
    await supabase.from('owned_cards').update({ quantity_owned: newQty }).eq('id', item.id);
    loadData();
  }

  async function saveVariant() {
    if (!variantModal) return;
    await supabase.from('owned_cards').update({ variant_owned: variantText }).eq('id', variantModal.id);
    setVariantModal(null);
    setVariantText('');
    loadData();
  }

  let filtered = cards;

  if (showFilter === 'owned') filtered = filtered.filter(c => c.quantity_owned > 0);
  if (showFilter === 'needed') filtered = filtered.filter(c => c.quantity_owned < c.quantity_needed);
  if (filterPlayer) filtered = filtered.filter(c => c.cards?.player_name?.toLowerCase().includes(filterPlayer.toLowerCase()));
  if (filterManufacturer) filtered = filtered.filter(c => c.cards?.manufacturer?.toLowerCase().includes(filterManufacturer.toLowerCase()));
  if (filterYear) filtered = filtered.filter(c => String(c.cards?.year) === filterYear);
  if (filterTeam) filtered = filtered.filter(c => c.cards?.team?.toLowerCase().includes(filterTeam.toLowerCase()));

  return (
    <View style={styles.container}>
      {/* Status Filter */}
      <View style={styles.filterRow}>
        {['all', 'owned', 'needed'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, showFilter === f && styles.filterActive]}
            onPress={() => setShowFilter(f)}
          >
            <Text style={[styles.filterText, showFilter === f && styles.filterTextActive]}>
              Show {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search Filters */}
      <View style={styles.searchRow}>
        <TextInput style={styles.searchInput} value={filterPlayer} onChangeText={setFilterPlayer}
          placeholder="Player..." placeholderTextColor="#555" />
        <TextInput style={styles.searchInput} value={filterTeam} onChangeText={setFilterTeam}
          placeholder="Team..." placeholderTextColor="#555" />
      </View>
      <View style={styles.searchRow}>
        <TextInput style={styles.searchInput} value={filterManufacturer} onChangeText={setFilterManufacturer}
          placeholder="Brand..." placeholderTextColor="#555" />
        <TextInput style={[styles.searchInput, { flex: 0.5 }]} value={filterYear} onChangeText={setFilterYear}
          placeholder="Year..." placeholderTextColor="#555" keyboardType="numeric" />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const card = item.cards;
          const isOwned = item.quantity_owned >= item.quantity_needed;
          return (
            <View style={[styles.cardItem, isOwned && styles.cardOwned]}>
              <TouchableOpacity style={styles.checkbox} onPress={() => toggleOwned(item)}>
                <Text style={styles.checkboxText}>{isOwned ? '✅' : '⬜'}</Text>
              </TouchableOpacity>
              <View style={styles.cardInfo}>
                <Text style={styles.cardNumber}>#{card?.card_number}</Text>
                <Text style={styles.cardName}>{card?.player_name}</Text>
                <Text style={styles.cardSub}>{card?.manufacturer} {card?.year} • {card?.team}</Text>
                {card?.subset ? <Text style={styles.cardSub}>{card.subset}</Text> : null}
                {item.variant_owned ? <Text style={styles.variantBadge}>Variant: {item.variant_owned}</Text> : null}
                <Text style={styles.qty}>Owned: {item.quantity_owned} / {item.quantity_needed}</Text>
              </View>
              <TouchableOpacity onPress={() => { setVariantModal(item); setVariantText(item.variant_owned || ''); }}>
                <Text style={styles.variantBtn}>✏️</Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No cards match your filters.</Text>}
      />

      {/* Variant Modal */}
      <Modal visible={!!variantModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add / Edit Variant</Text>
            <TextInput
              style={styles.modalInput}
              value={variantText}
              onChangeText={setVariantText}
              placeholder="e.g. Pink Sparkle, Gold Foil..."
              placeholderTextColor="#555"
            />
            <TouchableOpacity style={styles.modalSave} onPress={saveVariant}>
              <Text style={styles.modalSaveText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setVariantModal(null)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b2a' },
  filterRow: { flexDirection: 'row', padding: 10, gap: 6 },
  filterBtn: { flex: 1, padding: 8, borderRadius: 20, backgroundColor: '#1b2a3b', alignItems: 'center' },
  filterActive: { backgroundColor: '#e63946' },
  filterText: { color: '#aaa', fontSize: 12 },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },
  searchRow: { flexDirection: 'row', paddingHorizontal: 10, gap: 8, marginBottom: 6 },
  searchInput: { flex: 1, backgroundColor: '#1b2a3b', color: '#fff', borderRadius: 10, padding: 10, fontSize: 13 },
  cardItem: { flexDirection: 'row', backgroundColor: '#1b2a3b', marginHorizontal: 10, marginBottom: 6, borderRadius: 12, padding: 12, alignItems: 'center' },
  cardOwned: { opacity: 0.6 },
  checkbox: { marginRight: 10 },
  checkboxText: { fontSize: 22 },
  cardInfo: { flex: 1 },
  cardNumber: { fontSize: 11, color: '#e63946', fontWeight: 'bold' },
  cardName: { fontSize: 16, color: '#fff', fontWeight: '600' },
  cardSub: { fontSize: 12, color: '#aaa' },
  variantBadge: { fontSize: 11, color: '#f4a261', marginTop: 2 },
  qty: { fontSize: 11, color: '#aaa', marginTop: 2 },
  variantBtn: { fontSize: 20, padding: 4 },
  empty: { color: '#aaa', textAlign: 'center', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 30 },
  modalBox: { backgroundColor: '#1b2a3b', borderRadius: 16, padding: 24 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  modalInput: { backgroundColor: '#0d1b2a', color: '#fff', borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 16 },
  modalSave: { backgroundColor: '#e63946', borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 10 },
  modalSaveText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  modalCancel: { color: '#aaa', textAlign: 'center', fontSize: 14 },
});