import React, { useMemo } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";
import { PieChart } from "react-native-chart-kit";
import CircularProgress from "react-native-circular-progress-indicator";
import { Feather } from '@expo/vector-icons'
import { Dimensions } from "react-native";

const screenWidth = Dimensions.get("window").width - 32;
const COLORS = {
  background: '#FCEDD6',
  card: '#FCF2E1',
  accent: '#7A5547',
  border: 'rgba(122,85,71,0.5)',
  categories: {
    Entertainment: '#a78bfa',
    Utilities: '#facc15',
    Health: '#fb7185',
    Education: '#60a5fa',
    Food: '#34d399',
    Transportation: '#f59e0b',
  },
}
const mockData = {
  spending: [
    { category: "Entertainment", amount: 120, color: "#5c6bc0" },
    { category: "Utilities", amount: 95, color: "#fbc02d" },
    { category: "Health", amount: 60, color: "#e53935" },
    { category: "Education", amount: 40, color: "#1e88e5" },
    { category: "Groceries", amount: 110, color: "#8B5CF6" },
    { category: "Transport", amount: 75, color: "#F59E0B" },
  ],
  savings: { saved: 425, goal: 600, percent: 71 },
  tips: [
    { type: '💡', text: 'You could save $12/month by switching to Spotify Family.' },
    { type: '🌿', text: 'Your average food spending rose 15% — maybe set a reminder?' },
    { type: '🪴', text: 'Nice work! You’ve stayed under budget for 3 months straight.' },
  ],
  trends: [
    { title: 'Most Improved Category', value: 'Utilities ↓ 22%', color: '#10B981' },
    { title: 'Longest Savings Streak', value: '4 months!', color: '#F59E0B' },
    { title: 'Efficiency Gain', value: '12% more efficient this month.', color: '#3B82F6' },
  ],
};

function Widget({ title, icon, children, onPress }) {
  // match HomeScreen widgetBox / widgetHeader styles
  return (
    <View style={styles.widgetBox}>
      <View style={styles.widgetHeader}>
        {icon}
        <Text style={styles.widgetHeaderText}>{title}</Text>
      </View>
      <View style={styles.widgetContent}>{children}</View>
    </View>
  );
}

function SpendingOverview() {
  const pieData = mockData.spending.map((s) => ({ name: s.category, population: s.amount, color: s.color, legendFontColor: "#7A5547", legendFontSize: 12 }));

  return (
    <Widget title="Spending Overview">
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <PieChart
          data={pieData}
          width={screenWidth * 0.4}
          height={150}
          chartConfig={{
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="0"
          hasLegend={false}
        />

        <View style={{ flex: 1, paddingLeft: 12 }}>
          {mockData.spending.map((item) => (
            <View key={item.category} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: item.color, marginRight: 8 }} />
                <Text style={{ color: "#7A5547" }}>{item.category}</Text>
              </View>
              <Text style={{ color: "#7A5547", fontWeight: "600" }}>${item.amount}</Text>
            </View>
          ))}
        </View>
      </View>
    </Widget>
  );
}

function SavingsGrowthTracker() {
  const pct = mockData.savings.percent;
  return (
    <Widget title="Savings Growth Tracker">
      <View style={{ alignItems: "center" }}>
        <CircularProgress
          value={pct}
          radius={50}
          progressValueStyle={{ fontSize: 18, color: "#2e7d32" }}
          activeStrokeColor="#72C87D"
          inActiveStrokeColor="#e6f9ed"
          inActiveStrokeOpacity={0.4}
          duration={800}
        />
        <Text style={{ marginTop: 8, color: "#6B4F1D", fontWeight: "600" }}>${mockData.savings.saved} saved ({pct}%)</Text>
        <TouchableOpacity style={styles.smallButton}>
          <Text style={{ color: "#7A5547" }}>Tap for Goal Details</Text>
        </TouchableOpacity>
      </View>
    </Widget>
  );
}

function MonthlyFlowChart() {
  return (
    <Widget title="Monthly Flow Chart">
      <View style={{ height: 80, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "#7A5547" }}>Mini flow chart placeholder</Text>
      </View>
    </Widget>
  );
}

