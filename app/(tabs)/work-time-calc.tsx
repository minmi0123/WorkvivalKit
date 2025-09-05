import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


export default function WorkTimeCalcScreen() {
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [currentTime, setCurrentTime] = useState('');
  const [result, setResult] = useState('');
  const [progress, setProgress] = useState(0);

  // 현재 시간 자동 업데이트
  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date();
      const timeString = now.toTimeString().slice(0, 5);
      setCurrentTime(timeString);
    };

    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const calculateWorkTime = () => {
    if (!startTime || !endTime || !currentTime) {
      Alert.alert('오류', '모든 시간을 입력해주세요!');
      return;
    }

    try {
      // 시간을 분으로 변환하는 함수
      const timeToMinutes = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
      };

      const startMinutes = timeToMinutes(startTime);
      const endMinutes = timeToMinutes(endTime);
      const currentMinutes = timeToMinutes(currentTime);

      // 총 근무 시간
      const totalWorkMinutes = endMinutes - startMinutes;
      
      // 현재까지 일한 시간
      const workedMinutes = currentMinutes - startMinutes;
      
      // 남은 시간
      const remainingMinutes = endMinutes - currentMinutes;

      // 진행률 계산
      const progressPercent = Math.max(0, Math.min(100, (workedMinutes / totalWorkMinutes) * 100));

      if (workedMinutes < 0) {
        setResult('아직 출근 시간이 안 됐어요! 😴');
        setProgress(0);
      } else if (remainingMinutes <= 0) {
        setResult('퇴근 시간이 지났어요! 🎉\n오늘도 수고하셨어요!');
        setProgress(100);
      } else {
        const hours = Math.floor(remainingMinutes / 60);
        const minutes = remainingMinutes % 60;
        
        let message = `퇴근까지 ${hours}시간 ${minutes}분 남았습니다! ⏰`;
        
        if (progressPercent < 25) {
          message += '\n\n아직 하루가 시작이에요! 💪';
        } else if (progressPercent < 50) {
          message += '\n\n점심 시간! 🍽️';
        } else if (progressPercent < 75) {
          message += '\n\n오후도 화이팅! 🔥';
        } else {
          message += '\n\n거의 다 왔어요! 🏃‍♂️';
        }

        setResult(message);
        setProgress(progressPercent);
      }
    } catch (error) {
      Alert.alert('오류', '시간 형식이 올바르지 않습니다. (HH:MM 형식으로 입력해주세요)');
    }
  };

  const resetAll = () => {
    setStartTime('09:00');
    setEndTime('18:00');
    setResult('');
    setProgress(0);
  };

  // 시간 조절 함수들
  const adjustTime = (timeStr: string, minutes: number, setter: (time: string) => void) => {
    try {
      const [hours, mins] = timeStr.split(':').map(Number);
      let totalMinutes = hours * 60 + mins + minutes;
      
      // 24시간 넘어가면 0으로, 음수면 23:30으로
      if (totalMinutes >= 24 * 60) {
        totalMinutes = 0;
      } else if (totalMinutes < 0) {
        totalMinutes = 23 * 60 + 30;
      }
      
      const newHours = Math.floor(totalMinutes / 60);
      const newMins = totalMinutes % 60;
      const newTime = `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
      setter(newTime);
    } catch (error) {
      // 에러 발생시 기본값으로 설정
      setter('09:00');
    }
  };

  const TimeInputWithControls = ({ 
    value, 
    onChangeText, 
    placeholder 
  }: { 
    value: string; 
    onChangeText: (text: string) => void; 
    placeholder: string; 
  }) => (
    <View style={styles.timeInputContainer}>
      <TouchableOpacity 
        style={styles.timeButton} 
        onPress={() => adjustTime(value, 30, onChangeText)}
      >
        <Text style={styles.timeButtonText}>▲</Text>
      </TouchableOpacity>
      
      <TextInput
        style={styles.timeInput}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
      />
      
      <TouchableOpacity 
        style={styles.timeButton} 
        onPress={() => adjustTime(value, -30, onChangeText)}
      >
        <Text style={styles.timeButtonText}>▼</Text>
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
        <Text style={[styles.title, isSmallScreen && styles.titleSmall]}>🕒 퇴근 시간 계산기 🕒</Text>
      
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>출근 시간:</Text>
          <TimeInputWithControls
            value={startTime}
            onChangeText={setStartTime}
            placeholder="09:00"
          />
        </View>

        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>퇴근 시간:</Text>
          <TimeInputWithControls
            value={endTime}
            onChangeText={setEndTime}
            placeholder="18:00"
          />
        </View>

        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>현재 시간:</Text>
          <Text style={styles.currentTime}>{currentTime}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.calculateButton} onPress={calculateWorkTime}>
        <Text style={styles.calculateButtonText}>⏰ 계산하기</Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>📊 오늘의 근무 현황</Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${progress}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              지금까지 일한 시간: {progress.toFixed(1)}%
            </Text>
          </View>

          <Text style={styles.result}>{result}</Text>

          <TouchableOpacity style={styles.resetButton} onPress={resetAll}>
            <Text style={styles.resetButtonText}>🔄 초기화</Text>
          </TouchableOpacity>
        </View>
      )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    minHeight: Dimensions.get('window').height - 100,
    maxWidth: 400,
    alignSelf: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    color: '#495057',
  },
  titleSmall: {
    fontSize: 24,
    marginBottom: 24,
  },
  inputContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
    minWidth: 70,
    flex: 1,
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
    minHeight: 44,
    flex: 2,
    maxWidth: 200,
  },
  timeInput: {
    padding: 10,
    fontSize: 16,
    textAlign: 'center',
    minWidth: 80,
    backgroundColor: 'transparent',
    borderWidth: 0,
    minHeight: 40,
  },
  timeButton: {
    padding: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    margin: 4,
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#495057',
  },
  currentTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
    minWidth: 80,
    textAlign: 'center',
    padding: 10,
    flex: 2,
    maxWidth: 200,
  },
  calculateButton: {
    backgroundColor: '#495057',
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: '100%',
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
    color: '#495057',
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressBar: {
    height: 24,
    backgroundColor: '#e9ecef',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
    borderRadius: 12,
  },
  progressText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#6c757d',
    fontWeight: '600',
  },
  result: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    color: '#212529',
    marginBottom: 24,
  },
  resetButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 16,
    borderRadius: 12,
    alignSelf: 'center',
    paddingHorizontal: 24,
    minWidth: 120,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
