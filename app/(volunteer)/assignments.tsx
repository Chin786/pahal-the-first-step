import { View, Text, StyleSheet } from 'react-native';
export default function AssignmentsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Assignments</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0F1E' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#F9FAFB' },
});
