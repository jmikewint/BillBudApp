import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome6, MaterialCommunityIcons, MaterialIcons, Feather, Entypo } from '@expo/vector-icons';

const initialUserData = {
  name: '',
  payCycle: 'Monthly',
  currency: 'CAD',
  selectedFeatures: [],
  bankLinked: false,
};

const payCycleOptions = [
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Biweekly', label: 'Every 2 weeks' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Custom', label: 'Custom' },
];

const currencyOptions = ['CAD', 'USD', 'EUR', 'GBP', 'AUD'];

function PreferenceCard({ icon, title, description, isSelected, onPress }) {
  return (
    <TouchableOpacity
      style={[
        styles.prefCard,
        isSelected ? styles.prefCardSelected : styles.prefCardUnselected,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        {icon}
        <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#3A2C17', marginLeft: 8 }}>{title}</Text>
        {isSelected && <Feather name="check-circle" size={20} color="#72C87D" style={{ marginLeft: 'auto' }} />}
      </View>
      <Text style={{ color: '#7A5547', fontSize: 13 }}>{description}</Text>
    </TouchableOpacity>
  );
}

// --- Stage 1 ---
function Stage1_Personalization({ userData, setUserData, setFlowStep }) {
  const [error, setError] = useState('');
  const handleChange = (name, value) => {
    setUserData(prev => ({ ...prev, [name]: value }));
  };
  const handleContinue = () => {
    if (userData.name.trim()) {
      setFlowStep('stage2');
    } else {
      setError('Please enter your name to continue!');
    }
  };
  return (
    <View style={styles.stageContainer}>
      <Text style={styles.stageTitle}>🎉 Welcome to Bill Bud!</Text>
      <Text style={styles.stageSubtitle}>Let's quickly personalize your dashboard and goals.</Text>
      <View style={styles.inputBox}>
        <Text style={styles.inputLabel}><FontAwesome6 name="user" size={16} color="#72C87D" /> Your First Name</Text>
        <TextInput
          style={styles.input}
          value={userData.name}
          onChangeText={text => handleChange('name', text)}
          placeholder="Enter your first name (e.g., Jayden)"
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
      <View style={styles.inputBox}>
        <Text style={styles.inputLabel}><MaterialCommunityIcons name="calendar" size={16} color="#72C87D" /> Preferred Payday Cycle (Optional)</Text>
        <View style={styles.dropdown}>
          {payCycleOptions.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.dropdownItem,
                userData.payCycle === opt.value && styles.dropdownItemSelected,
              ]}
              onPress={() => handleChange('payCycle', opt.value)}
            >
              <Text style={{ color: userData.payCycle === opt.value ? '#72C87D' : '#7A5547' }}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={styles.inputBox}>
        <Text style={styles.inputLabel}><Feather name="dollar-sign" size={16} color="#72C87D" /> Primary Currency</Text>
        <View style={styles.dropdown}>
          {currencyOptions.map(curr => (
            <TouchableOpacity
              key={curr}
              style={[
                styles.dropdownItem,
                userData.currency === curr && styles.dropdownItemSelected,
              ]}
              onPress={() => handleChange('currency', curr)}
            >
              <Text style={{ color: userData.currency === curr ? '#72C87D' : '#7A5547' }}>{curr}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity style={styles.bigButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue <Feather name="chevron-right" size={18} /></Text>
      </TouchableOpacity>
    </View>
  );
}

// --- Stage 2 ---
function Stage2_Preferences({ userData, setUserData, setFlowStep }) {
  const features = [
    {
      key: 'Bills',
      title: '💰 Track my bills',
      description: 'Keep all my recurring payments in one place.',
      icon: <MaterialCommunityIcons name="receipt" size={22} color="#FFB300" />,
    },
    {
      key: 'Savings',
      title: '🌱 Save money / grow savings',
      description: 'Visualize progress toward my financial goals.',
      icon: <MaterialCommunityIcons name="piggy-bank" size={22} color="#72C87D" />,
    },
    {
      key: 'Spending',
      title: '📊 Understand my spending',
      description: 'See where my money goes each month.',
      icon: <MaterialCommunityIcons name="chart-bar" size={22} color="#7A5547" />,
    },
  ];
  const toggleFeature = key => {
    setUserData(prev => ({
      ...prev,
      selectedFeatures: prev.selectedFeatures.includes(key)
        ? prev.selectedFeatures.filter(f => f !== key)
        : [...prev.selectedFeatures, key],
    }));
  };
  const handleContinue = () => setFlowStep('stage3');
  return (
    <View style={styles.stageContainer}>
      <Text style={styles.stageTitle}>What do you want to focus on first?</Text>
      <Text style={styles.stageSubtitle}>Select the areas you want to see on your dashboard.</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 }}>
        {features.map(feature => (
          <PreferenceCard
            key={feature.key}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            isSelected={userData.selectedFeatures.includes(feature.key)}
            onPress={() => toggleFeature(feature.key)}
          />
        ))}
      </View>
      <TouchableOpacity style={styles.bigButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue <Feather name="chevron-right" size={18} /></Text>
      </TouchableOpacity>
    </View>
  );
}

// --- Stage 3 ---
function Stage3_ConnectionPrompt({ setFlowStep }) {
  return (
    <View style={styles.stageContainer}>
      <Text style={styles.stageTitle}>Do you want Bill Bud to automatically track your finances?</Text>
      <Text style={styles.stageSubtitle}>Linking your bank allows auto-tracking of bills and savings transfers.</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 }}>
        <TouchableOpacity
          style={[styles.connectCard, { borderColor: '#72C87D' }]}
          onPress={() => setFlowStep('stage4_linkBank')}
        >
          <MaterialCommunityIcons name="bank" size={32} color="#72C87D" style={{ marginBottom: 8 }} />
          <Text style={styles.connectTitle}>Yes, connect my bank accounts</Text>
          <Text style={styles.connectDesc}>Securely link to detect bills and automatically update your savings progress.</Text>
          <TouchableOpacity style={styles.connectButton}>
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>Connect Now</Text>
          </TouchableOpacity>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.connectCard, { borderColor: '#FFB300' }]}
          onPress={() => setFlowStep('stage5_complete')}
        >
          <MaterialCommunityIcons name="hand" size={32} color="#FFB300" style={{ marginBottom: 8 }} />
          <Text style={styles.connectTitle}>No thanks, I’ll add things manually</Text>
          <Text style={styles.connectDesc}>Great for privacy or if you just prefer to enter your financial data yourself.</Text>
          <TouchableOpacity style={[styles.connectButton, { backgroundColor: '#FFECB3' }]}>
            <Text style={{ color: '#7A5547', fontWeight: 'bold' }}>Skip for Now</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
      <Text style={{ textAlign: 'center', fontSize: 12, color: '#bba08e', marginTop: 8 }}>
        You can always link accounts later from Settings. Your data is secure and encrypted.
      </Text>
    </View>
  );
}

