import { useEffect, useState } from 'react';
import {
    RefreshControl,
    ScrollView, StyleSheet,
    Text,
    View
} from 'react-native';
import { supabase } from '../supabase';

export default function DashboardScreen() {
  const [stats, setStats] = useState({
    totalSets: 0,
    totalPlayers: 0,
    totalTeams: 0,
    totalCards: 0,
    totalOwned: 0,
    completionPercent: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  async function loadStats() {
    const { data: collections } = await supabase.from('collections').select('*');
    const { data: owned } = await supabase.from('owned_cards').select('*');

    if (!collections || !owned) return;

    const sets = collections.filter(c => c.collection_type === 'set').length;
    const players = collections.filter(c => c.collection_type === 'player').length;
    const teams = collections.filter(c => c.collection_type === 'team').length;

    const totalNeeded = owned.reduce((sum, c) => sum + (c.quantity_needed || 1), 0);
    const totalOwned = owned.reduce((sum, c) => sum + (c.quantity_owned || 0), 0);
    const percent = totalNeeded > 0 ? Math.round((totalOwned / totalNeeded) * 100) : 0;

    setStats({
      totalSets: sets,
      totalPlayers: players,
      totalTeams: teams,
      totalCards: totalNeeded,
      totalOwned,
      completionPercent: percent,
    });
  }

  useEffect(() => { loadStats(); }, []);

  async function onRefresh() {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>⚾ My Card Collection</Text>

      <View style={styles.bigStat}>
        <Text style={styles.bigNumber}>{stats.completionPercent}%</Text>
        <Text style={styles.bigLabel}>Overall Completion</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${stats.completionPercent}%` }]} />
        </View>
      </View>

      <View style={styles.grid}>
        <StatCard label="Sets" value={stats.totalSets} icon="📦" />
        <StatCard label="Players" value={stats.totalPlayers} icon="🧑" />
        <StatCard label="Teams" value={stats.totalTeams} icon="🏟️" />
        <StatCard label="Total Cards" value={stats.totalCards} icon="🃏" />
        <StatCard label="Cards Owned" value={stats.totalOwned} icon="✅" />
        <StatCard label="Still Need" value={stats.totalCards - stats.totalOwned} icon="🔍" />
      </View>
    </ScrollView>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardIcon}>{icon}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b2a', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20, marginTop: 10 },
  bigStat: { backgroundColor: '#1b2a3b', borderRadius: 16, padding: 24, marginBottom: 20, alignItems: 'center' },
  bigNumber: { fontSize: 64, fontWeight: 'bold', color: '#e63946' },
  bigLabel: { fontSize: 16, color: '#aaa', marginBottom: 12 },
  progressBar: { width: '100%', height: 12, backgroundColor: '#333', borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#e63946', borderRadius: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: '#1b2a3b', borderRadius: 12, padding: 16, width: '48%', marginBottom: 12, alignItems: 'center' },
  cardIcon: { fontSize: 28, marginBottom: 6 },
  cardValue: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  cardLabel: { fontSize: 12, color: '#aaa', marginTop: 4 },
});