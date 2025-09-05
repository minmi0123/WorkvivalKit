// app/rich-calc.tsx
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';

export default function RichCalcScreen() {
  const [salary, setSalary] = useState('');
  const [result, setResult] = useState('');

  const targets = [
    { name: '서울 아파트', price: 1300000000, emoji: '🏠' },
    { name: '벤츠 G바겐', price: 260000000, emoji: '🚗' },
    { name: '프라이빗 제트기', price: 10000000000, emoji: '✈️' },
    { name: '한남더힐 펜트하우스', price: 9000000000, emoji: '🏢' },
    { name: '부자 1% 진입', price: 3600000000, emoji: '🤑' },
  ];
  

  const calculate = () => {
    const yearly = parseFloat(salary) * 10000 * 12;
  
    if (isNaN(yearly) || yearly <= 0) {
      setResult('정확한 월급을 입력해주세요!');
      return;
    }
  
    let results: string[] = [];
  
    for (const target of targets) {
      const years = target.price / yearly;
      const line = `${target.name} 사려면 약 ${Math.ceil(years)}년 걸려요 ${target.emoji}`;
      results.push(line);
    }
  
    setResult(results.join('\n'));
  };
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💸 희망회로 OFF 계산기 💸</Text>
      <TextInput
        style={styles.input}
        placeholder="월급을 입력하세요 (만원)"
        keyboardType="numeric"
        onChangeText={setSalary}
        value={salary}
      />
      <Button title="계산하기" onPress={calculate} />
      <Text style={styles.result}>{result}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, width: '80%', marginBottom: 20, borderRadius: 5 },
  result: { marginTop: 30, fontSize: 18, textAlign: 'center' },
});
