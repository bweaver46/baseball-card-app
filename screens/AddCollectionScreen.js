import { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text, TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { supabase } from '../supabase';

export default function AddCollectionScreen({ navigation }) {
  const [type, setType] = useState('set');
  const [name, setName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [year, setYear] = useState('');
  const [subset, setSubset] = useState('');

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Missing Info', 'Please enter a name for this collection.');
      return;
    }

    const { error } = await supabase.from('collections').insert({
      collection_type: type,
      name: name.trim(),
      manufacturer: manufacturer.trim() || null,
      year: year ? parseInt(year) : null,
      subset: subset.trim() || null,
    });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Saved!', 'Collection added successfully.');
      navigation.goBack();
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Collection Type</Text>
      <View style={styles.typeRow}>
        {['set', 'player', 'team'].map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.typeBtn, type === t && styles.typeActive]}
            onPress={() => setType(t)}
          >
            <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Name *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder={type === 'set' ? 'e.g. Topps 2026 Series 1' : type === 'player' ? 'e.g. Nolan Ryan' : 'e.g. Houston Astros'}
        placeholderTextColor="#555"
      />

      {type === 'set' && (
        <>
          <Text style={styles.label}>Manufacturer</Text>
          <TextInput style={styles.input} value={manufacturer} onChangeText={setManufacturer}
            placeholder="e.g. Topps, Donruss, Upper Deck" placeholderTextColor="#555" />

          <Text style={styles.label}>Year</Text>
          <TextInput style={styles.input} value={year} onChangeText={setYear}
            placeholder="e.g. 2026" keyboardType="numeric" placeholderTextColor="#555" />

          <Text style={styles.label}>Subset</Text>
          <TextInput style={styles.input} value={subset} onChangeText={setSubset}
            placeholder="e.g. Series 1, Finest, Stadium Club" placeholderTextColor="#555" />
        </>
      )}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Collection</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b2a', padding: 16 },
  label: { color: '#aaa', fontSize: 13, marginBottom: 6, marginTop: 16 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, padding: 12, borderRadius: 10, backgroundColor: '#1b2a3b', alignItems: 'center' },
  typeActive: { backgroundColor: '#e63946' },
  typeText: { color: '#aaa', fontWeight: '600' },
  typeTextActive: { color: '#fff' },
  input: { backgroundColor: '#1b2a3b', color: '#fff', borderRadius: 10, padding: 14, fontSize: 15 },
  saveBtn: { marginTop: 30, backgroundColor: '#e63946', borderRadius: 12, padding: 16, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});