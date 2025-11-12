import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Modal, Dimensions, TextInput } from "react-native";
import CircularProgress from 'react-native-circular-progress-indicator';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AddBillModal from "./AddBillModal";
import LogExpenseModal from "./LogExpenseModal";
import SetGoalModal, { GoalProgressPreview } from "./SetGoalModal";
// NEW: Import PieChart from react-native-chart-kit
import { PieChart } from 'react-native-chart-kit';
import { BlurView } from '@react-native-community/blur';
import DateTimePicker from '@react-native-community/datetimepicker';

// Define categories (now including a darker color for the chart label text)
const ALL_CATEGORIES = [
  { key: "Entertainment", label: "Entertainment", color: "#5c6bc0", legendFontColor: "#5c6bc0" },
  { key: "Utilities", label: "Utilities", color: "#fbc02d", legendFontColor: "#fbc02d" },
  { key: "Health", label: "Health", color: "#e53935", legendFontColor: "#e53935" },
  { key: "Education", label: "Education", color: "#1e88e5", legendFontColor: "#1e88e5" },
  { key: "Food", label: "Food", color: "#43a047", legendFontColor: "#43a047" },
  { key: "Transport", label: "Transport", color: "#ffb300", legendFontColor: "#ffb300" },
  { key: "Other", label: "Other", color: "#757575", legendFontColor: "#757575" },
];

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({
    name: "",
    currency: "CAD",
    selectedFeatures: [],
    bankLinked: false,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [activeWidget, setActiveWidget] = useState(null);
  const [addBillModalVisible, setAddBillModalVisible] = useState(false);
  const [bills, setBills] = useState([]);
  const [logExpenseModalVisible, setLogExpenseModalVisible] = useState(false);
  const [setGoalModalVisible, setSetGoalModalVisible] = useState(false);
  const [savingsGoal, setSavingsGoal] = useState(null);
  const [addSavingsModalVisible, setAddSavingsModalVisible] = useState(false);
  const [addSavingsAmount, setAddSavingsAmount] = useState('');
  // Renamed state to better reflect the new structure
  const [chartData, setChartData] = useState([]);
  const [totalSpent, setTotalSpent] = useState(0);

  const calculateSpendingData = useCallback(async () => {
    try {
      const expensesStr = await AsyncStorage.getItem("userExpenses");
      const expenses = expensesStr ? JSON.parse(expensesStr) : [];

      if (expenses.length === 0) {
        setChartData([]);
        setTotalSpent(0);
        return;
      }

      const spendingByCategory = expenses.reduce((acc, expense) => {
        const category = expense.category;
        const amount = parseFloat(expense.amount);

        // Find the matching base category or default to 'Other' for color/label info
        const categoryInfo = ALL_CATEGORIES.find(c => c.label === category || c.key === category)
          || ALL_CATEGORIES.find(c => c.key === 'Other');

        // Use category as the key (either the predefined label or the custom name saved)
        if (!acc[category]) {
          acc[category] = {
            name: category,
            amount: 0,
            color: categoryInfo.color,
            legendFontColor: categoryInfo.legendFontColor
          };
        }
        acc[category].amount += amount;
        return acc;
      }, {});

      // Convert object values to an array for PieChart and ensure amount is a number
      const newChartData = Object.values(spendingByCategory)
        .filter(data => data.amount > 0);

      const total = newChartData.reduce((sum, item) => sum + item.amount, 0);

      setChartData(newChartData);
      setTotalSpent(total);
    } catch (err) {
      console.log('Error calculating spending data', err);
      setChartData([]);
      setTotalSpent(0);
    }
  }, []);

  useEffect(() => {
    const loadUserData = async () => {
      const userDataStr = await AsyncStorage.getItem("billBudUser");
      if (userDataStr) {
        setUserData(JSON.parse(userDataStr));
      }
      try {
        const sg = await AsyncStorage.getItem("savingsGoal");
        if (sg) setSavingsGoal(JSON.parse(sg));
      } catch (err) {
        console.log('Error loading savingsGoal', err);
      }

      await calculateSpendingData();

      setLoading(false);
    };
    loadUserData();
  }, [calculateSpendingData]);

  const handleLogExpenseSave = async () => {
    await calculateSpendingData();
    setLogExpenseModalVisible(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#72C87D" />
      </View>
    );
  }

  const widgetsToShow =
    userData.selectedFeatures.length > 0
      ? userData.selectedFeatures
      : ["Bills", "Savings", "Spending"];

  const handleWidgetPress = (key) => {
    if (key === "Bills") {
      setAddBillModalVisible(true);
    } else if (key === "Spending") {
      setLogExpenseModalVisible(true);
    } else {
      if (key === "Savings") {
        setSetGoalModalVisible(true);
        return;
      }
      setActiveWidget(key);
      setModalVisible(true);
    }
  };

  const handleAddBillSave = (billData) => {
    setBills((prev) => [...prev, billData]);
    setAddBillModalVisible(false);
  };

  // Configuration object required by react-native-chart-kit
  const chartConfig = {
    backgroundColor: "#f8f4ef",
    backgroundGradientFrom: "#f8f4ef",
    backgroundGradientTo: "#f8f4ef",
    color: (opacity = 1) => `rgba(122, 85, 71, ${opacity})`, // Text/label color (7A5547)
    labelColor: (opacity = 1) => `rgba(122, 85, 71, ${opacity})`,
  };

  const widgetConfig = {
    Bills: {
      title: "Bills Overview",
      icon: <MaterialCommunityIcons name="receipt" size={32} color="#FFB300" />,
      details: "Here you can manage and view all your bills.",
      render: () => (
        <View style={styles.widgetContent}>
          {bills.length === 0 ? (
            <Text style={styles.widgetDesc}>No bills yet! Tap here to add your first.</Text>
          ) : (
            bills.map((bill, idx) => (
              <View key={idx} style={styles.billRow}>
                <Text style={{ fontWeight: "bold", color: "#7A5547" }}>{bill.billName}</Text>
                <Text style={{ color: "#bba08e" }}>
                  ${bill.amount} • {bill.dueDate}
                </Text>
                <Text style={{ color: "#72C87D", fontSize: 12 }}>{bill.category}</Text>
              </View>
            ))
          )}
        </View>
      ),
    },
    Savings: {
      title: "Savings Growth Tracker",
      icon: <MaterialCommunityIcons name="piggy-bank" size={32} color="#72C87D" />,
      details: "Track your savings goals and progress here.",
      render: () => (
        <View style={styles.widgetContent}>
          {savingsGoal ? (
            <View style={styles.savingsRow}>
              <View style={styles.savingsLeft}>
                <CircularProgress
                  value={Math.round((Number(savingsGoal.currentSavings || 0) / Number(savingsGoal.goalAmount || 1)) * 100)}
                  radius={44}
                  duration={700}
                  activeStrokeColor="#72C87D"
                  inActiveStrokeColor="#e6f9ed"
                  inActiveStrokeOpacity={0.6}
                  progressValueStyle={{ fontSize: 16, color: '#2e7d32', fontWeight: '700' }}
                />
              </View>
              <View style={styles.savingsRight}>
                <Text style={styles.goalAmountText}>${Number(savingsGoal.currentSavings || 0).toFixed(0)}</Text>
                <Text style={styles.goalLabel}>saved out of ${Number(savingsGoal.goalAmount || 0).toFixed(0)}</Text>
                <Text style={{ color: '#7A5547', marginTop: 8 }}>Goal: {savingsGoal.goalName || 'Unnamed Goal'}</Text>

                <View style={styles.savingsButtonsRow}>
                  <TouchableOpacity style={[styles.smallButton, styles.secondaryButton]} onPress={() => setSetGoalModalVisible(true)}>
                    <Text style={{ color: '#7A5547', fontWeight: '600' }}>Edit Goal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.smallButton, styles.primaryButton]} onPress={() => setAddSavingsModalVisible(true)}>
                    <Text style={{ color: '#fff', fontWeight: '600' }}>Add to Savings</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.widgetDesc}>Your plant is waiting to grow — set your savings goal!</Text>
          )}
        </View>
      ),
    },
    Spending: {
      title: "Spending Breakdown",
      icon: <MaterialCommunityIcons name="chart-bar" size={32} color="#7A5547" />,
      details: "See where your money goes each month.",
      render: () => (
        <View style={[styles.widgetContent, { alignItems: 'center' }]}>
          <Text style={styles.widgetTitle}>Monthly Spending: ${totalSpent.toFixed(2)}</Text>
          {chartData.length > 0 ? (
            <PieChart
              data={chartData} // Uses the array of objects directly
              width={screenWidth - 64} // Set width based on screen size minus padding
              height={200}
              chartConfig={chartConfig}
              accessor="amount" // Key in the data object to use for slice size
              backgroundColor="transparent"
              paddingLeft="15"
              center={[2, 2]}
              absolute
            />
          ) : (
            <Text style={styles.widgetDesc}>No transactions yet. Tap to log your first expense!</Text>
          )}
        </View>
      ),
    },
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.name}>
          Hello, {userData.name || "User"} 👋
        </Text>
        <Text style={styles.currency}>
          Here’s a quick look at your finances today ({userData.currency}).
        </Text>
      </View>

      {widgetsToShow.map((key) => (
        <TouchableOpacity
          key={key}
          style={styles.widgetBox}
          activeOpacity={0.8}
          onPress={() => handleWidgetPress(key)}
        >
          <View style={styles.widgetHeader}>
            {widgetConfig[key].icon}
            <Text style={styles.widgetHeaderText}>{widgetConfig[key].title}</Text>
          </View>
          {widgetConfig[key].render()}
        </TouchableOpacity>
      ))}
      <Text style={styles.footer}>
        You can always update your preferences in Settings. Bank Status:{" "}
        {userData.bankLinked ? "Linked ✅" : "Manual ✋"}.
      </Text>
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            {activeWidget && (
              <>
                <View style={{ alignItems: "center", marginBottom: 12 }}>
                  {widgetConfig[activeWidget].icon}
                  <Text style={styles.modalTitle}>{widgetConfig[activeWidget].title}</Text>
                </View>
                <Text style={styles.modalDetails}>{widgetConfig[activeWidget].details}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
      <AddBillModal
        visible={addBillModalVisible}
        onClose={() => setAddBillModalVisible(false)}
        onSave={handleAddBillSave}
      />
      <LogExpenseModal
        visible={logExpenseModalVisible}
        onClose={() => setLogExpenseModalVisible(false)}
        onSave={handleLogExpenseSave}
      />
      <SetGoalModal
        visible={setGoalModalVisible}
        onClose={() => setSetGoalModalVisible(false)}
        onSave={async (goalData) => {
          try {
            await AsyncStorage.setItem('savingsGoal', JSON.stringify(goalData));
            setSavingsGoal(goalData);
          } catch (err) {
            console.log('Error saving savingsGoal', err);
          }
          setSetGoalModalVisible(false);
        }}
      />
      {/* Add-to-Savings Modal */}
      <Modal
        visible={addSavingsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddSavingsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.modalTitle}>Add to Savings</Text>
              <TouchableOpacity onPress={() => setAddSavingsModalVisible(false)} style={{ padding: 6 }}>
                <Text style={{ fontSize: 20, color: '#7A5547' }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ color: '#7A5547', marginVertical: 8 }}>Enter amount to add</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
              <Text style={{ fontSize: 18, marginRight: 8 }}>$</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={addSavingsAmount}
                onChangeText={(v) => { if (/^\d*\.?\d*$/.test(v)) setAddSavingsAmount(v); }}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>
            <TouchableOpacity
              style={[styles.saveBtn, { marginTop: 12 }]}
              onPress={async () => {
                const amt = parseFloat(addSavingsAmount);
                if (isNaN(amt) || amt <= 0) return;
                const current = Number(savingsGoal?.currentSavings || 0);
                const newCurrent = Number((current + amt).toFixed(2));
                const updated = { ...(savingsGoal || {}), currentSavings: newCurrent };
                try {
                  await AsyncStorage.setItem('savingsGoal', JSON.stringify(updated));
                  setSavingsGoal(updated);
                  setAddSavingsAmount('');
                  setAddSavingsModalVisible(false);
                } catch (err) {
                  console.log('Error updating savings', err);
                }
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF9F5",
    paddingHorizontal: 16,
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    paddingTop: 32,
    paddingBottom: 16,
    alignItems: 'center',
    marginTop: 30,
  },
  greeting: {
    fontSize: 18,
    color: "#bba08e",
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#7A5547",
    marginBottom: 8,
  },
  currency: {
    color: "#7A5547",
    marginBottom: 16,
  },
  widgetBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    shadowColor: "#000000ff",
    shadowOpacity: 0.2,
    shadowOffset: {
      width: 1,
      height: 3,

    },
    elevation: 1,
  },
  widgetHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  widgetHeaderText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#7A5547",
    marginLeft: 8,
  },
  widgetContent: {
    backgroundColor: "#f8f4ef",
    padding: 16,
    borderRadius: 12,
    borderWidth: 3,
    borderStyle: "dotted",
    borderColor: "rgba(122, 85, 71, .3)"
  },
  widgetTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#7A5547",
    marginBottom: 12,
  },
  widgetDesc: {
    color: "#bba08e",
    textAlign: "center",
    marginTop: 1,
    fontSize: 15,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  savingsLeft: {
    width: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  savingsRight: {
    flex: 1,
    justifyContent: 'center',
  },
  goalAmountText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6B4F1D',
  },
  goalLabel: {
    color: '#7A5547',
    marginTop: 4,
    fontWeight: '600',
  },
  savingsButtonsRow: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'space-between',
  },
  smallButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  primaryButton: {
    backgroundColor: '#72C87D',
    marginRight: 0,
    paddingHorizontal: 12,
    alignItems: 'center',


  },
  secondaryButton: {
    backgroundColor: '#FCF2E1',
    borderWidth: 1,
    borderColor: '#FFECB3',
  },
  billRow: {
    backgroundColor: "#FCF2E1",
    borderRadius: 8,
    padding: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: "#FFECB3",
  },
  footer: {
    textAlign: "center",
    color: "#bba08e",
    marginTop: 24,
    marginBottom: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(60,40,20,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    width: 320,
    elevation: 4,
  },
  saveBtn: {
    backgroundColor: '#72C87D',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 22,
    color: "#72C87D",
    marginTop: 8,
    marginBottom: 12,
    textAlign: "center",
  },
  modalDetails: {
    color: "#7A5547",
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
  },
  closeButton: {
    backgroundColor: "#72C87D",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    alignItems: "center",
  },
});