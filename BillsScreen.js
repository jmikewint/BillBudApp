import React, { useMemo, useState } from 'react'
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Dimensions,
    Image,
    ScrollView,
    TouchableOpacity,
} from 'react-native'
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons'
import { PieChart } from 'react-native-chart-kit'
import { useFonts } from 'expo-font'

const windowWidth = Dimensions.get('window').width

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

const mockBills = [
    { id: 1, name: 'Netflix Premium', category: 'Entertainment', amount: 19.99, due: '2025-10-28', frequency: 'Monthly', autoPay: true, logo: 'N' },
    { id: 2, name: 'Hydro Quebec', category: 'Utilities', amount: 85.5, due: '2025-10-18', frequency: 'Monthly', autoPay: false, logo: 'HQ' },
    { id: 3, name: 'Gym Membership', category: 'Health', amount: 39.0, due: '2025-10-18', frequency: 'Monthly', autoPay: true, logo: 'G' },
    { id: 4, name: 'Apple iCloud', category: 'Utilities', amount: 0.99, due: '2025-11-01', frequency: 'Monthly', autoPay: true, logo: '' },
    { id: 5, name: 'Student Loan', category: 'Education', amount: 150.0, due: '2025-11-05', frequency: 'Monthly', autoPay: false, logo: 'SL' },
]

const mockAlerts = [
    { id: 1, type: 'warning', text: 'Your Spotify bill renews tomorrow. Make sure funds are available.' },
    { id: 2, type: 'tip', text: 'You haven’t used Apple TV+ in 3 months — consider pausing it.' },
    { id: 3, type: 'action', text: 'Your card on file for Disney+ expired — update payment method.' },
]

// Monthly summary card: totals, due soon, average bill
function MonthlySummaryCard({ bills }) {
    const total = bills.reduce((s, b) => s + b.amount, 0)
    const dueSoon = bills.filter(b => new Date(b.due) <= new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)).length
    const avg = (total / Math.max(1, bills.length)).toFixed(2)

    return (
        <View style={[styles.section, { paddingHorizontal: 16 }]}>
            <Text style={[styles.sectionTitle]}>Monthly Summary</Text>
            <View style={styles.monthlySummaryCard}>
                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <Text style={{ color: '#bba08e', fontSize: 12 }}>Total</Text>
                        <Text style={{ fontWeight: '800', marginTop: 6, color: COLORS.accent }}>${total.toFixed(2)}</Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={{ color: '#bba08e', fontSize: 12 }}>Due Soon</Text>
                        <Text style={{ fontWeight: '800', marginTop: 6, color: COLORS.accent }}>{dueSoon}</Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={{ color: '#bba08e', fontSize: 12 }}>Avg Bill</Text>
                        <Text style={{ fontWeight: '800', marginTop: 6, color: COLORS.accent }}>${avg}</Text>
                    </View>
                </View>
            </View>
        </View>
    )
}

