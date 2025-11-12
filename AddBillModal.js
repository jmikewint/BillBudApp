import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, ScrollView, Switch, Platform } from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { FontAwesome6, MaterialCommunityIcons, Feather } from "@expo/vector-icons";

const initialFormData = {
  billName: "",
  category: "Entertainment",
  amount: "",
  dueDate: "",
  repeatFrequency: "Monthly",
  paymentMethod: "Credit Card",
  remindMe: true,
  notes: "",
};

const categories = ["Entertainment", "Utilities", "Health", "Education", "Transport", "Other"];
const frequencies = ["Monthly", "Weekly", "Annually", "One-time"];
const payments = ["Credit Card", "Bank Transfer", "Cash", "Other"];

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];
const days = Array.from({ length: 31 }, (_, i) => i + 1);
const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i);

export function BillReceiptPreview({ billName, amount, dueDate, category }) {
  // Format date
  let formattedDate = dueDate
    ? new Date(dueDate).toLocaleDateString()
    : "Date Pending";
  // Icon by category
  const icons = {
    Entertainment: "tv",
    Utilities: "lightbulb",
    Health: "hospital",
    Education: "book",
    Transport: "car",
    Other: "receipt",
  };
  return (
    <View style={styles.receiptPreview}>
      <View style={styles.receiptHeader}>
        <MaterialCommunityIcons name={icons[category] || "receipt"} size={28} color="#72C87D" />
        <Text style={styles.receiptTitle}>Bill Bud Receipt</Text>
      </View>
      <Text style={styles.receiptBillName}>{billName || "New Bill Entry"}</Text>
      <View style={styles.receiptRow}>
        <Text style={styles.receiptLabel}>Due Date:</Text>
        <Text style={styles.receiptValue}>{formattedDate}</Text>
      </View>
      <View style={styles.receiptRow}>
        <Text style={styles.receiptLabel}>Category:</Text>
        <Text style={styles.receiptValue}>{category}</Text>
      </View>
      <View style={styles.receiptTotal}>
        <Text style={styles.receiptLabel}>Total Due:</Text>
        <Text style={[styles.receiptAmount, { color: amount > 0 ? "#d32f2f" : "#bba08e" }]}>
          {amount ? `$${Number(amount).toFixed(2)}` : "$0.00"}
        </Text>
      </View>
    </View>
  );
}