// --- Stage 4 ---
function Stage4_BankLinking({ setUserData, setFlowStep }) {
  const [isLinking, setIsLinking] = useState(false);
  const handleSimulateLink = () => {
    setIsLinking(true);
    setTimeout(() => {
      setUserData(prev => ({ ...prev, bankLinked: true }));
      setFlowStep('stage5_complete');
      setIsLinking(false);
    }, 2000);
  };
  return (
    <View style={styles.stageContainer}>
      <MaterialCommunityIcons name="shield-check" size={48} color="#FFB300" style={{ alignSelf: 'center', marginBottom: 12 }} />
      <Text style={styles.stageTitle}>Secure Bank Connection</Text>
      {isLinking ? (
        <>
          <ActivityIndicator size="large" color="#72C87D" style={{ marginVertical: 16 }} />
          <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#7A5547', textAlign: 'center' }}>Connecting securely via Plaid...</Text>
          <Text style={{ color: '#bba08e', textAlign: 'center', marginTop: 8 }}>Do not refresh or navigate away.</Text>
        </>
      ) : (
        <>
          <Text style={{ color: '#7A5547', textAlign: 'center', marginBottom: 16 }}>
            In a live application, this step would open a secure banking portal (like Plaid or Flinks) for you to log in and authorize the connection.
          </Text>
          <TouchableOpacity style={styles.bigButton} onPress={handleSimulateLink}>
            <Text style={styles.buttonText}>Simulate Bank Login Success</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

// --- Stage 5 ---
function Stage5_Completion({ userData, onFinish }) {
  const [isModalOpen, setIsModalOpen] = useState(true);

  useMemo(() => {
    AsyncStorage.setItem('billBudUser', JSON.stringify({ ...userData, onboardingComplete: true }));
  }, [userData]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const widgets = useMemo(() => {
    const allWidgets = {
      'Bills': { title: 'Bills Overview', emptyState: 'No bills yet! Tap + to add your first.', icon: <MaterialCommunityIcons name="receipt" size={32} color="#FFB300" /> },
      'Savings': { title: 'Savings Growth Tracker', emptyState: `Your plant is waiting to grow — set your savings goal!`, icon: <MaterialCommunityIcons name="piggy-bank" size={32} color="#72C87D" /> },
      'Spending': { title: 'Spending Breakdown', emptyState: 'No transactions yet. Connect your bank or log spending.', icon: <MaterialCommunityIcons name="chart-bar" size={32} color="#7A5547" /> },
    };
    const keys = userData.selectedFeatures.length > 0 ? userData.selectedFeatures : Object.keys(allWidgets);
    return keys.map(key => allWidgets[key]);
  }, [userData.selectedFeatures]);

  // When user taps "Explore My Dashboard", call onFinish
  return (
    <Modal visible={isModalOpen} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <MaterialCommunityIcons name="leaf" size={48} color="#72C87D" style={{ alignSelf: 'center', marginBottom: 12 }} />
          <Text style={styles.stageTitle}>🎉 Welcome to Bill Bud!</Text>
          <Text style={styles.stageSubtitle}>You’re ready to take control of your finances. Let’s explore your new dashboard!</Text>
          <TouchableOpacity style={styles.bigButton} onPress={onFinish}>
            <Text style={styles.buttonText}>Explore My Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// --- Main Controller ---
export default function OnboardingFlow({ onFinish }) {
  const [flowStep, setFlowStep] = useState('stage1');
  const [userData, setUserData] = useState(initialUserData);

  const renderScreen = useCallback(() => {
    switch (flowStep) {
      case 'stage1':
        return <Stage1_Personalization userData={userData} setUserData={setUserData} setFlowStep={setFlowStep} />;
      case 'stage2':
        return <Stage2_Preferences userData={userData} setUserData={setUserData} setFlowStep={setFlowStep} />;
      case 'stage3':
        return <Stage3_ConnectionPrompt setFlowStep={setFlowStep} />;
      case 'stage4_linkBank':
        return <Stage4_BankLinking setUserData={setUserData} setFlowStep={setFlowStep} />;
      case 'stage5_complete':
        return <Stage5_Completion userData={userData} onFinish={onFinish} />;
      default:
        return <Stage1_Personalization userData={userData} setUserData={setUserData} setFlowStep={setFlowStep} />;
    }
  }, [flowStep, userData]);

  return (
    <View style={styles.flowContainer}>
      <View style={styles.progressRow}>
        <Text style={{ color: '#bba08e', fontWeight: 'bold' }}>Setup Progress:</Text>
        <Text style={{ color: '#72C87D', fontWeight: 'bold' }}>
          {flowStep === 'stage1' ? '1/4' :
            flowStep === 'stage2' ? '2/4' :
              (flowStep === 'stage3' || flowStep === 'stage4_linkBank') ? '3/4' :
                'Complete'}
        </Text>
      </View>
      {renderScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  flowContainer: {
    flex: 1,
    backgroundColor: '#fcefe2ff',
    padding: 16,
    justifyContent: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 16,
  },
  stageContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  stageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#72C87D',
    textAlign: 'center',
    marginBottom: 8,
  },
  stageSubtitle: {
    fontSize: 15,
    color: '#7A5547',
    textAlign: 'center',
    marginBottom: 16,
  },
  inputBox: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    color: '#7A5547',
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    borderWidth: 2,
    borderColor: '#FFECB3',
    borderRadius: 12,
    padding: 10,
    fontSize: 16,
    color: '#7A5547',
    backgroundColor: '#f8f4ef',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 13,
    marginTop: 4,
  },
  dropdown: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  dropdownItem: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFECB3',
    marginRight: 8,
    marginBottom: 4,
    backgroundColor: '#f8f4ef',
  },
  dropdownItemSelected: {
    borderColor: '#72C87D',
    backgroundColor: '#e6f9ed',
  },
  bigButton: {
    backgroundColor: '#72C87D',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  prefCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    minHeight: 110,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  prefCardSelected: {
    borderColor: '#72C87D',
    backgroundColor: '#e6f9ed',
  },
  prefCardUnselected: {
    borderColor: '#FFECB3',
    backgroundColor: '#fff',
  },
  connectCard: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 4,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#7A5547',
    marginBottom: 4,
    textAlign: 'center',
  },
  connectDesc: {
    color: '#bba08e',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 8,
  },
  connectButton: {
    backgroundColor: '#72C87D',
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(60,40,20,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    width: 320,
    elevation: 4,
  },
  widgetBox: {
    marginVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    marginBottom: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 8,
  },
});