// Auto-pay overview: list bills with autoPay true and quick actions
function AutoPayOverview({ bills }) {
    const autopay = bills.filter(b => b.autoPay)
    if (autopay.length === 0) return null
    return (
        <View style={[styles.section, { paddingHorizontal: 16 }]}>
            <Text style={[styles.sectionTitle]}>Auto-pay Overview</Text>
            <View style={{ marginTop: 8 }}>
                {autopay.map(b => (
                    <View key={b.id} style={styles.autoPayRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={[styles.logoCircle, { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border }]}><Text style={{ color: COLORS.accent, fontWeight: '700' }}>{b.logo.slice(0, 2)}</Text></View>
                            <View style={{ marginLeft: 10 }}>
                                <Text style={styles.billName}>{b.name}</Text>
                                <Text style={styles.billMeta}>{b.frequency} • {b.category}</Text>
                            </View>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={{ fontWeight: '700', color: COLORS.accent }}>${b.amount.toFixed(2)}</Text>
                            <View style={{ flexDirection: 'row', marginTop: 6 }}>
                                <TouchableOpacity style={{ marginRight: 12 }}><Text style={{ color: '#72C87D' }}>Pause</Text></TouchableOpacity>
                                <TouchableOpacity><Text style={{ color: COLORS.accent }}>Manage</Text></TouchableOpacity>
                            </View>
                        </View>
                    </View>
                ))}
            </View>
        </View>
    )
}

// Archived bills: collapsible list of archived/cancelled bills
function ArchivedBills({ archived = [] }) {
    const [open, setOpen] = useState(false)
    return (
        <View style={[styles.section, { paddingHorizontal: 16 }]}>
            <TouchableOpacity onPress={() => setOpen(!open)} style={styles.archivedToggle}>
                <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Archived Bills</Text>
                <Text style={{ color: '#7A5547', fontWeight: '700' }}>{open ? 'Hide' : `${archived.length}`}</Text>
            </TouchableOpacity>
            {open && (
                <View style={{ marginTop: 8 }}>
                    {archived.length === 0 ? (
                        <Text style={styles.empty}>No archived bills</Text>
                    ) : (
                        archived.map(b => (
                            <View key={b.id} style={styles.archivedBillRow}>
                                <Text style={{ fontWeight: '700', color: '#7A5547' }}>{b.name}</Text>
                                <Text style={{ color: '#A68B7C' }}>${b.amount.toFixed(2)}</Text>
                            </View>
                        ))
                    )}
                </View>
            )}
        </View>
    )
}

export default function BillsScreen() {
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')

    const [loaded] = useFonts({
        Poppins: require('./assets/fonts/Poppins-ExtraBold.ttf'),
        PoppinsMedium: require('./assets/fonts/Poppins-Medium.ttf'),
    })

    const activeBills = useMemo(() => {
        const bySearch = mockBills.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()))
        if (filter === 'All') return bySearch
        return bySearch.filter((b) => b.category === filter)
    }, [search, filter])

    // Build pie data for react-native-chart-kit
    const pieData = useMemo(() => {
        // Sum by category
        const sums = {}
        mockBills.forEach((b) => { sums[b.category] = (sums[b.category] || 0) + b.amount })
        return Object.keys(sums).map((key) => ({ name: key, population: Number(sums[key].toFixed(2)), color: COLORS.categories[key] || '#ccc', legendFontColor: '#333', legendFontSize: 12 }))
    }, [])

    if (!loaded) return null

    return (
        <View style={styles.container}>
            <View style={styles.appBar}>
                <Image source={require('./assets/billbud-logo.png')} style={styles.logo} />
                <Text style={[styles.title, { fontFamily: 'Poppins' }]}>Bills</Text>
            </View>

            <View style={styles.searchBar}>
                <Feather name="search" size={18} color="#BFA08A" style={{ marginRight: 8 }} />
                <TextInput placeholder="Search bills or categories..." placeholderTextColor="#BFA08A" value={search} onChangeText={setSearch} style={[styles.searchInput, { fontFamily: 'PoppinsMedium' }]} />
            </View>

            <View style={styles.filterRow}>
                {['All', 'Entertainment', 'Utilities', 'Health', 'Education', 'Food', 'Transportation'].map((f) => (
                    <TouchableOpacity key={f} onPress={() => setFilter(f)} style={[styles.filterBtn, filter === f && styles.filterActive]}>
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive, { fontFamily: filter === f ? 'Poppins' : 'PoppinsMedium' }]}>{f}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>


                <View style={[styles.section, { paddingHorizontal: 16 }]}>
                    <Text style={[styles.sectionTitle, { fontFamily: 'PoppinsMedium' }]}>Active Bills ({activeBills.length})</Text>
                    <View style={{ marginTop: 8 }}>
                        {activeBills.length === 0 ? (
                            <Text style={styles.empty}>No active bills</Text>
                        ) : (
                            activeBills.map((b) => (
                                <View key={b.id} style={styles.billRow}>
                                    <View style={styles.billLeft}>
                                        <View style={styles.logoCircle}><Text style={{ color: '#7A5547', fontWeight: '700' }}>{b.logo.slice(0, 2)}</Text></View>
                                        <View style={{ marginLeft: 10 }}>
                                            <Text style={styles.billName}>{b.name}</Text>
                                            <Text style={styles.billMeta}>{b.frequency} • {b.category}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.billRight}>
                                        <Text style={styles.billAmount}>${b.amount.toFixed(2)}</Text>
                                        <Text style={styles.billDue}>{new Date(b.due).toLocaleDateString()}</Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                </View>

                <View style={[styles.section, { alignItems: 'center' }]}>
                    <Text style={[styles.sectionTitle, { fontFamily: 'PoppinsMedium' }]}>Spending Overview</Text>
                    <PieChart
                        data={pieData}
                        width={Math.min(windowWidth - 40, 320)}
                        height={180}
                        chartConfig={{
                            color: () => '#000',
                        }}
                        accessor="population"
                        backgroundColor="transparent"
                        paddingLeft="15"
                        absolute
                    />
                    <Text style={{ marginTop: 8, color: COLORS.accent }}>Total this month: ${mockBills.reduce((s, b) => s + b.amount, 0).toFixed(2)}</Text>
                </View>

                <View style={[styles.section, { paddingHorizontal: 16 }]}>
                    <Text style={[styles.sectionTitle, { fontFamily: 'PoppinsMedium' }]}>Upcoming Payments</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }} contentContainerStyle={{ paddingLeft: 12 }}>
                        {mockBills.slice(0, 5).map((b) => (
                            <View key={b.id} style={styles.upcomingCard}>
                                <Text style={{ fontWeight: '700' }}>{new Date(b.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
                                <Text style={{ color: COLORS.accent, fontWeight: '700' }}>${b.amount.toFixed(2)}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {/* New widgets inserted here */}
                <MonthlySummaryCard bills={mockBills} />
                <AutoPayOverview bills={mockBills} />
                <ArchivedBills archived={[]} />

                <View style={[styles.section, { paddingHorizontal: 16 }]}>
                    <Text style={[styles.sectionTitle, { fontFamily: 'PoppinsMedium' }]}>Smart Alerts</Text>
                    <View style={{ marginTop: 8 }}>
                        {mockAlerts.map((a) => (
                            <View key={a.id} style={[styles.alertRow, a.type === 'warning' && { borderColor: '#fb7185' }]}>
                                <Text style={{ flex: 1 }}>{a.text}</Text>
                                <TouchableOpacity><Text style={{ color: COLORS.accent, fontWeight: '700' }}>Manage</Text></TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF9F5',
    },
    appBar: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 18,
        paddingBottom: 12,
    },
    logo: { width: 28, height: 24, marginRight: 12 },
    title: { fontSize: 28, color: COLORS.accent },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 14,
        marginTop: 10,
        marginBottom: 8,
        width: '90%',
        alignSelf: 'center',
        height: 44,
        borderWidth: 2,
        borderColor: '#E8E1DA',
        shadowColor: "#000000ff",
        shadowOpacity: 0.2,
        shadowOffset: {
            width: 1,
            height: 3,

        },
        elevation: 1,
    },
    searchInput: { flex: 1, fontSize: 15, color: "#A68B7C" },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        width: '92%',
        alignSelf: 'center',
    },
    filterBtn: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginRight: 8,
        borderWidth: 2,
        borderColor: "#E8E1DA",
        shadowColor: "#000000ff",
        shadowOpacity: 0.1,
        shadowOffset: {
            width: 1,
            height: 3,

        },
        elevation: 1,
    },
    filterActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
    filterText: { color: "#7A5547", fontWeight: '600' },
    filterTextActive: { color: '#fff' },
    section: {
        width: '100%',
        marginBottom: 18,
        paddingTop: 6,
    },
    sectionTitle: { fontFamily: 'Poppins', fontSize: 20, color: COLORS.accent, marginLeft: 16, marginBottom: 8 },
    categoryCard: { width: 140, padding: 12, borderRadius: 12, backgroundColor: '#fff', marginRight: 12, borderWidth: 1, borderColor: COLORS.border },
    categoryActive: { borderColor: COLORS.accent, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6 },
    catTitle: { marginTop: 8, fontWeight: '700', color: '#333' },
    catSub: { fontSize: 12, color: '#666', marginTop: 4 },
    billRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
    billLeft: { flexDirection: 'row', alignItems: 'center' },
    logoCircle: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#E8E1DA', justifyContent: 'center', alignItems: 'center' },
    billName: { fontWeight: '700', color: '#7A5547' },
    billMeta: { fontSize: 12, color: '#A68B7C' },
    billRight: { alignItems: 'flex-end' },
    billAmount: { fontWeight: '700', color: '#7A5547' },
    billDue: { fontSize: 12, color: '#A68B7C' },
    empty: { textAlign: 'center', color: '#666', padding: 12 },
    upcomingCard: { width: 140, height: 86, backgroundColor: "#FFFFFF", borderRadius: 12, marginRight: 12, padding: 12, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
    alertRow: { padding: 12, backgroundColor: "#FFFFFF", borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center' },
    monthlySummaryCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: COLORS.border },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryItem: { alignItems: 'center', flex: 1 },
    autoPayRow: { padding: 12, backgroundColor: '#FFFFFF', borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    archivedToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    archivedBillRow: { padding: 10, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
})
