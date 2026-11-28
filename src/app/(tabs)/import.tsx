import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function ImportScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Importar Musicas</Text>
      </View>
      <Text style={styles.info}>Em desenvolvimento. Use a aba Biblioteca.</Text>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  header: { padding: 20, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#111' },
  info: { padding: 20, textAlign: 'center', color: '#666' },
});
