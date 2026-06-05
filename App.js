import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Switch, StyleSheet, SafeAreaView, StatusBar, Animated,
  Alert, KeyboardAvoidingView, Platform, FlatList
} from 'react-native';

const SPAM_NUMBERS = ["1-800-SPAM-00", "555-SCAM-123", "1-900-FREE-11", "800-456-7890", "555-123-SPAM"];
const LEGIT_NUMBERS = ["(288) 037-9665", "(415) 555-0192", "(212) 867-5309", "(310) 444-2121"];
const NAMES = ["Alex Johnson", "Maria Garcia", "David Chen", "Sarah Williams", "Dr. Patel"];

function generateCall(type = null) {
  const isSpam = type === 'spam' ? true : type === 'safe' ? false : Math.random() > 0.5;
  const number = isSpam
    ? SPAM_NUMBERS[Math.floor(Math.random() * SPAM_NUMBERS.length)]
    : LEGIT_NUMBERS[Math.floor(Math.random() * LEGIT_NUMBERS.length)];
  const riskScore = isSpam ? Math.floor(Math.random() * 30) + 65 : Math.floor(Math.random() * 30) + 5;
  const confidence = isSpam ? Math.floor(Math.random() * 15) + 80 : Math.floor(Math.random() * 20) + 75;
  return {
    id: Date.now() + Math.random(),
    number,
    name: isSpam ? null : NAMES[Math.floor(Math.random() * NAMES.length)],
    status: isSpam ? 'spam' : 'safe',
    riskScore,
    confidence,
    time: new Date(),
    autoReplied: false,
    analysis: isSpam
      ? 'This number has been flagged by multiple users as spam. High frequency dialing pattern detected.'
      : 'The number appears to be associated with a legitimate business. No spam or fraud indicators found.',
    indicators: isSpam
      ? ['Multiple spam reports found', 'Telemarketing pattern detected', 'High call frequency']
      : ['No spam reports found', 'Business number identified', 'Positive user feedback'],
  };
}

const C = {
  bg: '#050b18', card: '#0a1628', border: '#0f2040',
  cyan: '#00e5ff', green: '#00ff88', red: '#ff3b30',
  purple: '#7c3aed', text: '#e2e8f0', muted: '#64748b',
};

