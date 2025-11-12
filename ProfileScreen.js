import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal, Switch, ScrollView, StyleSheet, TextInput, Image } from "react-native";
import { MaterialCommunityIcons, FontAwesome6, Feather, Entypo } from "@expo/vector-icons";



const mockUser = {
  name: "Jayden",
  memberSince: "April 2025",
  currency: "CAD",
};

const mockGoals = [
  { id: 1, name: "Emergency Fund", progress: 0.71, target: 5000 },
  { id: 2, name: "Vacation Savings", progress: 0.35, target: 2000 },
];

const mockAccounts = [
  { id: 101, bank: "North Bank (Savings)", lastSync: "1 hour ago" },
  { id: 102, bank: "Local Credit Union (Chequing)", lastSync: "Yesterday" },
];

const themes = {
  light: { name: "Light", icon: <Feather name="sun" size={20} color="#72C87D" /> },
  dark: { name: "Dark", icon: <Feather name="moon" size={20} color="#7A5547" /> },
  nature: { name: "Nature Mode 🌿", icon: <MaterialCommunityIcons name="leaf" size={20} color="#72C87D" /> },
};

function SectionHeader({ icon, title }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 24, marginBottom: 8 }}>
      {icon}
      <Text style={{ fontWeight: "bold", fontSize: 18, color: "#7A5547", marginLeft: 8 }}>{title}</Text>
    </View>
  );
}

function SettingToggle({ label, description, value, onValueChange }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 8 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "bold", color: "#7A5547" }}>{label}</Text>
        {description ? <Text style={{ color: "#bba08e", fontSize: 12 }}>{description}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} thumbColor={value ? "#72C87D" : "#ccc"} />
    </View>
  );
}