export default function AddBillModal({ visible, onClose, onSave }) {
  const [formData, setFormData] = useState(initialFormData);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState("");
  // Date picker state
  const [dueDateObj, setDueDateObj] = useState(new Date());
  const [showDuePicker, setShowDuePicker] = useState(false);

  useEffect(() => {
    if (visible) {
        setFormData(initialFormData);
        setValidationError("");
        const d = new Date();
        setDueDateObj(d);
        // initialize dueDate string
        setFormData((prev) => ({ ...prev, dueDate: d.toISOString().split('T')[0] }));
    }
  }, [visible]);

    // sync dueDateObj -> formData.dueDate
    useEffect(() => {
      if (dueDateObj) {
        setFormData((prev) => ({ ...prev, dueDate: dueDateObj.toISOString().split('T')[0] }));
      }
    }, [dueDateObj]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError("");
  };

  const handleSave = () => {
    if (!formData.billName || !formData.amount || Number(formData.amount) <= 0 || !formData.dueDate) {
      setValidationError("Please enter a Bill Name, Amount, and Due Date.");
      return;
    }
    setIsSaving(true);
    setTimeout(() => {
      onSave(formData);
      onClose();
      setIsSaving(false);
    }, 800);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <View style={styles.modalHeader}>
            <MaterialCommunityIcons name="receipt" size={28} color="#72C87D" />
            <Text style={styles.modalTitle}>Add New Bill</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={24} color="#7A5547" />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: 400 }}>
            {/* Bill Name */}
            <Text style={styles.inputLabel}>Bill Name</Text>
            <TextInput
              style={styles.input}
              value={formData.billName}
              onChangeText={(v) => handleChange("billName", v)}
              placeholder="Spotify Subscription"
            />
            {/* Amount */}
            <Text style={styles.inputLabel}>Amount ($)</Text>
            <TextInput
              style={styles.input}
              value={formData.amount}
              onChangeText={(v) => {
                if (/^\d*\.?\d*$/.test(v)) handleChange("amount", v);
              }}
              placeholder="12.99"
              keyboardType="numeric"
            />
            {/* Due Date */}
            <Text style={styles.inputLabel}>Due Date</Text>
            <View style={{ marginBottom: 8 }}>
              <TouchableOpacity
                style={[styles.pickerBtn, { alignSelf: 'flex-start' }]}
                onPress={() => setShowDuePicker(true)}
              >
                <Text style={{ color: '#7A5547' }}>{formData.dueDate || 'Select date'}</Text>
              </TouchableOpacity>
              {showDuePicker && Platform.OS !== 'web' && (
                <DateTimePicker
                  value={dueDateObj || new Date()}
                  mode="date"
                  display="default"
                  onChange={(e, selected) => {
                    setShowDuePicker(Platform.OS === 'ios');
                    if (selected) setDueDateObj(selected);
                  }}
                />
              )}
              {showDuePicker && Platform.OS === 'web' && (
                // fallback for web - simple Date input
                <TextInput
                  style={styles.input}
                  value={formData.dueDate}
                  onChangeText={(v) => setFormData((p) => ({ ...p, dueDate: v }))}
                  placeholder="YYYY-MM-DD"
                />
              )}
            </View>
            {/* Category */}
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.pickerRow}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.pickerBtn,
                    formData.category === cat && styles.pickerBtnActive,
                  ]}
                  onPress={() => handleChange("category", cat)}
                >
                  <Text style={{ color: formData.category === cat ? "#72C87D" : "#7A5547" }}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Repeat Frequency */}
            <Text style={styles.inputLabel}>Repeat Frequency</Text>
            <View style={styles.pickerRow}>
              {frequencies.map((freq) => (
                <TouchableOpacity
                  key={freq}
                  style={[
                    styles.pickerBtn,
                    formData.repeatFrequency === freq && styles.pickerBtnActive,
                  ]}
                  onPress={() => handleChange("repeatFrequency", freq)}
                >
                  <Text style={{ color: formData.repeatFrequency === freq ? "#72C87D" : "#7A5547" }}>{freq}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Payment Method */}
            <Text style={styles.inputLabel}>Payment Method</Text>
            <View style={styles.pickerRow}>
              {payments.map((pay) => (
                <TouchableOpacity
                  key={pay}
                  style={[
                    styles.pickerBtn,
                    formData.paymentMethod === pay && styles.pickerBtnActive,
                  ]}
                  onPress={() => handleChange("paymentMethod", pay)}
                >
                  <Text style={{ color: formData.paymentMethod === pay ? "#72C87D" : "#7A5547" }}>{pay}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Remind Me Toggle */}
            <View style={styles.switchRow}>
              <Text style={styles.inputLabel}>Remind Me</Text>
              <Switch
                value={formData.remindMe}
                onValueChange={(v) => handleChange("remindMe", v)}
                thumbColor={formData.remindMe ? "#72C87D" : "#ccc"}
              />
            </View>
            {/* Notes */}
            <Text style={styles.inputLabel}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, { height: 60 }]}
              value={formData.notes}
              onChangeText={(v) => handleChange("notes", v)}
              placeholder="Comes out automatically on the 25th."
              multiline
            />
            {/* Receipt Preview */}
            <BillReceiptPreview
              billName={formData.billName}
              amount={formData.amount}
              dueDate={formData.dueDate}
              category={formData.category}
            />
          </ScrollView>
          {/* Validation and Buttons */}
          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}
          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn} disabled={isSaving}>
              <Text style={{ color: "#7A5547", fontWeight: "bold" }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, isSaving && { backgroundColor: "#bba08e" }]}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <MaterialCommunityIcons name="leaf" size={20} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Saving...</Text>
                </>
              ) : (
                <>
                  <Feather name="check-circle" size={20} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Save Bill</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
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
    maxHeight: Platform.OS === "web" ? 600 : "80%",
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  cancelBtn: {
    backgroundColor: "#f8f4ef",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
  },
  saveBtn: {
    backgroundColor: "#72C87D",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: "center",
    flexDirection: "row",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 13,
    marginTop: 4,
    textAlign: "right",
  },
  receiptPreview: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFECB3",
    padding: 14,
    marginTop: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  receiptHeader: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f8f4ef",
    paddingBottom: 4,
    marginBottom: 4,
  },
  receiptTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#72C87D",
    marginLeft: 8,
  },
  receiptBillName: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#7A5547",
    marginBottom: 4,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  receiptLabel: {
    color: "#bba08e",
    fontSize: 13,
  },
  receiptValue: {
    color: "#7A5547",
    fontWeight: "bold",
    fontSize: 13,
  },
  receiptTotal: {
    borderTopWidth: 1,
    borderTopColor: "#FFECB3",
    marginTop: 8,
    paddingTop: 6,
    alignItems: "flex-end",
  },
  receiptAmount: {
    fontWeight: "bold",
    fontSize: 22,
  },
});