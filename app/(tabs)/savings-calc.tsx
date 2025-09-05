import * as MediaLibrary from 'expo-media-library';
import { useRef, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

export default function SavingsCalcScreen() {
  const [salary, setSalary] = useState('100만원');
  const [savings, setSavings] = useState('50만원');
  const [target, setTarget] = useState('1억원');
  const [result, setResult] = useState('');
  const [result2, setResult2] = useState('');
  const viewRef = useRef<View>(null);

  const calculate = () => {
    // 단위 제거하고 숫자만 추출
    const salaryNum = parseFloat(salary.replace('만원', '')) * 10000;
    const savingsNum = parseFloat(savings.replace('만원', '')) * 10000;
    const targetNum = parseFloat(target.replace('억원', '')) * 100000000; // 억 단위

    if (savingsNum > salaryNum) {
      setResult('저축액이 월급보다 클 수 없어요!');
      setResult2('');
      return;
    }
    if (isNaN(salaryNum) || isNaN(savingsNum) || isNaN(targetNum) || 
        salaryNum <= 0 || savingsNum <= 0 || targetNum <= 0) {
      setResult('정확한 값을 입력해주세요!');
      setResult2('');

      return;
    }


    // 저축률 계산
    const savingsRate = (savingsNum / salaryNum) * 100;
    
    // 목표까지 걸리는 기간 (개월)
    const months = targetNum / savingsNum;
    const years = Math.floor(months / 12);
    const remainingMonths = Math.floor(months % 12);

    // 목표 달성 예상일 계산
    const today = new Date();
    const targetDate = new Date(today.getFullYear(), today.getMonth() + months, today.getDate());

    // 결과 메시지
    let resultText = `💰 저축률 계산기 💰\n\n`;
    resultText += `월급: ${salary}\n`;
    resultText += `저축: ${savings} → 💾 저축률 ${savingsRate.toFixed(1)}%\n\n`;
    resultText += `목표 금액: ${target}\n`;
    resultText += `도달까지: 약 ${Math.ceil(months)}개월 (${years}년 ${remainingMonths}개월)\n\n`;
    resultText += `📅 목표 달성 예상일: ${targetDate.getFullYear()}년 ${targetDate.getMonth() + 1}월`;

    setResult(resultText);

    // 감성 메시지
    let emotionMessage = '';
    if (savingsRate >= 50) {
      emotionMessage = '🔥 절약왕이시네요! 부자될 각!';
    } else if (savingsRate >= 30) {
      emotionMessage = '💪 착실히 모으고 계세요!';
    } else if (savingsRate >= 10) {
      emotionMessage = '😅 조금 더 아껴보면 어떨까요?';
    } else {
      emotionMessage = '🥲 지출 점검이 필요할지도...';
    }

    setResult2(emotionMessage);
  };

  const takeScreenshot = async () => {
    try {
      if (!viewRef.current) {
        Alert.alert('오류', '캡처할 내용이 없습니다.');
        return;
      }

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '갤러리에 저장하려면 권한이 필요합니다.');
        return;
      }

      const uri = await captureRef(viewRef, {
        format: 'png',
        quality: 1,
      });

      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('저축률계산기', asset, false);

      Alert.alert('성공!', '스크린샷이 갤러리에 저장되었습니다! 📸');
    } catch (error) {
      console.error('스크린샷 오류:', error);
      Alert.alert('오류', '스크린샷 저장에 실패했습니다.');
    }
  };

  const resetAll = () => {
    setSalary('100만원');
    setSavings('50만원');
    setTarget('1억원');
    setResult('');
    setResult2('');
  };

  // 금액 조절 함수들
  const adjustAmount = (amountStr: string, increment: number, setter: (amount: string) => void, unit: string) => {
    try {
      // 단위 제거하고 숫자만 추출
      const currentAmount = parseFloat(amountStr.replace(unit, '')) || 0;
      let newAmount = currentAmount + increment;
      
      // 최소값 0으로 제한
      if (newAmount < 0) {
        newAmount = 0;
      }
      
      setter(newAmount.toString() + unit);
    } catch (error) {
      // 에러 발생시 기본값으로 설정
      if (unit === '만원') {
        setter('100만원');
      } else if (unit === '억원') {
        setter('1억원');
      }
    }
  };

  const AmountInputWithControls = ({ 
    value, 
    onChangeText, 
    placeholder,
    suffix,
    increment = 50,
    unit
  }: { 
    value: string; 
    onChangeText: (text: string) => void; 
    placeholder: string;
    suffix: string;
    increment?: number;
    unit: string;
  }) => (
    <View style={styles.amountInputContainer}>
      <TouchableOpacity 
        style={styles.amountButton} 
        onPress={() => adjustAmount(value, increment, onChangeText, unit)}
      >
        <Text style={styles.amountButtonText}>▲</Text>
      </TouchableOpacity>
      
      <View style={styles.amountInputWrapper}>
        <TextInput
          style={styles.amountInput}
          placeholder={placeholder}
          keyboardType="numeric"
          onChangeText={onChangeText}
          value={value}
        />
        <Text style={styles.amountSuffix}>{suffix}</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.amountButton} 
        onPress={() => adjustAmount(value, -increment, onChangeText, unit)}
      >
        <Text style={styles.amountButtonText}>▼</Text>
      </TouchableOpacity>
    </View>
  );

  const { width, height } = Dimensions.get('window');
  const isSmallScreen = width < 400;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>💰 저축률 계산기 💰</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>월급:</Text>
        <AmountInputWithControls
          value={salary}
          onChangeText={setSalary}
          placeholder="입력하세요"
          suffix=""
          unit="만원"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>저축:</Text>
        <AmountInputWithControls
          value={savings}
          onChangeText={setSavings}
          placeholder="입력하세요"
          suffix=""
          increment={50}
          unit="만원"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>목표:</Text>
        <AmountInputWithControls
          value={target}
          onChangeText={setTarget}
          placeholder="입력하세요"
          suffix=""
          increment={1}
          unit="억원"
        />
      </View>
      
      <TouchableOpacity style={styles.calculateButton} onPress={calculate}>
        <Text style={styles.calculateButtonText}>💰 계산하기</Text>
      </TouchableOpacity>
      
      {result && (
        <View style={styles.resultContainer}>
          <View ref={viewRef} style={styles.screenshotArea}>
            <Text style={styles.resultTitle}>📊 계산 결과</Text>
            <Text style={styles.result}>{result}</Text>
            <Text style={styles.result}>{result2}</Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.screenshotButton} onPress={takeScreenshot}>
              <Text style={styles.screenshotButtonText}>📸 스크린샷 저장</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.resetButton} onPress={resetAll}>
              <Text style={styles.resetButtonText}>🔄 초기화</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa'
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 16,
    minHeight: Dimensions.get('window').height - 100,
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    marginBottom: 24,
    color: '#495057',
    textAlign: 'center',
  },
  titleSmall: {
    fontSize: 24,
    marginBottom: 20,
  },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 20,
    width: '100%',
    maxWidth: 380,
  },
  inputLabel: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginRight: 12,
    color: '#495057',
    minWidth: 60,
  },
  input: { 
    flex: 1,
    borderWidth: 1, 
    borderColor: '#ccc', 
    padding: 10, 
    borderRadius: 5,
    fontSize: 16
  },
  inputSuffix: { 
    fontSize: 16, 
    marginLeft: 10, 
    color: '#6c757d',
    fontWeight: '500'
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
    flex: 1,
    minHeight: 44,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
    minWidth: 120,
  },
  amountInput: {
    flex: 1,
    padding: 10,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    minHeight: 40,
  },
  amountSuffix: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '600',
    marginLeft: 6,
    minWidth: 30,
  },
  amountButton: {
    padding: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    margin: 4,
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#495057',
  },
  resultContainer: { 
    marginTop: 32, 
    alignItems: 'center',
    width: '100%',
  },
  screenshotArea: { 
    backgroundColor: '#f8f9fa', 
    padding: 24, 
    borderRadius: 16, 
    borderWidth: 2, 
    borderColor: '#e9ecef',
    marginBottom: 20,
    width: '100%',
    maxWidth: 350,
  },
  resultTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 20,
    color: '#495057'
  },
  result: { 
    fontSize: 18, 
    textAlign: 'center', 
    marginBottom: 12,
    color: '#212529',
    lineHeight: 26
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  screenshotButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 120,
  },
  screenshotButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 120,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  calculateButton: {
    backgroundColor: '#495057',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 24,
    minWidth: 200,
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
