import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  bg: '#07101D',
  panel: '#0E1A2B',
  panelRaised: '#122238',
  border: '#1C2D43',
  text: '#F3F7FC',
  muted: '#91A1B5',
  faint: '#63758C',
  cyan: '#56E0D0',
  blue: '#6B9BFF',
  purple: '#B89AFF',
  orange: '#FFB978',
  green: '#69D6A5',
};

const suites = [
  {
    id: 'creative',
    title: 'AI Creative',
    subtitle: 'Make your next idea real',
    icon: '✳',
    color: COLORS.purple,
    tools: ['Image AI', 'Design AI', 'Video AI', 'Logo AI', 'Voice AI'],
  },
  {
    id: 'business',
    title: 'AI Business',
    subtitle: 'Run the work, not the busywork',
    icon: '▦',
    color: COLORS.blue,
    tools: ['CRM', 'Projects', 'Payments', 'Clients', 'Reports'],
  },
  {
    id: 'automation',
    title: 'AI Automation',
    subtitle: 'Keep every workflow moving',
    icon: '↗',
    color: COLORS.cyan,
    tools: ['WhatsApp', 'Email', 'Notifications', 'Workflows', 'Scheduling'],
  },
];

const initialActivity = [
  { icon: '✳', color: COLORS.purple, title: 'Social campaign generated', detail: 'AI Creative · Instagram launch', time: '2 min ago' },
  { icon: '↗', color: COLORS.cyan, title: 'New client follow-up scheduled', detail: 'AI Automation · WhatsApp', time: '18 min ago' },
  { icon: '▦', color: COLORS.blue, title: 'Project brief organized', detail: 'AI Business · Projects', time: '1 hr ago' },
];

const tabs = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'creative', label: 'Creative', icon: '✳' },
  { id: 'business', label: 'Business', icon: '▦' },
  { id: 'agents', label: 'Agents', icon: '◈' },
];

function Eyebrow({ children, style }) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>;
}

