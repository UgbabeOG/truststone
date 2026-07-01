import React, { useState } from 'react';
import { 
  LogOut, Bell, Eye, EyeOff, ArrowUpRight, ArrowDownLeft, 
  Send, FileText, CheckCircle2, AlertCircle, TrendingUp, 
  Plus, Search, Share2, Copy, Lock, Unlock, Sliders, 
  DollarSign, X, ChevronRight, CreditCard, ArrowLeft, RefreshCw,
  ShieldCheck, MapPin, Calendar, Hash, Clock
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, BarChart, Bar 
} from 'recharts';
import { Transaction, Contact, Bill, CardState, UserState } from '../types';
import { 
  INITIAL_TRANSACTIONS, INITIAL_CONTACTS, INITIAL_BILLS,
  CHART_DATA_7D, CHART_DATA_30D, CHART_DATA_YTD 
} from '../demoData';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardViewProps {
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
  onLogout: () => void;
}

export default function DashboardView({ user, setUser, onLogout }: DashboardViewProps) {
  // Application local reactive states
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [contacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [bills, setBills] = useState<Bill[]>(INITIAL_BILLS);
  
  const [cardState, setCardState] = useState<CardState>({
    isLocked: false,
    limit: 2500,
    showDetails: false,
  });

  const [showBalance, setShowBalance] = useState(true);
  const [copiedText, setCopiedText] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [txFilter, setTxFilter] = useState<'All' | 'Income' | 'Expense'>('All');
  const [chartTab, setChartTab] = useState<'7D' | '30D' | 'YTD'>('30D');

  // Modal active states
  const [activeModal, setActiveModal] = useState<'transfer' | 'payBills' | 'request' | 'receipt' | 'notifications' | null>(null);
  
  // Modal auxiliary state details
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [transferMemo, setTransferMemo] = useState('');
  const [transferSuccess, setTransferSuccess] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferSource, setTransferSource] = useState<'checking' | 'savings'>('checking');

  // Custom receiver states
  const [isCustomRecipient, setIsCustomRecipient] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customAccount, setCustomAccount] = useState('');
  const [customRouting, setCustomRouting] = useState('');
  const [customBank, setCustomBank] = useState('');

  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [billSuccess, setBillSuccess] = useState(false);

  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Trigger copied visual feedback
  const handleCopyAccount = () => {
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Quick Action: Transfer Money
  const executeTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(transferAmount);

    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Please enter a valid transfer amount.');
      return;
    }

    const availableBalance = transferSource === 'checking' ? user.checkingBalance : user.savingsBalance;
    if (amountNum > availableBalance) {
      alert(`Insufficient funds in your ${transferSource} account for this transfer.`);
      return;
    }

    if (!isCustomRecipient && !selectedContact) {
      alert('Please select an authorized contact.');
      return;
    }

    if (isCustomRecipient && (!customName.trim() || !customAccount.trim())) {
      alert('Please specify recipient Name and Account Number.');
      return;
    }

    if (cardState.isLocked) {
      alert('Your accounts and card lines are currently locked. Unlock your card to perform transfers.');
      return;
    }

    if (amountNum > cardState.limit) {
      alert(`This transfer exceeds your current card spending limit of $${cardState.limit.toLocaleString()}. Adjust your slider to continue.`);
      return;
    }

    // Set wait state for 2 seconds
    setIsTransferring(true);

    setTimeout(() => {
      // Deduct from appropriate balance
      if (transferSource === 'checking') {
        const newChecking = user.checkingBalance - amountNum;
        setUser(prev => ({
          ...prev,
          checkingBalance: newChecking,
          balance: newChecking + prev.savingsBalance
        }));
      } else {
        const newSavings = user.savingsBalance - amountNum;
        setUser(prev => ({
          ...prev,
          savingsBalance: newSavings,
          balance: prev.checkingBalance + newSavings
        }));
      }

      const recipientName = isCustomRecipient ? customName : selectedContact!.name;
      const recipientAccountNum = isCustomRecipient 
        ? `Acct: * ${customAccount.slice(-4) || 'Custom'}` 
        : selectedContact!.accountNumber;

      // Append transfer to transaction history
      const newTx: Transaction = {
        id: `tx-custom-${Date.now()}`,
        title: `Sent to ${recipientName}`,
        subtitle: `${transferMemo || 'Digital instant transfer'} (${recipientAccountNum}) (from ${transferSource === 'checking' ? 'Checking' : 'Savings'})`,
        amount: -amountNum,
        category: 'Transfer',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'Completed',
        referenceNumber: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
      };

      setTransactions(prev => [newTx, ...prev]);
      setIsTransferring(false);
      setTransferSuccess(true);

      setTimeout(() => {
        setTransferSuccess(false);
        setTransferAmount('');
        setTransferMemo('');
        setSelectedContact(null);
        setIsCustomRecipient(false);
        setCustomName('');
        setCustomAccount('');
        setCustomRouting('');
        setCustomBank('');
        setActiveModal(null);
      }, 1500);
    }, 2000);
  };

  // Quick Action: Pay Bill
  const executeBillPayment = (bill: Bill) => {
    if (bill.isPaid) return;
    
    if (bill.amount > user.checkingBalance) {
      alert('Insufficient funds in checking account to pay this utility bill.');
      return;
    }

    if (cardState.isLocked) {
      alert('Accounts are locked. Please unlock to clear outstanding bills.');
      return;
    }

    // Deduct checking balance
    const newChecking = user.checkingBalance - bill.amount;
    setUser(prev => ({ 
      ...prev, 
      checkingBalance: newChecking,
      balance: newChecking + prev.savingsBalance 
    }));

    // Mark bill as paid
    setBills(prev => prev.map(b => b.id === bill.id ? { ...b, isPaid: true } : b));

    // Append to transactions
    const newTx: Transaction = {
      id: `tx-bill-${Date.now()}`,
      title: `Bill Paid: ${bill.name}`,
      subtitle: `${bill.category} Service Code #${Math.floor(1000 + Math.random() * 9000)}`,
      amount: -bill.amount,
      category: 'Utilities',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Completed',
      referenceNumber: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };

    setTransactions(prev => [newTx, ...prev]);
    setSelectedBill(bill);
    setBillSuccess(true);

    setTimeout(() => {
      setBillSuccess(false);
      setSelectedBill(null);
      setActiveModal(null);
    }, 1500);
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tx.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (txFilter === 'All') return matchesSearch;
    if (txFilter === 'Income') return matchesSearch && tx.amount > 0;
    if (txFilter === 'Expense') return matchesSearch && tx.amount < 0;
    return matchesSearch;
  });

  // Pick chart data based on selected tab
  const getChartData = () => {
    switch (chartTab) {
      case '7D': return CHART_DATA_7D;
      case 'YTD': return CHART_DATA_YTD;
      default: return CHART_DATA_30D;
    }
  };

  // Formatted user avatar & credit card mockups
  const userAvatarSrc = '/src/assets/images/alex_morgan_avatar_1782901543827.jpg';
  const cardMockupSrc = '/src/assets/images/credit_card_mockup_1782901530817.jpg';

  return (
    <div className="flex-1 flex flex-col bg-slate-50 text-slate-950 overflow-y-auto scrollbar-none pb-8">
      {/* 1. Bento Dashboard Wrapper */}
      <div className="max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8 space-y-6 flex-1 flex flex-col">
        
        {/* WIDGET A: Welcome & Security Header Tile */}
        <div className="bg-white rounded-[2rem] border border-slate-200/80 p-4 shadow-xs flex justify-between items-center relative overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-lg pointer-events-none" />
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="relative group cursor-pointer" onClick={() => setActiveModal('notifications')}>
              <img 
                src={userAvatarSrc} 
                alt="Alex Morgan Avatar" 
                className="w-11 h-11 rounded-full border-2 border-blue-900 object-cover shadow-sm transition-transform hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full animate-pulse" />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Secure Account Access</p>
              <h3 className="text-sm font-extrabold tracking-tight text-slate-900">{user.name}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2 relative z-10">
            <button 
              onClick={() => setActiveModal('notifications')}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 transition rounded-xl relative border border-slate-200 cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full" />
            </button>

            <button 
              onClick={onLogout}
              className="p-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 transition rounded-xl border border-slate-200 cursor-pointer"
              title="Secure Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Bento Grid Layout - Takes the whole page on desktop/tablet nicely */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* LEFT & CENTER COLUMN (Checking & Savings + Cash Flow + Quick Send) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* WIDGET B: Checking & Savings Portfolios (Hero Bento Tile) */}
            <div className="bg-slate-900 text-white rounded-[2rem] p-6 relative overflow-hidden shadow-xl border border-slate-800">
              {/* Bento-style accent blur & branding lines */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Subtitle & Copier */}
              <div className="flex justify-between items-center text-slate-400 text-[10px] uppercase tracking-widest relative z-10">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 bg-blue-400 rounded-full" />
                  <span>TrustStone Portfolios</span>
                  <button 
                    onClick={() => setShowBalance(!showBalance)}
                    className="text-slate-400 hover:text-white transition cursor-pointer"
                    title={showBalance ? "Hide Balance" : "Show Balance"}
                  >
                    {showBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <span className="text-emerald-400 font-semibold uppercase tracking-wider text-[9px]">Member FDIC</span>
              </div>

              {/* Big Balance & Trend Pill */}
              <div className="mt-4 flex items-center justify-between relative z-10">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold block mb-0.5">Combined Reserves</span>
                  <div className="flex items-baseline">
                    <span className="text-xl font-bold text-blue-400 mr-1">$</span>
                    <span className="text-3xl font-black tracking-tight text-white font-sans">
                      {showBalance ? user.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '••••••'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-emerald-500/15 text-emerald-400 rounded-full px-2.5 py-1 text-[10px] font-bold border border-emerald-500/20">
                  <ArrowDownLeft className="w-3 h-3 rotate-180" />
                  <span>+3.2% APY Growth</span>
                </div>
              </div>

              {/* Accounts Grid (Checking & Savings) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 relative z-10">
                {/* Checking Account sub-card */}
                <div className="bg-slate-950/45 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700/80 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400">Checking Account</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[9px] font-mono text-slate-300 font-bold">{user.accountNumber}</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(user.accountNumber);
                            handleCopyAccount();
                          }}
                          className="text-slate-500 hover:text-slate-300 transition cursor-pointer"
                          title="Copy Checking Route"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <span className="text-[9px] font-extrabold bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded-md">Checking</span>
                  </div>
                  <div className="mt-4">
                    <span className="text-[10px] text-slate-400">Available Funds</span>
                    <p className="text-lg font-bold font-sans tracking-tight text-white mt-0.5">
                      {showBalance ? `$${user.checkingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
                    </p>
                  </div>
                </div>

                {/* Savings Account sub-card */}
                <div className="bg-slate-950/45 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700/80 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400">Savings Account</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[9px] font-mono text-slate-300 font-bold">{user.savingsAccountNumber}</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(user.savingsAccountNumber);
                            handleCopyAccount();
                          }}
                          className="text-slate-500 hover:text-slate-300 transition cursor-pointer"
                          title="Copy Savings Route"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <span className="text-[8px] font-extrabold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span>Savings</span>
                      <span className="text-[7px] text-emerald-300 bg-emerald-500/20 px-1 py-0.2 rounded font-black">4.85% APY</span>
                    </span>
                  </div>
                  <div className="mt-4">
                    <span className="text-[10px] text-slate-400">Yield Earnings</span>
                    <p className="text-lg font-bold font-sans tracking-tight text-white mt-0.5">
                      {showBalance ? `$${user.savingsBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Limit row */}
              <div className="mt-4 text-[9px] text-slate-500 font-medium flex justify-between relative z-10">
                <span>Daily Transfer limit: <strong className="text-slate-300 font-semibold">$50,000</strong></span>
                <span>{copiedText ? <span className="text-blue-400 font-bold animate-pulse">Account Number Copied</span> : "Secured by zero-liability warranty"}</span>
              </div>

              {/* Divider */}
              <div className="my-5 border-t border-slate-800/80 relative z-10" />

              {/* Integrated Quick Actions Grid (Inside Bento Hero Tile) */}
              <div className="grid grid-cols-3 gap-3 relative z-10">
                <button 
                  onClick={() => {
                    setTransferSource('checking');
                    setActiveModal('transfer');
                  }}
                  className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 transition-all active:scale-[0.97] group cursor-pointer shadow-sm"
                >
                  <Send className="w-4 h-4 text-white mb-1 group-hover:translate-x-0.5 transition-transform" />
                  <span className="text-[9px] font-bold tracking-tight text-white">Transfer</span>
                </button>

                <button 
                  onClick={() => setActiveModal('payBills')}
                  className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-750 transition-all active:scale-[0.97] group cursor-pointer border border-slate-700/60"
                >
                  <FileText className="w-4 h-4 text-slate-300 mb-1 group-hover:scale-105 transition-transform" />
                  <span className="text-[9px] font-bold tracking-tight text-slate-200">Pay Bills</span>
                </button>

                <button 
                  onClick={() => setActiveModal('request')}
                  className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-750 transition-all active:scale-[0.97] group cursor-pointer border border-slate-700/60"
                >
                  <Plus className="w-4 h-4 text-slate-300 mb-1 group-hover:rotate-90 transition-transform" />
                  <span className="text-[9px] font-bold tracking-tight text-slate-200">Request</span>
                </button>
              </div>
            </div>

            {/* WIDGET D: Cash Flow Analyzer Bento Brick */}
            <div className="bg-white rounded-[2rem] border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Cash Flow Analyzer</h4>
                  <p className="text-[9px] text-slate-400">Deposits vs debits velocity</p>
                </div>
                
                {/* Beautiful Bento Pill Switches */}
                <div className="flex bg-slate-100 rounded-lg p-0.5 text-[9px] font-bold border border-slate-200/40">
                  {(['7D', '30D', 'YTD'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setChartTab(tab)}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${chartTab === tab ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-950'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full" style={{ height: 155 }}>
                <ResponsiveContainer width="100%" height="100%">
                  {chartTab === '7D' ? (
                    <BarChart data={getChartData()} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }}
                        labelStyle={{ fontWeight: 'bold', color: '#38bdf8' }}
                      />
                      <Bar dataKey="income" fill="#2563eb" name="Deposits" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="expenses" fill="#f87171" name="Debits" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  ) : (
                    <AreaChart data={getChartData()} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f87171" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }}
                        labelStyle={{ fontWeight: 'bold', color: '#38bdf8' }}
                      />
                      <Area type="monotone" dataKey="income" stroke="#2563eb" fillOpacity={1} fill="url(#colorIncome)" name="Deposits" strokeWidth={1.5} />
                      <Area type="monotone" dataKey="expenses" stroke="#f87171" fillOpacity={1} fill="url(#colorExpense)" name="Debits" strokeWidth={1.5} />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>

              <div className="flex justify-center gap-4 pt-2 border-t border-slate-100 text-[9px] font-bold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                  <span className="text-slate-500 font-medium">Deposits</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-red-400 rounded-full" />
                  <span className="text-slate-500 font-medium">Debits</span>
                </div>
              </div>
            </div>

            {/* WIDGET E: Quick Send Slide Bar (Bento style) */}
            <div className="bg-white rounded-[2rem] border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Quick Send</h4>
                <span className="text-[9px] text-slate-400">One-tap authorization</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                {contacts.map(contact => (
                  <button
                    key={contact.id}
                    onClick={() => {
                      setSelectedContact(contact);
                      setActiveModal('transfer');
                    }}
                    className="flex flex-col items-center gap-1.5 text-center shrink-0 group active:scale-95 transition cursor-pointer animate-none"
                  >
                    <div className="relative">
                      <img 
                        src={contact.avatar} 
                        alt={contact.name} 
                        className="w-11 h-11 rounded-full border border-slate-200 group-hover:border-blue-900 transition object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-blue-900 text-white rounded-full flex items-center justify-center text-[8px] font-bold border border-white">
                        +
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-600 group-hover:text-blue-900 transition max-w-[52px] truncate leading-tight">
                      {contact.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN (Platinum Card + Transaction Ledger) */}
          <div className="space-y-6">
            
            {/* WIDGET C: Platinum Card Bento Brick */}
            <div className="bg-white rounded-[2rem] border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">My Platinum Card</h4>
                  <p className="text-[9px] text-slate-400">Tap to flip & show details</p>
                </div>
                <button 
                  onClick={() => setCardState(prev => ({ ...prev, showDetails: !prev.showDetails }))}
                  className="text-[9px] text-blue-900 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  {cardState.showDetails ? 'Hide details' : 'Secure Details'}
                </button>
              </div>

              {/* Outer Perspective Wrapper */}
              <div className="perspective-1000 w-full relative">
                {/* Card Body */}
                <motion.div 
                  onClick={() => setCardState(prev => ({ ...prev, showDetails: !prev.showDetails }))}
                  animate={{ rotateY: cardState.showDetails ? 180 : 0 }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                  className={`w-full aspect-[1.58/1] rounded-2xl cursor-pointer relative shadow-md transform-style-3d preserve-3d overflow-hidden ${cardState.isLocked ? 'grayscale opacity-75' : ''}`}
                >
                  {/* FRONT FACE */}
                  <div className="absolute inset-0 backface-hidden flex flex-col justify-between p-4 bg-slate-900 text-white z-10">
                    <img 
                      src={cardMockupSrc} 
                      alt="Platinum Card" 
                      className="absolute inset-0 w-full h-full object-cover rounded-2xl pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-blue-950/25 mix-blend-overlay rounded-2xl" />

                    <div className="flex justify-between items-start relative z-10">
                      <span className="text-[9px] font-bold text-blue-200 tracking-widest uppercase">Platinum Wealth</span>
                      <div className="w-7 h-5 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-md border border-amber-300/30 flex items-center justify-center p-0.5 shadow-sm">
                        <div className="w-full h-full bg-slate-950/30 rounded flex flex-col gap-0.5" />
                      </div>
                    </div>

                    <div className="mt-auto relative z-10">
                      <div className="font-mono text-sm tracking-widest text-white drop-shadow font-bold">
                        •••• •••• •••• 4892
                      </div>
                      <div className="flex justify-between items-end mt-1.5 text-slate-300">
                        <div>
                          <p className="text-[8px] uppercase tracking-wider text-slate-400">Card Holder</p>
                          <p className="text-[9px] font-semibold tracking-tight text-white">{user.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[8px] uppercase tracking-wider text-slate-400">Expires</p>
                          <p className="text-[9px] font-semibold tracking-tight text-white">09/31</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div className="absolute inset-0 backface-hidden [transform:rotateY(180deg)] flex flex-col justify-between bg-slate-900 text-white p-4">
                    <div className="h-6.5 bg-slate-950 -mx-4 mt-2" />
                    <div className="bg-slate-800 p-2 rounded-lg flex justify-between items-center border border-slate-700/50 mt-1">
                      <div className="text-[8px] font-mono text-slate-400">4000 1234 5678 4892</div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] text-slate-400 uppercase tracking-widest">CVV</span>
                        <span className="bg-amber-400 text-slate-950 font-bold px-1.5 py-0.5 rounded text-[9px] font-mono">012</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-[8px] text-slate-400 mt-auto">
                      <span>Authorized Signature</span>
                      <span className="font-bold text-slate-300">TrustStone</span>
                    </div>
                  </div>
                </motion.div>

                {/* Locked Overlay */}
                {cardState.isLocked && (
                  <div className="absolute inset-0 bg-slate-950/85 rounded-2xl flex flex-col items-center justify-center p-4 text-center z-30 pointer-events-none">
                    <Lock className="w-8 h-8 text-red-400 animate-pulse mb-1.5" />
                    <h5 className="text-xs font-bold text-white">Card Frozen</h5>
                    <p className="text-[9px] text-slate-400">Outbound authorization is deactivated.</p>
                  </div>
                )}
              </div>

              {/* Spend limits box */}
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-3 space-y-3">
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => setCardState(prev => ({ ...prev, isLocked: !prev.isLocked }))}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                      cardState.isLocked 
                        ? 'bg-red-50 text-red-600 border border-red-200' 
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {cardState.isLocked ? (
                      <>
                        <Lock className="w-3 h-3" /> Locked
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" /> Active
                      </>
                    )}
                  </button>

                  <span className="text-[9px] text-slate-500 flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-slate-400" />
                    Limit: <strong className="text-slate-800">${cardState.limit.toLocaleString()}</strong>
                  </span>
                </div>

                <div className="space-y-1">
                  <input 
                    type="range" 
                    min="500" 
                    max="10000" 
                    step="500"
                    value={cardState.limit}
                    onChange={(e) => setCardState(prev => ({ ...prev, limit: parseInt(e.target.value) }))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-900"
                  />
                  <div className="flex justify-between text-[8px] text-slate-400">
                    <span>$500 Min</span>
                    <span>$10,000 Max</span>
                  </div>
                </div>
              </div>
            </div>

            {/* WIDGET F: Transaction Ledger Bento Box */}
            <div className="bg-white rounded-[2rem] border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div>
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Transaction Ledger</h4>
                <p className="text-[9px] text-slate-400">{filteredTransactions.length} secure deposits & debits logged</p>
              </div>

              {/* Search and Filters inside card */}
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Filter ledger entries..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 text-[10px] py-1.5 pl-8 pr-3 rounded-lg outline-none focus:border-blue-900 focus:bg-white transition"
                  />
                </div>

                <div className="flex bg-slate-100 rounded-lg p-0.5 text-[9px] font-bold border border-slate-200/30">
                  {(['All', 'Income', 'Expense'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setTxFilter(f)}
                      className={`flex-1 py-1 rounded-md transition cursor-pointer text-center ${txFilter === f ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transactions Stack */}
              <div className="space-y-1.5">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.slice(0, 8).map(tx => {
                    const isIncome = tx.amount > 0;
                    return (
                      <div 
                        key={tx.id}
                        onClick={() => {
                          setSelectedTx(tx);
                          setActiveModal('receipt');
                        }}
                        className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100/75 border border-slate-150/50 rounded-xl transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`p-1.5 rounded-lg shrink-0 ${isIncome ? 'bg-blue-50 text-blue-900' : 'bg-red-50 text-red-700'}`}>
                            {isIncome ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-[10px] font-bold text-slate-900 truncate leading-tight">{tx.title}</h5>
                            <span className="text-[8px] text-slate-400 font-mono tracking-tight">{tx.category} • {tx.date}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`text-[10px] font-black font-mono ${isIncome ? 'text-blue-900' : 'text-red-600'}`}>
                            {isIncome ? '+' : '-'}${Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                          <span className="block text-[7px] text-slate-400 uppercase tracking-widest font-bold">{tx.status}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                    <AlertCircle className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                    <p className="text-[10px] text-slate-500 font-bold">No records found.</p>
                    <p className="text-[8px] text-slate-400">Try adjusting your ledger query filter.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Dynamic TrustStone Footer */}
        <footer className="mt-8 pt-6 border-t border-slate-200/60 text-slate-400 text-[10px] flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="text-slate-800 font-extrabold tracking-tight">TrustStone</span>
            <span>Wealth Management © 2026. Member FDIC.</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[9px] text-slate-400">
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              AES-256 Encrypted Connection
            </span>
            <span>Route: * 4892</span>
            <span>MFA Token Active</span>
          </div>
        </footer>

      </div>

      {/* 8. MODAL SHEET DRAWERS (ANIMATED OVERLAYS) */}
      <AnimatePresence>
        {activeModal && (
          <div className="absolute inset-0 z-50">
            {/* Modal Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Modal Sheet container (Slide Up from Bottom) */}
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 max-h-[85%] bg-white rounded-t-[28px] shadow-2xl flex flex-col overflow-hidden text-slate-900 border-t border-slate-200/50"
            >
              {/* Header handler */}
              <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 shrink-0" />

              <div className="p-5 flex-1 overflow-y-auto">
                {/* MODAL 1: TRANSFER MONEY */}
                {activeModal === 'transfer' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Send className="w-4 h-4 text-blue-900" />
                        Transfer Authorized Funds
                      </h3>
                      <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 transition">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {isTransferring ? (
                      <div className="py-12 text-center space-y-4">
                        <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                          <div className="absolute inset-0 border-4 border-slate-100 rounded-full" />
                          <div className="absolute inset-0 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">Authorizing Secure Transfer...</h4>
                        <p className="text-xs text-slate-500 font-mono">Verifying secure ledger handshake with FDIC node...</p>
                      </div>
                    ) : transferSuccess ? (
                      <div className="py-8 text-center space-y-3">
                        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-blue-900 shadow-inner">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">Transfer Securely Initiated</h4>
                        <p className="text-xs text-slate-500">Funds are rolling out into the recipient account.</p>
                      </div>
                    ) : (
                      <form onSubmit={executeTransfer} className="space-y-4">
                        {/* Source Account Selector */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Select Source Account</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setTransferSource('checking')}
                              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                                transferSource === 'checking' 
                                  ? 'border-blue-900 bg-blue-50/40 text-blue-950' 
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              <span className="text-[9px] font-bold uppercase tracking-wider">Checking Portfolio</span>
                              <span className="text-xs font-black font-mono mt-1">
                                ${user.checkingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setTransferSource('savings')}
                              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                                transferSource === 'savings' 
                                  ? 'border-blue-900 bg-blue-50/40 text-blue-950' 
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              <span className="text-[9px] font-bold uppercase tracking-wider">Savings Portfolio</span>
                              <span className="text-xs font-black font-mono mt-1">
                                ${user.savingsBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Selected Recipient */}
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Destination Recipient Type</span>
                            <div className="flex bg-slate-100 rounded-lg p-0.5 text-[9px] font-bold border border-slate-200/40">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCustomRecipient(false);
                                  setSelectedContact(null);
                                }}
                                className={`flex-1 py-1.5 rounded-md transition cursor-pointer text-center ${!isCustomRecipient ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                              >
                                Authorized Contacts
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCustomRecipient(true);
                                  setSelectedContact(null);
                                }}
                                className={`flex-1 py-1.5 rounded-md transition cursor-pointer text-center ${isCustomRecipient ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                              >
                                Custom Receiver Account
                              </button>
                            </div>
                          </div>

                          {isCustomRecipient ? (
                            <div className="space-y-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 animate-none">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Recipient Name</label>
                                <input
                                  type="text"
                                  placeholder="e.g. John Doe"
                                  value={customName}
                                  onChange={(e) => setCustomName(e.target.value)}
                                  className="w-full bg-white border border-slate-200 text-xs py-2 px-3 rounded-lg outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Account Number</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 1234567890"
                                    value={customAccount}
                                    onChange={(e) => setCustomAccount(e.target.value)}
                                    className="w-full bg-white border border-slate-200 text-xs py-2 px-3 rounded-lg outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900 font-mono"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Routing Transit (RTN)</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 021000021"
                                    value={customRouting}
                                    onChange={(e) => setCustomRouting(e.target.value)}
                                    className="w-full bg-white border border-slate-200 text-xs py-2 px-3 rounded-lg outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900 font-mono"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Receiving Bank Name</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Chase Bank, Fidelity"
                                  value={customBank}
                                  onChange={(e) => setCustomBank(e.target.value)}
                                  className="w-full bg-white border border-slate-200 text-xs py-2 px-3 rounded-lg outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              {selectedContact ? (
                                <div className="flex items-center justify-between p-2.5 bg-blue-50/50 border border-blue-100 rounded-xl">
                                  <div className="flex items-center gap-2.5">
                                    <img src={selectedContact.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                                    <div>
                                      <h5 className="text-[11px] font-bold text-blue-950">{selectedContact.name}</h5>
                                      <span className="text-[9px] text-blue-600 font-mono">{selectedContact.accountNumber}</span>
                                    </div>
                                  </div>
                                  <button 
                                    type="button" 
                                    onClick={() => setSelectedContact(null)}
                                    className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                                  >
                                    Change
                                  </button>
                                </div>
                              ) : (
                                <div className="grid grid-cols-4 gap-2">
                                  {contacts.map(c => (
                                    <button
                                      key={c.id}
                                      type="button"
                                      onClick={() => setSelectedContact(c)}
                                      className="p-2 border border-slate-100 hover:border-blue-900 rounded-xl text-center flex flex-col items-center gap-1 transition cursor-pointer bg-slate-50 hover:bg-white"
                                    >
                                      <img src={c.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                                      <span className="text-[9px] font-bold truncate w-full text-slate-700">{c.name.split(' ')[0]}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Amount */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Amount to Send</span>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">$</span>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={transferAmount}
                              onChange={(e) => setTransferAmount(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 text-sm py-3.5 pl-7 pr-4 rounded-xl outline-none focus:bg-white focus:border-blue-900 font-semibold"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">USD</span>
                          </div>
                          <span className="text-[9px] text-slate-500 block">
                            Available in selected source: <strong>${(transferSource === 'checking' ? user.checkingBalance : user.savingsBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                          </span>
                        </div>

                        {/* Memo */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Reference Memo (Optional)</span>
                          <input
                            type="text"
                            placeholder="e.g. Dinner, rent deposit"
                            value={transferMemo}
                            onChange={(e) => setTransferMemo(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-xs py-2.5 px-3 rounded-xl outline-none focus:bg-white focus:border-blue-900"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl text-xs transition active:scale-[0.98] shadow-md cursor-pointer"
                        >
                          Execute Vault Transfer
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* MODAL 2: PAY BILLS */}
                {activeModal === 'payBills' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-900" />
                        Clear Outstanding Invoices
                      </h3>
                      <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 transition">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {billSuccess && selectedBill ? (
                      <div className="py-8 text-center space-y-3">
                        <div className="w-14 h-14 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">{selectedBill.name} Settled</h4>
                        <p className="text-xs text-slate-500">Invoice paid in full. Receipt added to your ledger.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-[11px] text-slate-500">Select any active bill or debit request issued to your account details:</p>
                        <div className="space-y-2">
                          {bills.map(bill => (
                            <div 
                              key={bill.id} 
                              className={`flex items-center justify-between p-3 border rounded-xl transition ${
                                bill.isPaid ? 'bg-slate-50/60 border-slate-100 opacity-60' : 'bg-white border-slate-200 shadow-sm'
                              }`}
                            >
                              <div>
                                <h5 className="text-[11px] font-bold text-slate-900">{bill.name}</h5>
                                <span className="text-[9px] text-slate-500">Due date: {bill.dueDate} • {bill.category}</span>
                              </div>
                              
                              <div className="text-right flex items-center gap-2.5">
                                <span className="text-[11px] font-extrabold font-mono text-slate-900">
                                  ${bill.amount.toFixed(2)}
                                </span>
                                {bill.isPaid ? (
                                  <span className="text-[9px] text-slate-400 font-bold bg-slate-200 px-2 py-0.5 rounded-md">Paid</span>
                                ) : (
                                  <button
                                    onClick={() => executeBillPayment(bill)}
                                    className="bg-blue-900 hover:bg-blue-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer shadow-sm"
                                  >
                                    Pay Now
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* MODAL 3: REQUEST MONEY */}
                {activeModal === 'request' && (
                  <div className="space-y-4 text-center py-2">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 text-left">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-emerald-700" />
                        Generate Payment Request
                      </h3>
                      <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 transition">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Share your secure account QR with any validated FDIC banking platform. Receives instant deposits.
                    </p>

                    {/* QR Code Graphic Mockup */}
                    <div className="w-40 h-40 bg-slate-900 rounded-2xl mx-auto flex flex-col items-center justify-center p-3.5 border-4 border-slate-800 shadow-lg relative overflow-hidden">
                      {/* Fake QR Dots using styled flex grids */}
                      <div className="w-full h-full bg-white rounded-lg flex flex-col justify-between p-2">
                        <div className="flex justify-between">
                          <div className="w-7 h-7 bg-slate-950 border-4 border-white outline outline-2 outline-slate-950 rounded-sm" />
                          <div className="w-7 h-7 bg-slate-950 border-4 border-white outline outline-2 outline-slate-950 rounded-sm" />
                        </div>
                        <div className="flex justify-center p-1 font-extrabold text-blue-900 text-xs">
                          TS
                        </div>
                        <div className="flex justify-between">
                          <div className="w-7 h-7 bg-slate-950 border-4 border-white outline outline-2 outline-slate-950 rounded-sm" />
                          <div className="w-7 h-7 bg-slate-950/20 rounded-full flex items-center justify-center">
                            <div className="w-3.5 h-3.5 bg-slate-950 rounded-sm" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-bold">Secure Request Link</span>
                      <span className="text-[10px] font-mono font-semibold text-blue-900">truststone.bank/req/alex.morgan</span>
                    </div>

                    <button
                      onClick={() => {
                        alert('Link copied to system clipboard.');
                        setActiveModal(null);
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                      Copy Instant Request Link
                    </button>
                  </div>
                )}

                {/* MODAL 4: TRANSACTION RECEIPT */}
                {activeModal === 'receipt' && selectedTx && (
                  <div className="space-y-5">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-blue-900" />
                        Transaction Statement Details
                      </h3>
                      <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 transition cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Receipt Visual layout */}
                    <div className="border border-slate-200/80 rounded-2xl p-4.5 space-y-4 bg-slate-50 relative overflow-hidden">
                      <div className="text-center pb-4 border-b border-slate-200">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Transaction Amount</p>
                        <div className="text-2xl font-black font-mono text-slate-950 mt-1">
                          {selectedTx.amount > 0 ? '+' : '-'}${Math.abs(selectedTx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="flex items-center justify-center gap-1.5 mt-2">
                          <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            selectedTx.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                            {selectedTx.status}
                          </span>
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="space-y-3.5 py-1">
                        <div className="flex items-start justify-between text-xs">
                          <span className="text-slate-400 font-medium">Merchant / Title</span>
                          <span className="font-extrabold text-slate-900 text-right max-w-[65%] truncate">{selectedTx.title}</span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Hash className="w-3.5 h-3.5 text-slate-400" />
                            Transaction ID
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900 bg-slate-200/60 px-1.5 py-0.5 rounded text-[10px]">
                              {selectedTx.id}
                            </span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(selectedTx.id);
                                alert('Transaction ID copied!');
                              }}
                              className="text-[10px] text-blue-900 hover:underline font-bold"
                            >
                              Copy
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Transaction Date
                          </span>
                          <span className="font-medium text-slate-800">{selectedTx.date}</span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Recorded Time
                          </span>
                          <span className="font-mono font-semibold text-slate-700">{selectedTx.time}</span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            Merchant Location
                          </span>
                          <span className="font-semibold text-slate-800 text-right max-w-[60%] truncate">
                            {selectedTx.merchantLocation || "Online / TrustStone SEC"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium">Ledger Category</span>
                          <span className="font-bold text-slate-900 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider">
                            {selectedTx.category}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium">Reference Code</span>
                          <span className="font-mono font-bold text-slate-900">{selectedTx.referenceNumber}</span>
                        </div>
                      </div>

                      {/* Mock Interactive Merchant Location Map */}
                      <div className="space-y-1.5 pt-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Geographic Location Map</span>
                        <div className="relative h-24 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                          {/* Map Grid Grid lines effect */}
                          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:14px_14px] opacity-35" />
                          
                          {/* Radial Glowing Radar */}
                          <div className="absolute w-20 h-20 bg-blue-500/10 rounded-full animate-ping scale-150" />
                          <div className="absolute w-12 h-12 bg-blue-500/15 rounded-full animate-pulse" />
                          
                          {/* Glowing Anchor Marker */}
                          <div className="relative z-10 flex flex-col items-center gap-1">
                            <div className="bg-blue-900 border border-blue-400/50 p-1.5 rounded-full shadow-lg flex items-center justify-center animate-bounce">
                              <MapPin className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <span className="text-[8px] font-mono font-extrabold text-blue-300 bg-slate-950/90 px-1.5 py-0.5 rounded-md border border-blue-900/30">
                              {selectedTx.merchantLocation || "Online Sec Enclave"}
                            </span>
                          </div>

                          {/* Map status overlay */}
                          <div className="absolute bottom-1 right-2 text-[7px] font-mono font-bold text-slate-500 tracking-widest uppercase">
                            GPS SECURE CONNECTED
                          </div>
                        </div>
                      </div>

                      <div className="text-center pt-2 text-[9px] text-slate-400 font-mono">
                        Secured & Verified via TrustStone Quantum Enclave
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          alert('Statement downloaded successfully to your device.');
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer shadow-sm"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF Statement
                      </button>
                      <button
                        onClick={() => {
                          alert('Statement sharing link copied.');
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer shadow-sm"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Share Statement
                      </button>
                    </div>
                  </div>
                )}

                {/* MODAL 5: NOTIFICATIONS */}
                {activeModal === 'notifications' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-slate-700" />
                        Security Guard & Notifications
                      </h3>
                      <button onClick={() => setActiveModal(null)} className="p-1 text-slate-400 hover:text-slate-600 transition">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2.5">
                        <CheckCircle2 className="w-4.5 h-4.5 text-blue-900 shrink-0 mt-0.5" />
                        <div>
                          <h5 className="text-[10px] font-bold text-blue-950">Security Scan Successful</h5>
                          <p className="text-[9px] text-blue-800 mt-0.5 leading-relaxed">
                            FaceID verified successfully. Secure enclave storage validated against host hardware.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex gap-2.5">
                        <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <h5 className="text-[10px] font-bold text-amber-950">High Interest Yield Activated</h5>
                          <p className="text-[9px] text-amber-800 mt-0.5 leading-relaxed">
                            Your Primary Cash Reserve is currently generating a 4.85% APY compounding daily.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex gap-2.5">
                        <ShieldCheck className="w-4.5 h-4.5 text-emerald-700 shrink-0 mt-0.5" />
                        <div>
                          <h5 className="text-[10px] font-bold text-emerald-950">Zero Liability Shield Enabled</h5>
                          <p className="text-[9px] text-emerald-800 mt-0.5 leading-relaxed">
                            Any fraudulent attempts are backed by our zero-liability warranty coverage automatically.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