function TrendsAchievements() {
  return (
    <Widget title="Trends & Achievements">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingVertical: 6 }}>
        {mockData.trends.map((t, i) => (
          <View key={i} style={[styles.trendCard, { backgroundColor: '#f0fff4', borderColor: t.color }]}>
            <Text style={{ fontSize: 12, color: '#276749', fontWeight: '600' }}>{t.title}</Text>
            <Text style={{ marginTop: 6, fontSize: 16, fontWeight: '800', color: '#22543D' }}>{t.value}</Text>
          </View>
        ))}
      </ScrollView>
      <TouchableOpacity style={styles.smallButton}>
        <Text style={{ color: '#7A5547' }}>View History</Text>
      </TouchableOpacity>
    </Widget>
  );
}

function AiInsightFeed() {
  return (
    <Widget title="AI Insight Feed & Suggestions">
      <View>
        {mockData.tips.map((tip, i) => (
          <View key={i} style={styles.aiTipCard}>
            <Text style={{ fontSize: 18, marginRight: 8 }}>{tip.type}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#7A5547' }}>{tip.text}</Text>
              <View style={{ flexDirection: 'row', marginTop: 8 }}>
                <TouchableOpacity style={{ marginRight: 12 }}><Text style={{ color: '#72C87D' }}>Quick Action</Text></TouchableOpacity>
                <TouchableOpacity><Text style={{ color: '#bba08e' }}>Dismiss</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>
      <TouchableOpacity style={[styles.smallButton, { marginTop: 8 }]}>
        <Text style={{ color: '#7A5547' }}>View More Insights</Text>
      </TouchableOpacity>
    </Widget>
  );
}

export default function InsightsScreen({ onNav }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
        <View style={styles.appBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={require('./assets/billbud-logo.png')} style={styles.logo} />
            <Text style={[styles.title, { fontFamily: 'Poppins' }]}>Insights</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Feather name="bell" size={20} color="#7A5547" />
          </TouchableOpacity>
        </View>


      <View style={{ height: 12 }} />

      <SpendingOverview />
      <SavingsGrowthTracker />
      <MonthlyFlowChart />
      <TrendsAchievements />
      <AiInsightFeed />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF9F5", },
  appBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,

    paddingBottom: 12,
  },
  logo: { width: 28, height: 24, marginRight: 12 },
  header: { marginBottom: 12 },
  title: { fontSize: 28, color: COLORS.accent },
  subtitle: { fontSize: 14, color: "#8B7A5B" },
  settingsBtn: { position: "absolute", right: 0, top: 0 },
  settingsText: { color: "#8B7A5B" },
  breakdownCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12 },
  sectionTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 8 },
  pieChartPlaceholder: { width: 60, height: 60, backgroundColor: "#F5E6C8", borderRadius: 30, marginBottom: 8 },
  breakdownRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  breakdownNote: { fontSize: 12, color: "#8B7A5B", marginTop: 4 },
  growthMeterCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, alignItems: "center", marginBottom: 12 },
  plantImage: { width: 80, height: 80, marginBottom: 8 },
  growthMeterText: { textAlign: "center", color: "#6B4F1D" },
  bold: { fontWeight: "bold" },
  trackerCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12 },
  chartPlaceholder: { height: 40, backgroundColor: "#F5E6C8", borderRadius: 8, marginBottom: 8 },
  trackerNote: { fontSize: 12, color: "#8B7A5B" },
  tipsCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12 },
  tipRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  reviewBtn: { backgroundColor: "#DCA779", borderRadius: 8, padding: 8 },
  reviewBtnText: { color: "#fff", fontWeight: "bold" },
  pauseBtn: { backgroundColor: "#A3C67A", borderRadius: 8, padding: 8 },
  pauseBtnText: { color: "#fff", fontWeight: "bold" },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", backgroundColor: "#fff", borderRadius: 24, padding: 12, position: "absolute", bottom: 16, left: 16, right: 16 },
  navItem: { alignItems: "center" },
  navLabel: { color: "#8B7A5B", fontSize: 12 },
  widgetBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000000ff",
    shadowOpacity: .1,
    shadowOffset: {
      width: 1,
      height: 6,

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
    padding: 12,
    borderRadius: 12,
  },
  smallButton: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#FCF2E1",
    borderWidth: 1,
    borderColor: "#FFECB3",
  },
});