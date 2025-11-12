import React, { useState, useEffect } from "react";
import { View, Text, Modal, TouchableOpacity, TextInput, ScrollView, StyleSheet, Alert, Platform } from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Updated categories with legendFontColor for consistency
const categories = [
  { key: "Entertainment", label: "Entertainment", icon: "movie-open", color: "#5c6bc0", legendFontColor: "#5c6bc0" },
  { key: "Utilities", label: "Utilities", icon: "lightbulb-on", color: "#fbc02d", legendFontColor: "#fbc02d" },
  { key: "Health", label: "Health", icon: "heart-pulse", color: "#e53935", legendFontColor: "#e53935" },
  { key: "Education", label: "Education", icon: "book-open-variant", color: "#1e88e5", legendFontColor: "#1e88e5" },
  { key: "Food", label: "Food", icon: "silverware-fork-knife", color: "#43a047", legendFontColor: "#43a047" },
  { key: "Transport", label: "Transport", icon: "car", color: "#ffb300", legendFontColor: "#ffb300" },
  { key: "Other", label: "Other", icon: "dots-horizontal", color: "#757575", legendFontColor: "#757575" },
];

const paymentMethods = ["Cash", "Debit", "Credit", "E-transfer", "Other"];
const recurringFrequencies = ["Weekly", "Monthly", "Quarterly", "Yearly", "Custom"];

function SettingToggle({ label, isEnabled, onToggle }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <MaterialCommunityIcons name="repeat" size={20} color="#72C87D" style={{ marginRight: 8 }} />
        <Text style={{ fontWeight: "bold", color: "#7A5547" }}>{label}</Text>
      </View>
      <TouchableOpacity
        onPress={onToggle}
        style={{
          width: 44,
          height: 24,
          borderRadius: 12,
          backgroundColor: isEnabled ? "#72C87D" : "#ccc",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: "#fff",
            marginLeft: isEnabled ? 22 : 4,
            elevation: 2,
          }}
        />
      </TouchableOpacity>
    </View>
  );
}

function SuccessToast({ message, isVisible }) {
  if (!isVisible) return null;
  return (
    <View style={styles.toast}>
      <Feather name="check" size={20} color="#fff" style={{ marginRight: 8 }} />
      <Text style={{ color: "#fff", fontWeight: "bold" }}>{message} 🎉</Text>
    </View>
  );
}