function SectionHeading({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={onAction} accessibilityRole="button">
          <Text style={styles.link}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function SuiteCard({ suite, onPress, compact = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[styles.suiteCard, compact && styles.suiteCardCompact]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${suite.title}`}
    >
      <View style={styles.suiteTop}>
        <View style={[styles.suiteIcon, { backgroundColor: `${suite.color}19` }]}>
          <Text style={[styles.suiteIconText, { color: suite.color }]}>{suite.icon}</Text>
        </View>
        <Text style={styles.chevron}>↗</Text>
      </View>
      <Text style={styles.suiteTitle}>{suite.title}</Text>
      <Text style={styles.suiteSubtitle}>{suite.subtitle}</Text>
      <View style={styles.toolList}>
        {suite.tools.map((tool, index) => (
          <Text key={tool} style={styles.toolName}>
            {tool}{index < suite.tools.length - 1 ? '  ·  ' : ''}
          </Text>
        ))}
      </View>
    </TouchableOpacity>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [brainOn, setBrainOn] = useState(true);
  const [activity, setActivity] = useState(initialActivity);
  const [notice, setNotice] = useState('');

  const startTask = (title, area) => {
    setActivity((current) => [
      { icon: '✦', color: COLORS.cyan, title, detail: `${area} · Ronix AI`, time: 'Just now' },
      ...current,
    ].slice(0, 4));
    setNotice('Your AI task is ready to configure.');
  };

  const openSuite = (id) => {
    setNotice('');
    setActiveTab(id === 'automation' ? 'agents' : id);
  };

  const renderHome = () => (
    <>
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.greeting}>Good morning</Text>
          <Text style={styles.greetingSub}>Your company, in sync.</Text>
        </View>
        <TouchableOpacity style={styles.avatar} onPress={() => setActiveTab('agents')} accessibilityRole="button" accessibilityLabel="Open your workspace">
          <Text style={styles.avatarText}>R</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.brainCard}>
        <View style={styles.brainGlow} />
        <View style={styles.brainHeader}>
          <View style={styles.brainLabelWrap}>
            <View style={styles.liveDot} />
            <Eyebrow style={styles.brainEyebrow}>CENTRAL AI BRAIN · PREVIEW</Eyebrow>
          </View>
          <Switch
            value={brainOn}
            onValueChange={setBrainOn}
            trackColor={{ false: '#344256', true: '#287B76' }}
            thumbColor={brainOn ? COLORS.cyan : '#CBD5E1'}
            accessibilityLabel="Turn the central AI brain on or off"
          />
        </View>
        <Text style={styles.brainTitle}>{brainOn ? 'Everything connected.' : 'Your AI is paused.'}</Text>
        <Text style={styles.brainDescription}>
          {brainOn ? 'One intelligent system for your whole company.' : 'Turn on the central brain to resume your AI workspace.'}
        </Text>
        <View style={styles.brainStats}>
          <View style={styles.brainStat}>
            <Text style={styles.brainStatValue}>12</Text>
            <Text style={styles.brainStatLabel}>AI agents</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.brainStat}>
            <Text style={styles.brainStatValue}>03</Text>
            <Text style={styles.brainStatLabel}>Tasks running</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.brainStat}>
            <Text style={styles.brainStatValue}>24/7</Text>
            <Text style={styles.brainStatLabel}>Always on</Text>
          </View>
        </View>
      </View>

      <SectionHeading title="Your AI workspace" action="View all" onAction={() => setActiveTab('agents')} />
      <View style={styles.suiteStack}>
        {suites.map((suite) => (
          <SuiteCard key={suite.id} suite={suite} compact onPress={() => openSuite(suite.id)} />
        ))}
      </View>

      <View style={styles.infrastructureCard}>
        <View style={styles.infrastructureTop}>
          <View>
            <Eyebrow>THE FOUNDATION</Eyebrow>
            <Text style={styles.foundationTitle}>One brain. Shared context.</Text>
          </View>
          <View style={styles.foundationIcon}><Text style={styles.foundationIconText}>◈</Text></View>
        </View>
        <Text style={styles.foundationDescription}>Your agents use company knowledge and connected tools to get work done.</Text>
        <View style={styles.foundationPills}>
          <Text style={styles.foundationPill}>RAG + MEMORY</Text>
          <Text style={styles.foundationPill}>MCP CONNECTED</Text>
          <Text style={styles.foundationPill}>DATABASE</Text>
        </View>
      </View>

      <SectionHeading title="Recent activity" action="All activity" onAction={() => setActiveTab('agents')} />
      <ActivityList activity={activity.slice(0, 3)} />
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </>
  );

  const renderCreative = () => (
    <>
      <PageIntro eyebrow="MAKE SOMETHING GREAT" title="AI Creative" description="From first spark to finished content, your creative team is always ready." color={COLORS.purple} />
      <View style={styles.featureCard}>
        <Eyebrow style={{ color: COLORS.purple }}>CREATIVE STUDIO</Eyebrow>
        <Text style={styles.featureTitle}>What are we making today?</Text>
        <Text style={styles.featureDescription}>Turn a simple idea into polished, on-brand content.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => startTask('New creative brief started', 'AI Creative')} accessibilityRole="button">
          <Text style={styles.primaryButtonText}>＋  Start a creative brief</Text>
        </TouchableOpacity>
      </View>
      <SectionHeading title="Creative tools" />
      <View style={styles.toolsGrid}>
        {suites[0].tools.map((tool, index) => <ToolCard key={tool} title={tool} icon={['▧', '✧', '▷', '◉', '♫'][index]} color={COLORS.purple} onPress={() => startTask(`${tool} workspace opened`, 'AI Creative')} />)}
      </View>
      <SectionHeading title="Latest creations" action="See all" onAction={() => setNotice('Your latest creations are up to date.')} />
      <View style={styles.emptyCard}>
        <Text style={styles.emptyIcon}>✳</Text>
        <Text style={styles.emptyTitle}>Your next great idea starts here</Text>
        <Text style={styles.emptyDescription}>Start a brief and your AI creative team will help bring it to life.</Text>
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </>
  );

  const renderBusiness = () => (
    <>
      <PageIntro eyebrow="RUN YOUR BUSINESS" title="AI Business" description="A clearer view of clients, projects, and the work that keeps your company moving." color={COLORS.blue} />
      <View style={styles.metricRow}>
        <MetricCard value="08" label="Active projects" color={COLORS.blue} />
        <MetricCard value="24" label="Open opportunities" color={COLORS.green} />
      </View>
      <View style={styles.metricRow}>
        <MetricCard value="$12.4k" label="Payments this month" color={COLORS.orange} />
        <MetricCard value="96%" label="Client satisfaction" color={COLORS.purple} />
      </View>
      <SectionHeading title="Business tools" />
      <View style={styles.toolsGrid}>
        {suites[1].tools.map((tool, index) => <ToolCard key={tool} title={tool} icon={['◎', '▤', '$', '♙', '▥'][index]} color={COLORS.blue} onPress={() => startTask(`${tool} workspace opened`, 'AI Business')} />)}
      </View>
      <SectionHeading title="Your AI team" action="Meet the agents" onAction={() => setActiveTab('agents')} />
      <View style={styles.inlineCard}>
        <View style={styles.agentStack}><Text style={styles.agentInitial}>C</Text><Text style={[styles.agentInitial, styles.agentInitialSecond]}>P</Text><Text style={[styles.agentInitial, styles.agentInitialThird]}>R</Text></View>
        <View style={styles.inlineCardCopy}><Text style={styles.inlineTitle}>Business agents at work</Text><Text style={styles.inlineSub}>Planning, clients and reporting</Text></View>
        <Text style={styles.chevron}>→</Text>
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </>
  );

  const renderAgents = () => (
    <>
      <PageIntro eyebrow="YOUR DIGITAL TEAM" title="AI Agent Manager" description="Coordinate agents, automations, memory and connected company tools in one place." color={COLORS.cyan} />
      <View style={styles.agentSummary}>
        <View style={styles.summaryIcon}><Text style={styles.summaryIconText}>◈</Text></View>
        <View style={styles.summaryCopy}><Text style={styles.summaryTitle}>12 agents ready</Text><Text style={styles.summaryDescription}>3 working now · All systems connected</Text></View>
        <View style={styles.onlineBadge}><View style={styles.liveDot} /><Text style={styles.onlineText}>DEMO</Text></View>
      </View>
      <SectionHeading title="Automation" action="See workflows" onAction={() => setNotice('Showing your latest automation workflows.')} />
      <View style={styles.workflowCard}>
        <WorkflowRow icon="◉" title="New lead follow-up" detail="WhatsApp → CRM → schedule" status="ACTIVE" />
        <View style={styles.rowSeparator} />
        <WorkflowRow icon="✉" title="Client update emails" detail="Project milestone → email" status="ACTIVE" />
        <View style={styles.rowSeparator} />
        <WorkflowRow icon="◷" title="Weekly business report" detail="Every Monday · 9:00 AM" status="PAUSED" muted />
      </View>
      <SectionHeading title="Connected intelligence" />
      <View style={styles.foundationList}>
        <FoundationRow icon="⌕" title="RAG + Memory" subtitle="Company knowledge, ready for every agent" status="Synced" />
        <View style={styles.rowSeparator} />
        <FoundationRow icon="⌘" title="MCP Connections" subtitle="Tools and services your agents can use" status="4 linked" />
        <View style={styles.rowSeparator} />
        <FoundationRow icon="▤" title="Database System" subtitle="One secure home for your company data" status="Healthy" />
      </View>
      <SectionHeading title="Agent activity" action="Refresh" onAction={() => startTask('Agent status refreshed', 'Agent Manager')} />
      <ActivityList activity={activity} />
      <TouchableOpacity style={styles.primaryButton} onPress={() => startTask('New automation created', 'AI Automation')} accessibilityRole="button">
        <Text style={styles.primaryButtonText}>＋  Create an automation</Text>
      </TouchableOpacity>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </>
  );

  const pageTitle = activeTab === 'creative' ? 'Creative studio' : activeTab === 'business' ? 'Business hub' : activeTab === 'agents' ? 'Agent manager' : 'RONIX AI';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.header}>
        <View style={styles.brandLockup}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>R</Text></View>
          <View>
            <Text style={styles.brandName}>{pageTitle}</Text>
            <Text style={styles.brandSub}>AI COMPANY OPERATING SYSTEM</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerButton} onPress={() => setActiveTab('agents')} accessibilityRole="button" accessibilityLabel="Open agent manager">
          <Text style={styles.headerButtonText}>⌘</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'home' ? renderHome() : null}
        {activeTab === 'creative' ? renderCreative() : null}
        {activeTab === 'business' ? renderBusiness() : null}
        {activeTab === 'agents' ? renderAgents() : null}
      </ScrollView>

      <View style={styles.bottomBar}>
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <TouchableOpacity key={tab.id} style={styles.tabButton} onPress={() => { setNotice(''); setActiveTab(tab.id); }} accessibilityRole="button" accessibilityState={{ selected }}>
              <Text style={[styles.tabIcon, selected && styles.tabSelected]}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, selected && styles.tabSelected]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function PageIntro({ eyebrow, title, description, color }) {
  return (
    <View style={styles.pageIntro}>
      <Eyebrow style={{ color }}>{eyebrow}</Eyebrow>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageDescription}>{description}</Text>
    </View>
  );
}

function ToolCard({ title, icon, color, onPress }) {
  return (
    <TouchableOpacity style={styles.toolCard} onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
      <View style={[styles.toolIcon, { backgroundColor: `${color}18` }]}><Text style={[styles.toolIconText, { color }]}>{icon}</Text></View>
      <Text style={styles.toolCardTitle}>{title}</Text>
      <Text style={styles.toolCardHint}>Open tool  →</Text>
    </TouchableOpacity>
  );
}

function MetricCard({ value, label, color }) {
  return (
    <View style={styles.metricCard}>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function ActivityList({ activity }) {
  return (
    <View style={styles.activityCard}>
      {activity.map((item, index) => (
        <View key={`${item.title}-${index}`} style={styles.activityRow}>
          <View style={[styles.activityIcon, { backgroundColor: `${item.color}18` }]}><Text style={[styles.activityIconText, { color: item.color }]}>{item.icon}</Text></View>
          <View style={styles.activityCopy}><Text style={styles.activityTitle}>{item.title}</Text><Text style={styles.activityDetail}>{item.detail}</Text></View>
          <Text style={styles.activityTime}>{item.time}</Text>
        </View>
      ))}
    </View>
  );
}

function WorkflowRow({ icon, title, detail, status, muted }) {
  return (
    <View style={styles.workflowRow}>
      <View style={[styles.workflowIcon, muted && styles.mutedIcon]}><Text style={[styles.workflowIconText, muted && styles.mutedText]}>{icon}</Text></View>
      <View style={styles.workflowCopy}><Text style={[styles.workflowTitle, muted && styles.mutedText]}>{title}</Text><Text style={styles.workflowDetail}>{detail}</Text></View>
      <Text style={[styles.workflowStatus, muted && styles.pausedStatus]}>{status}</Text>
    </View>
  );
}

function FoundationRow({ icon, title, subtitle, status }) {
  return (
    <View style={styles.foundationRow}>
      <View style={styles.foundationRowIcon}><Text style={styles.foundationRowIconText}>{icon}</Text></View>
      <View style={styles.foundationRowCopy}><Text style={styles.foundationRowTitle}>{title}</Text><Text style={styles.foundationRowSubtitle}>{subtitle}</Text></View>
      <Text style={styles.foundationStatus}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  header: { minHeight: 66, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#142235' },
  brandLockup: { flexDirection: 'row', alignItems: 'center' },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.cyan, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  brandMarkText: { color: COLORS.bg, fontSize: 20, fontWeight: '900', letterSpacing: -1 },
  brandName: { color: COLORS.text, fontSize: 16, fontWeight: '700', letterSpacing: 0.1 },
  brandSub: { color: COLORS.faint, fontSize: 8, fontWeight: '700', letterSpacing: 1.05, marginTop: 3 },
  headerButton: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  headerButtonText: { color: COLORS.muted, fontSize: 18, fontWeight: '600' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 28 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 19 },
  greeting: { color: COLORS.text, fontSize: 23, fontWeight: '700', letterSpacing: -0.5 },
  greetingSub: { color: COLORS.muted, fontSize: 13, marginTop: 5 },
  avatar: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#173343', borderWidth: 1, borderColor: '#285163' },
  avatarText: { color: COLORS.cyan, fontSize: 16, fontWeight: '700' },
  brainCard: { overflow: 'hidden', backgroundColor: '#102337', borderRadius: 22, borderWidth: 1, borderColor: '#214355', padding: 19, marginBottom: 27 },
  brainGlow: { position: 'absolute', top: -80, right: -42, width: 220, height: 200, borderRadius: 100, backgroundColor: '#164951', opacity: 0.42 },
  brainHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brainLabelWrap: { flexDirection: 'row', alignItems: 'center' },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.cyan, marginRight: 8 },
  eyebrow: { color: COLORS.faint, fontSize: 9, fontWeight: '800', letterSpacing: 1.25 },
  brainEyebrow: { color: '#A5C7D0' },
  brainTitle: { color: COLORS.text, fontSize: 21, fontWeight: '700', letterSpacing: -0.4, marginTop: 15 },
  brainDescription: { color: '#A4B6C8', fontSize: 12, lineHeight: 18, marginTop: 5 },
  brainStats: { flexDirection: 'row', alignItems: 'center', marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#284253' },
  brainStat: { flex: 1 },
  brainStatValue: { color: COLORS.text, fontSize: 17, fontWeight: '700' },
  brainStatLabel: { color: '#91A7B7', fontSize: 9, marginTop: 4 },
  statDivider: { height: 27, width: 1, backgroundColor: '#2C4657', marginHorizontal: 10 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginTop: 4 },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: '700', letterSpacing: -0.15 },
  link: { color: COLORS.cyan, fontSize: 11, fontWeight: '600' },
  suiteStack: { marginBottom: 21 },
  suiteCard: { backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, padding: 16, marginBottom: 11 },
  suiteCardCompact: { padding: 14, marginBottom: 9 },
  suiteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 },
  suiteIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  suiteIconText: { fontSize: 19, fontWeight: '700' },
  chevron: { color: COLORS.faint, fontSize: 15 },
  suiteTitle: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  suiteSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  toolList: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  toolName: { color: COLORS.faint, fontSize: 9, lineHeight: 15 },
  infrastructureCard: { backgroundColor: '#0D1C2B', borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginBottom: 26 },
  infrastructureTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  foundationTitle: { color: COLORS.text, fontSize: 14, fontWeight: '700', marginTop: 6 },
  foundationIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#183340', alignItems: 'center', justifyContent: 'center' },
  foundationIconText: { color: COLORS.cyan, fontSize: 18 },
  foundationDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginTop: 9 },
  foundationPills: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 13 },
  foundationPill: { color: '#9DB7C3', backgroundColor: '#132837', borderColor: '#24404E', borderWidth: 1, overflow: 'hidden', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 5, fontSize: 8, fontWeight: '700', letterSpacing: 0.45, marginRight: 6, marginBottom: 5 },
  activityCard: { borderRadius: 17, backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 13, marginBottom: 14 },
  activityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#1A293A' },
  activityIcon: { width: 33, height: 33, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  activityIconText: { fontSize: 15, fontWeight: '700' },
  activityCopy: { flex: 1, paddingRight: 5 },
  activityTitle: { color: COLORS.text, fontSize: 10, fontWeight: '600' },
  activityDetail: { color: COLORS.faint, fontSize: 9, marginTop: 4 },
  activityTime: { color: COLORS.faint, fontSize: 8 },
  notice: { color: COLORS.cyan, textAlign: 'center', fontSize: 11, marginVertical: 12 },
  bottomBar: { minHeight: 64, flexDirection: 'row', backgroundColor: '#0A1422', borderTopWidth: 1, borderTopColor: '#19283A', paddingTop: 8, paddingBottom: 5 },
  tabButton: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { color: COLORS.faint, fontSize: 17, lineHeight: 21 },
  tabLabel: { color: COLORS.faint, fontSize: 9, fontWeight: '600', marginTop: 2 },
  tabSelected: { color: COLORS.cyan },
  pageIntro: { marginBottom: 22 },
  pageTitle: { color: COLORS.text, fontSize: 27, fontWeight: '700', letterSpacing: -0.7, marginTop: 7 },
  pageDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 19, marginTop: 7 },
  featureCard: { backgroundColor: '#171B31', borderWidth: 1, borderColor: '#373050', borderRadius: 20, padding: 18, marginBottom: 24 },
  featureTitle: { color: COLORS.text, fontSize: 19, fontWeight: '700', marginTop: 12 },
  featureDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 18, marginTop: 6 },
  primaryButton: { minHeight: 45, backgroundColor: COLORS.cyan, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  primaryButtonText: { color: '#071820', fontSize: 12, fontWeight: '800' },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 22 },
  toolCard: { width: '48.2%', backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 13, marginBottom: 10 },
  toolIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  toolIconText: { fontSize: 16, fontWeight: '700' },
  toolCardTitle: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  toolCardHint: { color: COLORS.faint, fontSize: 9, marginTop: 6 },
  emptyCard: { alignItems: 'center', backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 17, paddingHorizontal: 23, paddingVertical: 25, marginBottom: 18 },
  emptyIcon: { color: COLORS.purple, fontSize: 22 },
  emptyTitle: { color: COLORS.text, fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 9 },
  emptyDescription: { color: COLORS.muted, fontSize: 10, lineHeight: 16, textAlign: 'center', marginTop: 6 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  metricCard: { width: '48.2%', minHeight: 93, justifyContent: 'center', backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, paddingHorizontal: 14 },
  metricValue: { fontSize: 21, fontWeight: '700' },
  metricLabel: { color: COLORS.muted, fontSize: 10, marginTop: 5 },
  inlineCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 14, marginBottom: 20 },
  agentStack: { flexDirection: 'row', width: 63 },
  agentInitial: { width: 28, height: 28, borderRadius: 10, overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', color: '#C8B8FF', backgroundColor: '#292442', fontSize: 11, fontWeight: '700', borderWidth: 2, borderColor: COLORS.panel },
  agentInitialSecond: { color: '#A8C5FF', backgroundColor: '#1E304B', marginLeft: -8 },
  agentInitialThird: { color: '#8BE3D1', backgroundColor: '#163A39', marginLeft: -8 },
  inlineCardCopy: { flex: 1 },
  inlineTitle: { color: COLORS.text, fontSize: 11, fontWeight: '700' },
  inlineSub: { color: COLORS.faint, fontSize: 9, marginTop: 4 },
  agentSummary: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10252D', borderColor: '#21434A', borderWidth: 1, borderRadius: 17, padding: 14, marginBottom: 25 },
  summaryIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#173A3E', alignItems: 'center', justifyContent: 'center' },
  summaryIconText: { color: COLORS.cyan, fontSize: 19 },
  summaryCopy: { flex: 1, marginLeft: 11 },
  summaryTitle: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  summaryDescription: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  onlineBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#163838', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 5 },
  onlineText: { color: COLORS.cyan, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  workflowCard: { backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 17, paddingHorizontal: 13, marginBottom: 24 },
  workflowRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  workflowIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#153A3B', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  workflowIconText: { color: COLORS.cyan, fontSize: 14 },
  mutedIcon: { backgroundColor: '#1D2836' },
  mutedText: { color: COLORS.faint },
  workflowCopy: { flex: 1 },
  workflowTitle: { color: COLORS.text, fontSize: 10, fontWeight: '700' },
  workflowDetail: { color: COLORS.faint, fontSize: 9, marginTop: 4 },
  workflowStatus: { color: COLORS.green, fontSize: 7, fontWeight: '800', letterSpacing: 0.5 },
  pausedStatus: { color: COLORS.faint },
  rowSeparator: { height: 1, backgroundColor: '#1B2A3A' },
  foundationList: { backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.border, borderRadius: 17, paddingHorizontal: 13, marginBottom: 24 },
  foundationRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  foundationRowIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#16333A', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  foundationRowIconText: { color: COLORS.cyan, fontSize: 15, fontWeight: '700' },
  foundationRowCopy: { flex: 1, paddingRight: 5 },
  foundationRowTitle: { color: COLORS.text, fontSize: 10, fontWeight: '700' },
  foundationRowSubtitle: { color: COLORS.faint, fontSize: 8, marginTop: 4 },
  foundationStatus: { color: COLORS.green, fontSize: 8, fontWeight: '600' },
});
