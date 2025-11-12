import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, ScrollView, Platform } from "react-native";
import CircularProgress from 'react-native-circular-progress-indicator';
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';

const initialFormData = {
  goalName: "",
  goalAmount: "",
  currentSavings: "",
  deadline: "",
  category: "Personal",
  motivation: "",
};

const categories = ["Education", "Travel", "Emergency", "Personal", "Housing", "Retirement"];

export function GoalProgressPreview({ currentSavings, goalAmount }) {
  const current = Number(currentSavings) || 0;
  const goal = Number(goalAmount) || 1;
  const progressPercent = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;

  return (
    <View style={styles.progressPreview}>
      <Text style={styles.progressTitle}>Goal Progress Preview</Text>
      <CircularProgress
        value={Math.round(progressPercent)}
        radius={40}
        duration={500}
        activeStrokeColor={progressPercent >= 100 ? '#72C87D' : '#72C87D'}
        inActiveStrokeColor={'#e6f9ed'}
        inActiveStrokeOpacity={0.6}
        progressValueStyle={{ fontSize: 18, color: '#2e7d32', fontWeight: '700' }}
        prefix={' '}
      />
      <Text style={styles.progressLabel}>
        {current > 0 ? `$${current.toFixed(0)} saved` : 'Start planting your seed!'}
      </Text>
    </View>
  );
}

export default function SetGoalModal({ visible, onClose, onSave }) {
  const [formData, setFormData] = useState(initialFormData);
  const [deadlineObj, setDeadlineObj] = useState(null);
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (visible) {
      setFormData(initialFormData);
      setValidationError("");
      setDeadlineObj(null);
    }
  }, [visible]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError("");
  };

  const handleSave = () => {
    if (!formData.goalName || !formData.goalAmount || Number(formData.goalAmount) <= 0) {
      setValidationError("Please enter a Goal Name and a valid Goal Amount.");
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
            <Text style={styles.modalTitle}>Set a Savings Goal</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={24} color="#7A5547" />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: 400 }}>
            <Text style={styles.inputLabel}>Goal Name</Text>
            <TextInput
              style={styles.input}
              value={formData.goalName}
              onChangeText={(v) => handleChange("goalName", v)}
              placeholder="e.g., New Laptop"
            />
            <Text style={styles.inputLabel}>Goal Amount ($)</Text>
            <TextInput
              style={styles.input}
              value={formData.goalAmount}
              onChangeText={(v) => {
                if (/^\d*\.?\d*$/.test(v)) handleChange("goalAmount", v);
              }}
              placeholder="600"
              keyboardType="numeric"
            />
            <Text style={styles.inputLabel}>Current Savings ($)</Text>
            <TextInput
              style={styles.input}
              value={formData.currentSavings}
              onChangeText={(v) => {
                if (/^\d*\.?\d*$/.test(v)) handleChange("currentSavings", v);
              }}
              placeholder="100 (Defaults to 0)"
              keyboardType="numeric"
            />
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
            <Text style={styles.inputLabel}>Deadline (optional)</Text>
            <TouchableOpacity style={[styles.pickerBtn, { alignSelf: 'flex-start' }]} onPress={() => setShowDeadlinePicker(true)}>
              <Text style={{ color: '#7A5547' }}>{formData.deadline || 'Select deadline'}</Text>
            </TouchableOpacity>
            {showDeadlinePicker && Platform.OS !== 'web' && (
              <DateTimePicker
                value={deadlineObj || new Date()}
                mode="date"
                display="default"
                onChange={(e, selected) => {
                  setShowDeadlinePicker(Platform.OS === 'ios');
                  if (selected) {
                    setDeadlineObj(selected);
                    handleChange('deadline', selected.toISOString().split('T')[0]);
                  }
                }}
              />
            )}
            {showDeadlinePicker && Platform.OS === 'web' && (
              <TextInput
                style={styles.input}
                value={formData.deadline}
                onChangeText={(v) => handleChange("deadline", v)}
                placeholder="YYYY-MM-DD"
              />
            )}
            <Text style={styles.inputLabel}>Motivation (optional)</Text>
            <TextInput
              style={[styles.input, { height: 60 }]}
              value={formData.motivation}
              onChangeText={(v) => handleChange("motivation", v)}
              placeholder="e.g., So I can upgrade for school!"
              multiline
            />
            <GoalProgressPreview
              currentSavings={formData.currentSavings}
              goalAmount={formData.goalAmount}
            />
          </ScrollView>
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
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Planting...</Text>
                </>
              ) : (
                <>
                  <Feather name="target" size={20} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>Save Goal</Text>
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
  progressPreview: {
    backgroundColor: "#FCF2E1",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: "center",
  },
  progressTitle: {
    fontWeight: "bold",
    color: "#72C87D",
    marginBottom: 6,
  },
  progressRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#e6f9ed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  progressText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -16,
    marginTop: -8,
  },
  progressLabel: {
    color: "#bba08e",
    fontSize: 13,
  },
});