export default function App() {
  const [screen, setScreen] = useState('home');
  const [aiOn, setAiOn] = useState(true);
  const [calls, setCalls] = useState([
    { ...generateCall('safe'), number: '(288) 037-9665', name: 'Alex Johnson', time: new Date(Date.now() - 60000) }
  ]);
  const [incomingCall, setIncomingCall] = useState(null);
  const [selectedCall, setSelectedCall] = useState(null);
  const [autoReplyText, setAutoReplyText] = useState("Thanks for reaching out. We'll get back to you soon.");
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', text: 'Hi! I am Nexa AI Assistant. Ask me anything about your calls or spam protection.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const chatScrollRef = useRef(null);

  useEffect(() => {
    if (incomingCall) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [incomingCall]);

  const spamCount = calls.filter(c => c.status === 'spam').length;
  const safeCount = calls.filter(c => c.status === 'safe').length;
  const unknownCount = calls.filter(c => c.status === 'unknown').length;

  const simulateCall = () => {
    const call = generateCall();
    setIncomingCall(call);
    setScreen('incoming');
  };

  const addCall = () => {
    const call = generateCall();
    setCalls(prev => [call, ...prev]);
    Alert.alert('Call Added!', `${call.number} — ${call.status.toUpperCase()}`, [{ text: 'OK' }]);
  };

  const handleAccept = () => {
    setCalls(prev => [{ ...incomingCall }, ...prev]);
    setSelectedCall(incomingCall);
    setIncomingCall(null);
    setScreen('call_detail');
  };

  const handleReject = () => {
    setCalls(prev => [{ ...incomingCall, status: 'rejected' }, ...prev]);
    setIncomingCall(null);
    setScreen('home');
  };

  const handleAutoReply = () => {
    setCalls(prev => [{ ...incomingCall, autoReplied: true }, ...prev]);
    setIncomingCall(null);
    Alert.alert('Auto Reply Sent!', autoReplyText, [{ text: 'OK' }]);
    setScreen('home');
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setChatHistory(h => [...h, { role: 'user', text: msg }]);
    setIsTyping(true);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 500,
          system: `You are Nexa AI Assistant. Stats: ${spamCount} spam blocked, ${safeCount} safe calls. AI is ${aiOn ? 'ON' : 'OFF'}. Be concise.`,
          messages: [{ role: 'user', content: msg }]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || 'Sorry, could not process.';
      setChatHistory(h => [...h, { role: 'assistant', text: reply }]);
    } catch {
      setChatHistory(h => [...h, { role: 'assistant', text: 'Connection error. Please try again.' }]);
    }
    setIsTyping(false);
    setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (d.toDateString() === now.toDateString()) return `Today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    return d.toLocaleDateString();
  };

  const CallRow = ({ call: c }) => {
    const color = c.status === 'spam' ? C.red : c.status === 'safe' ? C.green : C.muted;
    return (
      <TouchableOpacity style={s.callRow} onPress={() => { setSelectedCall(c); setScreen('call_detail'); }}>
        <View style={[s.callIcon, { backgroundColor: color + '20', borderColor: color + '60' }]}>
          <Text style={{ fontSize: 18 }}>{c.status === 'spam' ? '🚫' : '📞'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.callNumber}>{c.number}</Text>
          <Text style={s.callTime}>↗ {formatTime(c.time)}{c.autoReplied ? ' · Auto-replied' : ''}</Text>
        </View>
        <Text style={[s.statusBadge, { color }]}>{c.status.toUpperCase()}</Text>
        <Text style={{ color: C.muted }}> ›</Text>
      </TouchableOpacity>
    );
  };

  // ── INCOMING CALL SCREEN ──
  if (screen === 'incoming' && incomingCall) {
    const c = incomingCall;
    const isSpam = c.status === 'spam';
    const ringColor = isSpam ? C.red : C.green;
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: '#020810' }]}>
        <StatusBar barStyle="light-content" backgroundColor="#020810" />
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 24, paddingTop: 40 }}>
          <Animated.View style={[s.ringOuter, { borderColor: ringColor + '40', transform: [{ scale: pulseAnim }] }]} />
          <View style={[s.ringInner, { borderColor: ringColor, backgroundColor: ringColor + '20' }]}>
            <Text style={{ fontSize: 50 }}>{isSpam ? '🚫' : '📞'}</Text>
          </View>
          <View style={[s.pill, { backgroundColor: ringColor + '20', borderColor: ringColor + '50', marginTop: 20 }]}>
            <Text style={{ color: ringColor, fontWeight: '700' }}>{isSpam ? '⚠ Suspected Spam' : '✓ Safe'}</Text>
          </View>
          <Text style={[s.muted, { marginTop: 8 }]}>Incoming Call</Text>
          <Text style={s.bigNumber}>{c.number}</Text>
          {c.name && <Text style={s.muted}>{c.name}</Text>}

          <View style={[s.card, { width: '100%', marginTop: 20, borderColor: ringColor + '30' }]}>
            <View style={s.row}>
              <Text style={s.bold}>🧠 AI Analysis</Text>
              <Text style={{ color: C.cyan, fontWeight: '700', fontSize: 18 }}>{c.confidence}%</Text>
            </View>
            <View style={s.riskBar}>
              <View style={[s.riskFill, { width: c.riskScore + '%', backgroundColor: c.riskScore > 60 ? C.red : C.green }]} />
            </View>
            <View style={s.row}>
              <Text style={s.muted}>Low</Text><Text style={s.muted}>Medium</Text><Text style={{ color: C.red }}>High</Text>
            </View>
            <Text style={[s.muted, { marginTop: 8, marginBottom: 10 }]}>{c.analysis}</Text>
            {c.indicators.map((ind, i) => (
              <View key={i} style={[s.indicatorRow, { borderTopWidth: i > 0 ? 1 : 0 }]}>
                <Text style={{ fontSize: 14 }}>{['✓', '🏢', '👤'][i]}</Text>
                <Text style={{ color: C.text, marginLeft: 8 }}>{ind}</Text>
              </View>
            ))}
          </View>

          <View style={[s.row, { width: '100%', marginTop: 20, gap: 12 }]}>
            <TouchableOpacity style={[s.btn, { backgroundColor: C.red, flex: 1 }]} onPress={handleReject}>
              <Text style={s.btnText}>📵 Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, { backgroundColor: C.green, flex: 1 }]} onPress={handleAccept}>
              <Text style={[s.btnText, { color: '#000' }]}>📞 Accept</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={[s.btn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.cyan, width: '100%', marginTop: 12 }]} onPress={handleAutoReply}>
            <Text style={[s.btnText, { color: C.cyan }]}>💬 Auto Reply</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── CALL DETAIL SCREEN ──
  if (screen === 'call_detail' && selectedCall) {
    const c = selectedCall;
    const color = c.status === 'spam' ? C.red : c.status === 'safe' ? C.green : C.muted;
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <TouchableOpacity onPress={() => setScreen('calls')} style={{ marginBottom: 16 }}>
            <Text style={{ color: C.cyan, fontSize: 16 }}>← Back</Text>
          </TouchableOpacity>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={[s.ringInner, { borderColor: color, backgroundColor: color + '20', width: 80, height: 80 }]}>
              <Text style={{ fontSize: 30 }}>{c.status === 'spam' ? '🚫' : '✓'}</Text>
            </View>
            <Text style={[s.bigNumber, { fontSize: 22, marginTop: 8 }]}>{c.number}</Text>
            {c.name && <Text style={s.muted}>{c.name}</Text>}
            <View style={[s.pill, { backgroundColor: color + '20', borderColor: color + '40', marginTop: 8 }]}>
              <Text style={{ color, fontWeight: '700' }}>{c.status.toUpperCase()}</Text>
            </View>
          </View>
          <View style={[s.card, { marginBottom: 12 }]}>
            <Text style={[s.bold, { color: C.cyan, marginBottom: 10 }]}>🧠 AI Analysis — {c.confidence}% Confidence</Text>
            <Text style={[s.muted, { marginBottom: 10 }]}>{c.analysis}</Text>
            {c.indicators.map((ind, i) => (
              <View key={i} style={[s.indicatorRow, { borderTopWidth: i > 0 ? 1 : 0 }]}>
                <Text>{['✓', '🏢', '👤'][i]}</Text>
                <Text style={{ color: C.text, marginLeft: 8 }}>{ind}</Text>
              </View>
            ))}
          </View>
          <View style={[s.card, { marginBottom: 12 }]}>
            <View style={s.row}><Text style={s.muted}>Time</Text><Text style={s.text}>{formatTime(c.time)}</Text></View>
            <View style={[s.row, { marginTop: 8 }]}><Text style={s.muted}>Risk Score</Text><Text style={{ color }}>{c.riskScore}/100</Text></View>
            {c.autoReplied && <View style={[s.row, { marginTop: 8 }]}><Text style={s.muted}>Auto Reply</Text><Text style={{ color: C.green }}>Sent ✓</Text></View>}
          </View>
          <TouchableOpacity style={[s.btn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.red }]}
            onPress={() => { setCalls(prev => prev.filter(x => x.id !== c.id)); setScreen('calls'); }}>
            <Text style={[s.btnText, { color: C.red }]}>🗑 Remove from history</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── MAIN SCREENS ──
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* HOME */}
      {screen === 'home' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <View style={s.header}>
            <View style={s.row}>
              <View style={s.appIcon}><Text style={{ fontSize: 22 }}>🛡</Text></View>
              <View style={{ marginLeft: 12 }}>
                <Text style={s.appTitle}>Nexa AI</Text>
                <Text style={s.muted}>Smart Call Protection</Text>
              </View>
            </View>
            <Switch value={aiOn} onValueChange={setAiOn} trackColor={{ false: C.muted, true: C.green }} thumbColor="#fff" />
          </View>

          <View style={s.statsRow}>
            {[
              { label: 'Spam Blocked', value: spamCount, color: C.red, icon: '🚫' },
              { label: 'Safe Calls', value: safeCount, color: C.green, icon: '✓' },
              { label: 'Unknown', value: unknownCount, color: C.cyan, icon: '?' },
            ].map((stat, i) => (
              <View key={i} style={[s.statCard, { borderColor: stat.color + '40', flex: 1 }]}>
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{stat.icon}</Text>
                <Text style={[s.statNum, { color: stat.color }]}>{stat.value}</Text>
                <Text style={[s.muted, { fontSize: 10, textAlign: 'center' }]}>{stat.label}</Text>
              </View>
            ))}
          </View>

          <View style={[s.card, { marginBottom: 16, borderColor: aiOn ? C.cyan + '30' : C.muted + '30' }]}>
            <View style={s.row}>
              <Text style={{ fontSize: 24, marginRight: 10 }}>{aiOn ? '🛡️' : '⚠️'}</Text>
              <View>
                <Text style={[s.bold, { color: aiOn ? C.green : C.muted }]}>{aiOn ? "You're Protected" : 'Protection Disabled'}</Text>
                <Text style={s.muted}>{aiOn ? 'AI is analyzing all incoming calls' : 'Enable AI to protect from spam'}</Text>
              </View>
            </View>
          </View>

          <View style={[s.card, { marginBottom: 16 }]}>
            <View style={s.row}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>🎮</Text>
              <View>
                <Text style={s.bold}>Demo Controls</Text>
                <Text style={s.muted}>Test Nexa AI with demo calls</Text>
              </View>
            </View>
            <View style={[s.row, { marginTop: 14, gap: 10 }]}>
              <TouchableOpacity style={[s.demoBtn, { borderColor: C.cyan }]} onPress={addCall}>
                <Text style={[s.btnText, { color: C.cyan }]}>📲 Add Call</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { borderColor: C.purple }]} onPress={simulateCall}>
                <Text style={[s.btnText, { color: C.purple }]}>📳 Simulate</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={s.card}>
            <View style={[s.row, { marginBottom: 12 }]}>
              <Text style={s.bold}>🕐 Recent Calls</Text>
              <TouchableOpacity onPress={() => setScreen('calls')}><Text style={{ color: C.cyan }}>View All →</Text></TouchableOpacity>
            </View>
            {calls.length === 0
              ? <Text style={[s.muted, { textAlign: 'center', padding: 10 }]}>No calls yet. Use Demo Controls above.</Text>
              : calls.slice(0, 3).map(c => <CallRow key={c.id} call={c} />)
            }
          </View>
        </ScrollView>
      )}

      {/* CALLS */}
      {screen === 'calls' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>☎ Call History</Text>
          <View style={s.card}>
            {calls.length === 0
              ? <Text style={[s.muted, { textAlign: 'center', padding: 20 }]}>No calls yet.</Text>
              : calls.map(c => <CallRow key={c.id} call={c} />)
            }
          </View>
        </ScrollView>
      )}

      {/* ANALYTICS */}
      {screen === 'analytics' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>▣ Analytics</Text>
          <View style={s.statsRow}>
            {[
              { label: 'Total Calls', value: calls.length, color: C.green, icon: '📞' },
              { label: 'Spam Blocked', value: spamCount, color: C.red, icon: '🚨' },
              { label: 'Safe Calls', value: safeCount, color: C.green, icon: '✓' },
              { label: 'Unknown', value: unknownCount, color: C.cyan, icon: '?' },
            ].map((stat, i) => (
              <View key={i} style={[s.statCard, { borderColor: stat.color + '40', width: '47%', marginBottom: 10 }]}>
                <Text style={{ fontSize: 18, marginBottom: 4 }}>{stat.icon}</Text>
                <Text style={[s.statNum, { color: stat.color }]}>{stat.value}</Text>
                <Text style={[s.muted, { fontSize: 10, textAlign: 'center' }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
          <View style={[s.card, { marginBottom: 16 }]}>
            <Text style={[s.bold, { marginBottom: 12 }]}>Risk Distribution</Text>
            {[
              { label: 'Safe', value: safeCount, total: calls.length, color: C.green },
              { label: 'Spam', value: spamCount, total: calls.length, color: C.red },
              { label: 'Unknown', value: unknownCount, total: calls.length, color: C.cyan },
            ].map((r, i) => (
              <View key={i} style={{ marginBottom: 12 }}>
                <View style={s.row}>
                  <Text style={{ color: C.text }}>{r.label}</Text>
                  <Text style={{ color: r.color, fontWeight: '700' }}>{r.total ? Math.round((r.value / r.total) * 100) : 0}%</Text>
                </View>
                <View style={[s.riskBar, { marginTop: 6 }]}>
                  <View style={[s.riskFill, { width: r.total ? (r.value / r.total * 100) + '%' : '0%', backgroundColor: r.color }]} />
                </View>
              </View>
            ))}
          </View>
          <View style={s.card}>
            <Text style={[s.bold, { marginBottom: 12 }]}>Call Breakdown</Text>
            {[
              { label: 'Safe Calls', value: safeCount, color: C.green, icon: '✓' },
              { label: 'Spam Blocked', value: spamCount, color: C.red, icon: '🚨' },
              { label: 'Unknown', value: unknownCount, color: C.cyan, icon: '?' },
            ].map((r, i) => (
              <View key={i} style={[s.callRow, { borderTopWidth: i > 0 ? 1 : 0 }]}>
                <View style={[s.callIcon, { backgroundColor: r.color + '20', borderColor: r.color + '40' }]}>
                  <Text>{r.icon}</Text>
                </View>
                <Text style={[s.callNumber, { flex: 1 }]}>{r.label}</Text>
                <Text style={{ color: r.color, fontWeight: '700', fontSize: 18 }}>{r.value}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* ASSISTANT */}
      {screen === 'assistant' && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={{ flex: 1 }}>
            <View style={{ padding: '16px 20px 8px' }}>
              <Text style={[s.pageTitle, { paddingHorizontal: 20, paddingTop: 16 }]}>◎ AI Assistant</Text>
            </View>
            <ScrollView ref={chatScrollRef} style={{ flex: 1, paddingHorizontal: 20 }}
              onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}>
              {chatHistory.map((msg, i) => (
                <View key={i} style={[s.bubble, msg.role === 'user' ? s.bubbleUser : s.bubbleAI]}>
                  <Text style={{ color: C.text, fontSize: 14, lineHeight: 20 }}>{msg.text}</Text>
                </View>
              ))}
              {isTyping && (
                <View style={s.bubbleAI}>
                  <Text style={{ color: C.cyan }}>● ● ●</Text>
                </View>
              )}
            </ScrollView>
            <View style={[s.chatInput, { marginBottom: 80 }]}>
              <TextInput
                value={chatInput}
                onChangeText={setChatInput}
                onSubmitEditing={sendChat}
                placeholder="Ask about your calls..."
                placeholderTextColor={C.muted}
                style={s.input}
                returnKeyType="send"
              />
              <TouchableOpacity style={s.sendBtn} onPress={sendChat}>
                <Text style={{ color: '#fff', fontSize: 18 }}>↑</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* SETTINGS */}
      {screen === 'settings' && (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <Text style={s.pageTitle}>⚙ Settings</Text>
          <View style={[s.card, { marginBottom: 16 }]}>
            <Text style={[s.sectionLabel]}>AI PROTECTION</Text>
            <View style={s.settingRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.bold}>AI Call Analysis</Text>
                <Text style={s.muted}>Analyze all incoming calls</Text>
              </View>
              <Switch value={aiOn} onValueChange={setAiOn} trackColor={{ false: C.muted, true: C.green }} thumbColor="#fff" />
            </View>
          </View>
          <View style={[s.card, { marginBottom: 16 }]}>
            <Text style={s.sectionLabel}>AUTO REPLY MESSAGE</Text>
            <TextInput
              value={autoReplyText}
              onChangeText={setAutoReplyText}
              style={s.textArea}
              multiline
              numberOfLines={3}
              placeholderTextColor={C.muted}
            />
          </View>
          <View style={[s.card, { alignItems: 'center', paddingVertical: 24 }]}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>🛡️</Text>
            <Text style={[s.appTitle, { fontSize: 20 }]}>Nexa AI</Text>
            <Text style={s.muted}>Smart Call Protection</Text>
            <Text style={[s.muted, { marginTop: 4, fontSize: 11 }]}>v1.0.0 · Powered by Claude AI</Text>
          </View>
        </ScrollView>
      )}

      {/* NAV BAR */}
      <View style={s.navBar}>
        {[
          { id: 'home', label: 'Home', icon: '⌂' },
          { id: 'calls', label: 'Calls', icon: '☎' },
          { id: 'analytics', label: 'Analytics', icon: '▣' },
          { id: 'assistant', label: 'Assistant', icon: '◎' },
          { id: 'settings', label: 'Settings', icon: '⚙' },
        ].map(item => (
          <TouchableOpacity key={item.id} style={s.navItem} onPress={() => setScreen(item.id)}>
            <Text style={[s.navIcon, { color: screen === item.id ? C.cyan : C.muted }]}>{item.icon}</Text>
            <Text style={[s.navLabel, { color: screen === item.id ? C.cyan : C.muted }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  appIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#0099ff40', alignItems: 'center', justifyContent: 'center' },
  appTitle: { fontSize: 22, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: C.text, marginBottom: 20 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  statCard: { backgroundColor: C.card, borderWidth: 1, borderRadius: 16, padding: 12, alignItems: 'center' },
  statNum: { fontSize: 28, fontWeight: '800' },
  bold: { color: C.text, fontWeight: '700', fontSize: 15 },
  text: { color: C.text },
  muted: { color: C.muted, fontSize: 12 },
  pill: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5 },
  btn: { borderRadius: 14, padding: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  demoBtn: { flex: 1, borderWidth: 1.5, borderRadius: 14, padding: 12, alignItems: 'center' },
  callRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border },
  callIcon: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  callNumber: { color: C.text, fontWeight: '600', fontSize: 14 },
  callTime: { color: C.muted, fontSize: 11, marginTop: 2 },
  statusBadge: { fontSize: 11, fontWeight: '700' },
  riskBar: { height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden', marginVertical: 4 },
  riskFill: { height: '100%', borderRadius: 4 },
  indicatorRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopColor: C.border },
  ringOuter: { position: 'absolute', width: 200, height: 200, borderRadius: 100, borderWidth: 1.5 },
  ringInner: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  bigNumber: { fontSize: 32, fontWeight: '800', color: C.text, letterSpacing: -1, marginVertical: 6 },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 10 },
  bubbleUser: { alignSelf: 'flex-end', backgroundColor: C.purple, borderBottomRightRadius: 4 },
  bubbleAI: { alignSelf: 'flex-start', backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderBottomLeftRadius: 4 },
  chatInput: { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.border },
  input: { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, color: C.text, fontSize: 14 },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center' },
  navBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: 'rgba(5,11,24,0.97)', borderTopWidth: 1, borderTopColor: C.border, paddingBottom: 20, paddingTop: 8 },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navIcon: { fontSize: 22 },
  navLabel: { fontSize: 10, fontWeight: '500' },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  sectionLabel: { color: C.cyan, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
  textArea: { backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, color: C.text, fontSize: 13, marginTop: 8 },
});
