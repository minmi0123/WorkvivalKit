// app/rich-calc.tsx
import * as MediaLibrary from 'expo-media-library';
import { useRef, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

export default function RichCalcScreen() {
  const [salary, setSalary] = useState('100만원');
  const [result, setResult] = useState('');
  const [result2, setResult2] = useState('');
  const viewRef = useRef<View>(null);

  const targets = [
    { name: '서울 아파트', price: 1300000000, emoji: '🏠' ,message:''},
    { name: '벤츠 G바겐', price: 260000000, emoji: '🚗' ,message:''},
    { name: '프라이빗 제트기', price: 10000000000, emoji: '✈️' ,message:''},
    { name: '한남더힐 펜트하우스', price: 9000000000, emoji: '🏢' ,message:''},
  ];
  

  const calculate = () => {
    // '만원' 단위 제거하고 숫자만 추출
    const salaryNumber = parseFloat(salary.replace('만원', ''));
    const yearly = salaryNumber * 10000 * 12;

    if (isNaN(yearly) || yearly <= 0) {
      setResult('정확한 월급을 입력해주세요!');
      setResult2('');

      return;
    }
  
    let results: string[] = [];
    let results2: string[] = [];
  
    for (const target of targets) {
        // 결과 계산
      const years = target.price / yearly;
      const line = `${target.name} 사려면 약 ${Math.ceil(years)}년 걸려요 ${target.emoji}`;
      results.push(line);

      // 결론 문구
      if (years >= 100) {
        setResult2(`${target.message}\n💀 현생에서는 불가능할지도...`);
      } else if (years >= 30) {
        setResult2(`${target.message}\n🥹 희망을 잃지 마세요`);
      } else if (years >= 10){
        setResult2(`${target.message}\n🔥 오 가능성 있어요!`);
      } else {
        setResult2(`${target.message}\n🎉 지금 당장 사러갑시당`);
      }

      
    }
  
    setResult(results.join('\n'));
  };

  const takeScreenshot = async () => {
    try {
      if (!viewRef.current) {
        Alert.alert('오류', '캡처할 내용이 없습니다.');
        return;
      }

      // 권한 요청
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '갤러리에 저장하려면 권한이 필요합니다.');
        return;
      }

      // 스크린샷 캡처
      const uri = await captureRef(viewRef, {
        format: 'png',
        quality: 1,
      });

      // 갤러리에 저장
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('부자계산기', asset, false);

      Alert.alert('성공!', '스크린샷이 갤러리에 저장되었습니다! 📸');
    } catch (error) {
      console.error('스크린샷 오류:', error);
      Alert.alert('오류', '스크린샷 저장에 실패했습니다.');
    }
  };

  const resetAll = () => {
    setSalary('100만원');
    setResult('');
    setResult2('');
  };

  // 금액 조절 함수들 (50만원씩)
  const adjustAmount = (amountStr: string, increment: number, setter: (amount: string) => void) => {
    try {
      // '만원' 단위 제거하고 숫자만 추출
      const currentAmount = parseFloat(amountStr.replace('만원', '')) || 0;
      let newAmount = currentAmount + increment;
      
      // 최소값 0으로 제한
      if (newAmount < 0) {
        newAmount = 0;
      }
      
      setter(newAmount.toString() + '만원');
    } catch (error) {
      // 에러 발생시 기본값으로 설정
      setter('100만원');
    }
  };

  const AmountInputWithControls = ({ 
    value, 
    onChangeText, 
    placeholder,
    suffix 
  }: { 
    value: string; 
    onChangeText: (text: string) => void; 
    placeholder: string;
    suffix: string;
  }) => (
    <View style={styles.amountInputContainer}>
      <TouchableOpacity 
        style={styles.amountButton} 
        onPress={() => adjustAmount(value, 50, onChangeText)}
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
        onPress={() => adjustAmount(value, -50, onChangeText)}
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
        <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>💸 부자 계산기 💸</Text>
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>월급:</Text>
        <AmountInputWithControls
          value={salary}
          onChangeText={setSalary}
          placeholder="입력하세요"
          suffix=""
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
    marginBottom: 24,
    width: '100%',
    maxWidth: 380,
  },
  inputLabel: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginRight: 12,
    color: '#495057',
    // minWidth: 60,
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