export default function ProfileScreen() {
  const [currentTheme, setCurrentTheme] = useState("nature");
  const [showEditModal, setShowEditModal] = useState(false);
  const [settings, setSettings] = useState({
    trackingMethod: "Automatic",
    widgets: { savings: true, spending: true, bills: true },
    notifications: { reminders: true, milestones: true, summary: false, tips: true },
    appLock: false,
  });

  const trackingDescription =
    settings.trackingMethod === "Automatic"
      ? "Automatically track your finances using linked accounts."
      : "You manually enter all your financial transactions.";

  const toggleSetting = (group, key) => {
    setSettings((prev) => ({
      ...prev,
      [group]:
        key === "trackingMethod"
          ? prev.trackingMethod === "Manual"
            ? "Automatic"
            : "Manual"
          : key === "appLock"
            ? !prev.appLock
            : { ...prev[group], [key]: !prev[group][key] },
    }));
  };

  // Edit Profile Modal
  const EditProfileModal = () => (
    <Modal visible={showEditModal} transparent animationType="fade">
      <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowEditModal(false)}>
        <View style={styles.modalBox}>
          <Text style={{ fontWeight: "bold", fontSize: 22, color: "#72C87D", marginBottom: 12 }}>
            ✏️ Edit Profile
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            defaultValue={mockUser.name}
          />
          <TextInput
            style={styles.input}
            placeholder="Currency"
            defaultValue={mockUser.currency}
          />
          <TextInput
            style={styles.input}
            placeholder="Country / Region"
            defaultValue="Canada"
          />
          <TouchableOpacity style={styles.saveButton} onPress={() => setShowEditModal(false)}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={() => setShowEditModal(false)}>
            <Feather name="x" size={24} color="#7A5547" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      {showEditModal && <EditProfileModal />}
      <View style={styles.appBar}>
        <Image source={require('./assets/billbud-logo.png')} style={styles.logo} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[styles.title, { fontFamily: 'Poppins' }]}>Profile</Text>
        </View>
        <TouchableOpacity style={{ position: 'absolute', right: 16, top: 44 }}>
          <Feather name="bell" size={20} color="#7A5547" />
        </TouchableOpacity>
      </View>
      {/* Personal Overview */}
      <View style={styles.card}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={styles.avatar}>
              <FontAwesome6 name="user" size={32} color="#72C87D" />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={{ fontWeight: "bold", fontSize: 20, color: "#7A5547" }}>
                Hey, {mockUser.name} 👋
              </Text>
              <Text style={{ color: "#bba08e", fontSize: 13 }}>Your Bud since {mockUser.memberSince}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => setShowEditModal(true)}
            style={styles.editButton}
          >
            <Feather name="edit" size={18} color="#72C87D" />
            <Text style={{ color: "#72C87D", fontWeight: "bold", marginLeft: 4 }}>Edit</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Financial Setup */}
      <View style={styles.card}>
        <SectionHeader icon={<MaterialCommunityIcons name="bank" size={22} color="#72C87D" />} title="Financial Setup" />
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 8 }}>Linked Accounts ({mockAccounts.length})</Text>
        {mockAccounts.map((account) => (
          <View key={account.id} style={styles.accountRow}>
            <Text style={{ fontWeight: "bold", color: "#7A5547" }}>{account.bank}</Text>
            <Text style={{ color: "#bba08e", fontSize: 12 }}>{account.lastSync}</Text>
            <TouchableOpacity>
              <Text style={{ color: "#d32f2f", fontSize: 12, marginLeft: 8 }}>Disconnect</Text>
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addButton}>
          <Feather name="plus" size={16} color="#72C87D" />
          <Text style={{ color: "#72C87D", fontWeight: "bold", marginLeft: 4 }}>+ Add Bank / Account</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>Budget Goals ({mockGoals.length})</Text>
        {mockGoals.map((goal) => (
          <View key={goal.id} style={styles.goalRow}>
            <Text style={{ fontWeight: "bold", color: "#7A5547" }}>{goal.name}</Text>
            <Text style={{ color: "#72C87D", fontSize: 12 }}>{(goal.progress * 100).toFixed(0)}% complete</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${goal.progress * 100}%` }]} />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 4 }}>
              <TouchableOpacity>
                <Text style={{ color: "#7A5547", fontSize: 12, marginRight: 12 }}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={{ color: "#d32f2f", fontSize: 12 }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.addButton}>
          <Feather name="plus" size={16} color="#FFB300" />
          <Text style={{ color: "#FFB300", fontWeight: "bold", marginLeft: 4 }}>+ New Goal</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>Tracking Method</Text>
        <SettingToggle
          label={`${settings.trackingMethod} Tracking`}
          description={trackingDescription}
          value={settings.trackingMethod === "Automatic"}
          onValueChange={() => toggleSetting("trackingMethod", "trackingMethod")}
        />
        <Text style={{ color: "#bba08e", fontSize: 12, marginTop: 4 }}>
          Switch anytime — your data stays safe.
        </Text>
      </View>

      {/* App Customization */}
      <View style={styles.card}>
        <SectionHeader icon={<Feather name="settings" size={22} color="#72C87D" />} title="App Customization" />
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 8 }}>Theme</Text>
        <View style={{ flexDirection: "row", marginVertical: 8 }}>
          {Object.entries(themes).map(([key, t]) => (
            <TouchableOpacity
              key={key}
              onPress={() => setCurrentTheme(key)}
              style={[
                styles.themeButton,
                currentTheme === key && styles.themeButtonActive,
              ]}
            >
              {t.icon}
              <Text style={{ fontWeight: "bold", marginLeft: 4 }}>{t.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>Dashboard Widgets</Text>
        <SettingToggle
          label="Show Savings Growth"
          description="Visualize progress toward your goals."
          value={settings.widgets.savings}
          onValueChange={() => toggleSetting("widgets", "savings")}
        />
        <SettingToggle
          label="Show Spending Breakdown"
          description="See where your money goes each month."
          value={settings.widgets.spending}
          onValueChange={() => toggleSetting("widgets", "spending")}
        />
        <SettingToggle
          label="Show Bill Health"
          description="Keep an eye on upcoming recurring payments."
          value={settings.widgets.bills}
          onValueChange={() => toggleSetting("widgets", "bills")}
        />
        <Text style={{ color: "#bba08e", fontSize: 12, marginTop: 8 }}>
          Tip: You can reorder or hide widgets on the home screen.
        </Text>
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>Notification Preferences</Text>
        <SettingToggle
          label="Bill Reminders"
          value={settings.notifications.reminders}
          onValueChange={() => toggleSetting("notifications", "reminders")}
        />
        <SettingToggle
          label="Goal Milestones"
          value={settings.notifications.milestones}
          onValueChange={() => toggleSetting("notifications", "milestones")}
        />
        <SettingToggle
          label="Weekly Spending Summary"
          value={settings.notifications.summary}
          onValueChange={() => toggleSetting("notifications", "summary")}
        />
        <SettingToggle
          label="Tips & Insights"
          value={settings.notifications.tips}
          onValueChange={() => toggleSetting("notifications", "tips")}
        />
      </View>

      {/* Privacy & Security */}
      <View style={styles.card}>
        <SectionHeader icon={<Feather name="lock" size={22} color="#72C87D" />} title="Privacy & Security" />
        <SettingToggle
          label="App Lock (Biometrics)"
          description="Require Face ID or Fingerprint to open the app."
          value={settings.appLock}
          onValueChange={() => toggleSetting("appLock", "appLock")}
        />
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>Data Control</Text>
        <TouchableOpacity style={styles.dataButton}>
          <Feather name="download" size={18} color="#72C87D" />
          <Text style={{ color: "#7A5547", marginLeft: 4 }}>Export My Data (CSV)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dataButton}>
          <Feather name="trash-2" size={18} color="#d32f2f" />
          <Text style={{ color: "#d32f2f", marginLeft: 4 }}>Delete My Account</Text>
        </TouchableOpacity>
        <Text style={{ color: "#bba08e", fontSize: 12, marginTop: 8 }}>
          Privacy Policy | Terms of Use
        </Text>
      </View>

      {/* Support & About */}
      <View style={styles.card}>
        <SectionHeader icon={<Feather name="headphones" size={22} color="#72C87D" />} title="Support & About" />
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 8 }}>Need Help?</Text>
        <TouchableOpacity style={styles.dataButton}>
          <Feather name="message-square" size={18} color="#72C87D" />
          <Text style={{ color: "#72C87D", marginLeft: 4 }}>Chat with Bud 🤖 (AI Assistant)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dataButton}>
          <Feather name="headphones" size={18} color="#7A5547" />
          <Text style={{ color: "#7A5547", marginLeft: 4 }}>Contact Support</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: "bold", color: "#7A5547", marginTop: 16 }}>About Bill Bud</Text>
        <Text style={{ color: "#bba08e", fontSize: 12 }}>App Version: 1.2.0</Text>
        <Text style={{ color: "#72C87D", fontStyle: "italic", marginTop: 8 }}>
          "Helping your money grow — one bud at a time 🌱."
        </Text>
      </View>
      <View style={{ alignItems: "center", marginVertical: 24 }}>
        <MaterialCommunityIcons name="leaf" size={20} color="#72C87D" />
        <Text style={{ color: "#72C87D", fontStyle: "italic", marginTop: 4 }}>
          You’re doing great, keep growing.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF9F5" },
  appBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  logo: { width: 28, height: 24, marginRight: 12 },

  header: { paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: "bold", color: "#7A5547" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e6f9ed",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#72C87D",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e6f9ed",
    padding: 8,
    borderRadius: 12,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8f4ef",
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "#e6f9ed",
    padding: 8,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  goalRow: {
    backgroundColor: "#f8f4ef",
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#d4c3b7ff",
    borderRadius: 3,
    marginTop: 4,
    width: "100%",
  },
  progressFill: {
    height: 6,
    backgroundColor: "#72C87D",
    borderRadius: 3,
  },
  themeButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FFECB3",
    marginRight: 8,
    backgroundColor: "#f8f4ef",
  },
  themeButtonActive: {
    borderColor: "#72C87D",
    backgroundColor: "#e6f9ed",
  },
  dataButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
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
  input: {
    borderWidth: 1,
    borderColor: "#FFECB3",
    borderRadius: 12,
    padding: 10,
    fontSize: 16,
    color: "#7A5547",
    backgroundColor: "#f8f4ef",
    marginBottom: 12,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#72C87D",
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    width: "100%",
    marginBottom: 8,
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 4,
  },
});