// app/(tabs)/coffee-calc.tsx
import * as MediaLibrary from 'expo-media-library';
import { useRef, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

export default function CoffeeCalcScreen() {
  const [coffeeCount, setCoffeeCount] = useState('1잔');
  const [result, setResult] = useState('');
  const [result2, setResult2] = useState('');
  const viewRef = useRef<View>(null);

  const COFFEE_PRICE = 3000; // 고정 1잔 가격 3천원
  const AIRPODS_PRO_PRICE = 350000; // 에어팟 프로 가격 (대략 35만원)

  const calculate = () => {
    const dailyCount = parseFloat(coffeeCount);

    if (isNaN(dailyCount) || dailyCount <= 0) {
      setResult('정확한 하루 커피 횟수를 입력해주세요!');
      setResult2('');
      return;
    }

    const yearlyCups = dailyCount * 365;
    const yearlyCost = yearlyCups * COFFEE_PRICE;
    const yearlyCostInManwon = Math.round(yearlyCost / 10000);
    
    const airpodsCount = Math.floor(yearlyCost / AIRPODS_PRO_PRICE);

    setResult(`1년 동안 ${yearlyCups}잔 = 총 ${yearlyCostInManwon}만원 사용`);
    
    if (airpodsCount > 0) {
      setResult2(`그 돈으로 에어팟 프로 ${airpodsCount}개 살 수 있었어요 🎧`);
    } else {
      setResult2('아직 에어팟 프로는 못 사지만... 조금만 더! ☕');
    }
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
      await MediaLibrary.createAlbumAsync('커피값계산기', asset, false);

      Alert.alert('성공!', '스크린샷이 갤러리에 저장되었습니다! 📸');
    } catch (error) {
      console.error('스크린샷 오류:', error);
      Alert.alert('오류', '스크린샷 저장에 실패했습니다.');
    }
  };

  const resetAll = () => {
    setCoffeeCount('1잔');
    setResult('');
    setResult2('');
  };

  // 커피 횟수 조절 함수들 (1잔씩)
  const adjustCount = (countStr: string, increment: number, setter: (count: string) => void) => {
    try {
      const currentCount = parseFloat(countStr.replace('잔', '')) || 0;
      let newCount = currentCount + increment;
      
      // 최소값 0으로 제한
      if (newCount < 0) {
        newCount = 0;
      }
      
      setter(newCount.toString() + '잔');
    } catch (error) {
      // 에러 발생시 기본값으로 설정
      setter('1');
    }
  };

  const CountInputWithControls = ({ 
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
    <View style={styles.countInputContainer}>
      <TouchableOpacity 
        style={styles.countButton} 
        onPress={() => adjustCount(value, 1, onChangeText)}
      >
        <Text style={styles.countButtonText}>▲</Text>
      </TouchableOpacity>
      
      <View style={styles.countInputWrapper}>
        <TextInput
          style={styles.countInput}
          placeholder={placeholder}
          keyboardType="numeric"
          onChangeText={onChangeText}
          value={value}
        />
        <Text style={styles.countSuffix}>{suffix}</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.countButton} 
        onPress={() => adjustCount(value, -1, onChangeText)}
      >
        <Text style={styles.countButtonText}>▼</Text>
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
        <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>☕ 커피값 계산기 ☕</Text>
      
      <View style={styles.priceInfo}>
        <Text style={styles.priceText}>1잔 가격: 3,000원</Text>
      </View>
      
      <View style={styles.inputContainer}>
        {/* <Text style={styles.inputLabel}>하루 커피:</Text> */}
        <CountInputWithControls
          value={coffeeCount}
          onChangeText={setCoffeeCount}
          placeholder="입력하세요"
          suffix="잔"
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
    color: '#8B4513',
    textAlign: 'center',
  },
  titleSmall: {
    fontSize: 24,
    marginBottom: 20,
  },
  priceInfo: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ffeaa7',
    width: '100%',
    maxWidth: 350,
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#856404',
    textAlign: 'center'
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
    color: '#495057',
    minWidth: 100,
  },
  countInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
    flex: 1,
    minHeight: 44,
  },
  countInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
    minWidth: 120,
  },
  countInput: {
    flex: 1,
    padding: 10,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    minHeight: 40,
  },
  countSuffix: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '600',
    marginLeft: 6,
    minWidth: 30,
  },
  countButton: {
    padding: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    margin: 4,
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countButtonText: {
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
    backgroundColor: '#8B4513',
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