export default function LogExpenseModal({ visible, onClose, onSave }) {
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    amount: "",
    category: "Food",
    customCategoryName: "",
    description: "",
    date: today,
    paymentMethod: "Credit",
    frequency: "Monthly",
    endDate: "",
  });
  const [isRecurring, setIsRecurring] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());
  const [showToast, setShowToast] = useState(false);
  const [mockSpent, setMockSpent] = useState(162.0);

  useEffect(() => {
    if (!visible) {
      setFormData({
        amount: "",
        category: "Food",
        customCategoryName: "",
        description: "",
        date: today,
        paymentMethod: "Credit",
        frequency: "Monthly",
        endDate: "",
      });
      setIsRecurring(false);
      setDateObj(new Date());
    }
  }, [visible, today]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (key) => {
    setFormData((prev) => ({
      ...prev,
      category: key,
      customCategoryName: key !== "Other" ? "" : prev.customCategoryName,
    }));
  };

  const handleSave = async () => {
    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid expense amount.");
      return;
    }

    const selectedCategory = categories.find(c => c.key === formData.category);
    const categoryName = formData.category === "Other" 
                         ? (formData.customCategoryName || "Other") 
                         : selectedCategory.label;

    const expense = {
        id: Date.now(), 
        amount: amount,
        category: categoryName, 
        color: selectedCategory.color, 
        legendFontColor: selectedCategory.legendFontColor,
        description: formData.description,
        date: formData.date,
        paymentMethod: formData.paymentMethod,
        isRecurring: isRecurring,
        frequency: isRecurring ? formData.frequency : null,
        endDate: isRecurring ? formData.endDate : null,
    };

    try {
        const currentExpensesStr = await AsyncStorage.getItem("userExpenses");
        const currentExpenses = currentExpensesStr ? JSON.parse(currentExpensesStr) : [];
        const newExpenses = [...currentExpenses, expense];
        await AsyncStorage.setItem("userExpenses", JSON.stringify(newExpenses));

        if(onSave) onSave(expense);

        setMockSpent((prev) => prev + amount); 
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        onClose();
    } catch (error) {
        console.error("Error saving expense:", error);
        Alert.alert("Error", "Could not save expense. Please try again.");
    }
  };

  const expenseAmount = parseFloat(formData.amount) || 0;
  const currentSpent = mockSpent;
  const totalSpentPreview = (currentSpent + expenseAmount).toFixed(2);
  const budgetPercentage = Math.min(100, (totalSpentPreview / 220) * 100).toFixed(0);

  const selectedCategory = categories.find((c) => c.key === formData.category);

  return (
    <>
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Log a New Expense 💸</Text>
                <Text style={{ color: "#bba08e", fontSize: 13 }}>
                  Track where your money goes, one bud at a time.
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Feather name="x" size={24} color="#7A5547" />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {/* Amount */}
              <Text style={styles.inputLabel}>Amount Spent</Text>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                <Feather name="dollar-sign" size={20} color="#72C87D" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.amountInput}
                  value={formData.amount}
                  onChangeText={(v) => handleChange("amount", v)}
                  placeholder="0.00"
                  keyboardType="numeric"
                />
              </View>
              {/* Category Selector */}
              <Text style={styles.inputLabel}>Category Selector</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 8 }}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.key}
                    onPress={() => handleCategoryChange(cat.key)}
                    style={[
                      styles.catBtn,
                      formData.category === cat.key && styles.catBtnActive,
                    ]}
                  >
                    <MaterialCommunityIcons name={cat.icon} size={24} color={cat.color} />
                    <Text style={{ fontSize: 12, color: "#7A5547" }}>{cat.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {formData.category === "Other" && (
                <TextInput
                  style={styles.input}
                  value={formData.customCategoryName}
                  onChangeText={(v) => handleChange("customCategoryName", v)}
                  placeholder="Name your custom category (e.g., Gifts)"
                />
              )}
              {/* Date and Payment Method */}
              <View style={{ flexDirection: "row", marginBottom: 8 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Date</Text>
                    <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)}>
                      <Text style={{ color: '#7A5547' }}>{formData.date || 'Select date'}</Text>
                    </TouchableOpacity>
                    {showDatePicker && Platform.OS !== 'web' && (
                      <DateTimePicker
                        value={dateObj}
                        mode="date"
                        display="default"
                        onChange={(e, selected) => {
                          setShowDatePicker(Platform.OS === 'ios');
                          if (selected) {
                            setDateObj(selected);
                            handleChange('date', selected.toISOString().split('T')[0]);
                          }
                        }}
                      />
                    )}
                    {showDatePicker && Platform.OS === 'web' && (
                      <TextInput
                        style={styles.input}
                        value={formData.date}
                        onChangeText={(v) => handleChange('date', v)}
                        placeholder="YYYY-MM-DD"
                      />
                    )}
                  </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Paid By</Text>
                  <View style={styles.pickerRow}>
                    {paymentMethods.map((method) => (
                      <TouchableOpacity
                        key={method}
                        style={[
                          styles.pickerBtn,
                          formData.paymentMethod === method && styles.pickerBtnActive,
                        ]}
                        onPress={() => handleChange("paymentMethod", method)}
                      >
                        <Text style={{ color: formData.paymentMethod === method ? "#72C87D" : "#7A5547" }}>{method}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
              {/* Description */}
              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={styles.input}
                value={formData.description}
                onChangeText={(v) => handleChange("description", v)}
                placeholder="Add a note (e.g., Netflix subscription, Uber ride, etc.)"
              />
              {/* Recurring Toggle */}
              <SettingToggle
                label="Add to recurring expenses?"
                isEnabled={isRecurring}
                onToggle={() => setIsRecurring((prev) => !prev)}
              />
              {isRecurring && (
                <View style={styles.recurringBox}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Frequency</Text>
                    <View style={styles.pickerRow}>
                      {recurringFrequencies.map((f) => (
                        <TouchableOpacity
                          key={f}
                          style={[
                            styles.pickerBtn,
                            formData.frequency === f && styles.pickerBtnActive,
                          ]}
                          onPress={() => handleChange("frequency", f)}
                        >
                          <Text style={{ color: formData.frequency === f ? "#72C87D" : "#7A5547" }}>{f}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>End Date (Optional)</Text>
                    <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)}>
                      <Text style={{ color: '#7A5547' }}>{formData.endDate || 'Select end date'}</Text>
                    </TouchableOpacity>
                    {showDatePicker && Platform.OS !== 'web' && (
                      <DateTimePicker
                        value={dateObj}
                        mode="date"
                        display="default"
                        onChange={(e, selected) => {
                          setShowDatePicker(Platform.OS === 'ios');
                          if (selected) {
                            setDateObj(selected);
                            handleChange('endDate', selected.toISOString().split('T')[0]);
                          }
                        }}
                      />
                    )}
                    {showDatePicker && Platform.OS === 'web' && (
                      <TextInput
                        style={styles.input}
                        value={formData.endDate}
                        onChangeText={(v) => handleChange('endDate', v)}
                        placeholder="YYYY-MM-DD"
                      />
                    )}
                  </View>
                </View>
              )}
              {/* Budget Impact Preview */}
              <View style={styles.budgetPreview}>
                <MaterialCommunityIcons name="piggy-bank" size={20} color="#72C87D" style={{ marginRight: 8 }} />
                <Text style={{ color: "#72C87D", fontWeight: "bold" }}>Budget Impact Preview</Text>
                <Text style={{ color: "#7A5547", marginTop: 4 }}>
                  You've now spent <Text style={{ fontWeight: "bold", color: "#72C87D" }}>${totalSpentPreview}</Text> on
                  <Text style={{ fontWeight: "bold", color: "#72C87D" }}> {selectedCategory.label} </Text>
                  this month — that’s <Text style={{ fontWeight: "bold" }}>{budgetPercentage}%</Text> of your budget.
                </Text>
              </View>
              {/* Buttons */}
              <View style={{ flexDirection: "row", marginTop: 16 }}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={onClose}
                >
                  <Text style={{ color: "#7A5547", fontWeight: "bold" }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleSave}
                >
                  <MaterialCommunityIcons name="receipt" size={20} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Save Expense</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <SuccessToast message="Expense added successfully" isVisible={showToast} />
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(60,40,20,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    width: 340,
    elevation: 4,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    justifyContent: "space-between",
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 22,
    color: "#72C87D",
    flex: 1,
    marginLeft: 8,
  },
  closeBtn: {
    padding: 4,
  },
  inputLabel: {
    fontWeight: "bold",
    color: "#7A5547",
    marginTop: 10,
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: "#FFECB3",
    borderRadius: 12,
    padding: 10,
    fontSize: 16,
    color: "#7A5547",
    backgroundColor: "#f8f4ef",
    marginBottom: 4,
    width: "100%",
  },
  amountInput: {
    borderBottomWidth: 2,
    borderColor: "#FFECB3",
    fontSize: 28,
    fontWeight: "bold",
    color: "#72C87D",
    backgroundColor: "#f8f4ef",
    flex: 1,
    padding: 8,
    borderRadius: 8,
  },
  catBtn: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f4ef",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFECB3",
    padding: 8,
    margin: 4,
    width: 70,
  },
  catBtnActive: {
    borderColor: "#72C87D",
    backgroundColor: "#e6f9ed",
  },
  pickerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 4,
  },
  pickerBtn: {
    backgroundColor: "#f8f4ef",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFECB3",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 4,
  },
  pickerBtnActive: {
    borderColor: "#72C87D",
    backgroundColor: "#e6f9ed",
  },
  recurringBox: {
    flexDirection: "row",
    marginTop: 8,
    backgroundColor: "#FCF2E1",
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: "#FFECB3",
  },
  budgetPreview: {
    backgroundColor: "#e6f9ed",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: "flex-start",
  },
  cancelBtn: {
    backgroundColor: "#f8f4ef",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    marginRight: 8,
    flex: 1,
  },
  saveBtn: {
    backgroundColor: "#72C87D",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
  },
  toast: {
    position: "absolute",
    bottom: 40,
    left: "10%",
    right: "10%",
    backgroundColor: "#72C87D",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 6,
    zIndex: 100,
  },
});