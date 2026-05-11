import React, { useState, useEffect } from 'react';
import { Zap, Flame, Droplet, Building2, Mic, Phone, ChevronRight, CheckCircle, QrCode, ArrowLeft, Volume2, VolumeX, User } from 'lucide-react';

// Simulated Backend APIs
const API = {
  fetchBill: async (department, consumerNumber) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      success: true,
      data: {
        consumerNumber,
        department,
        amount: Math.floor(Math.random() * 3000) + 500,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN'),
        billMonth: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
      }
    };
  },
  
  payBill: async (billData) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const transactionId = 'TXN' + Date.now();
    
    // Store payment
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push({
      transactionId,
      ...billData,
      date: new Date().toISOString(),
      status: 'success'
    });
    localStorage.setItem('payments', JSON.stringify(payments));
    
    return { success: true, transactionId };
  },
  
  registerComplaint: async (complaintData) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const ticketId = 'TICKET' + Date.now();
    
    // Store complaint
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    complaints.push({
      ticketId,
      ...complaintData,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('complaints', JSON.stringify(complaints));
    
    return { success: true, ticketId };
  },
  
  trackComplaint: async (ticketId) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    const complaint = complaints.find(c => c.ticketId === ticketId);
    return complaint ? { success: true, data: complaint } : { success: false };
  },
  
  chatbot: async (message) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const msg = message.toLowerCase();
    
    if (msg.includes('bijli') || msg.includes('electricity') || msg.includes('light')) {
      return { intent: 'electricity_bill', department: 'electricity', action: 'fetch_bill' };
    } else if (msg.includes('gas') || msg.includes('lpg')) {
      return { intent: 'gas_bill', department: 'gas', action: 'fetch_bill' };
    } else if (msg.includes('pani') || msg.includes('water') || msg.includes('jal')) {
      return { intent: 'water_bill', department: 'water', action: 'fetch_bill' };
    } else if (msg.includes('complaint') || msg.includes('problem') || msg.includes('issue')) {
      return { intent: 'register_complaint', action: 'complaint' };
    }
    return { intent: 'general', action: 'info' };
  }
};

// Language translations
const translations = {
  en: {
    title: 'SUVIDHA',
    subtitle: 'Smart Civic Helpdesk',
    electricity: 'Electricity',
    gas: 'Gas',
    water: 'Water',
    municipal: 'Municipal',
    payBill: 'Pay Bill',
    registerComplaint: 'Register Complaint',
    trackRequest: 'Track Request',
    back: 'Back',
    home: 'Home',
    consumerNumber: 'Consumer Number',
    fetchBill: 'Fetch Bill',
    amount: 'Amount',
    dueDate: 'Due Date',
    billMonth: 'Bill Month',
    payNow: 'Pay Now',
    issueType: 'Issue Type',
    description: 'Description',
    submit: 'Submit',
    ticketId: 'Ticket ID',
    scanQR: 'Scan QR to continue on mobile',
    smsSent: 'SMS sent to registered mobile',
    speakCommand: 'Speak your command',
    admin: 'Admin',
    totalComplaints: 'Total Complaints',
    pendingComplaints: 'Pending',
    resolvedComplaints: 'Resolved',
    paymentsToday: 'Payments Today',
    department: 'Department',
    status: 'Status',
    date: 'Date',
    trackTicket: 'Track Ticket',
    enterTicketId: 'Enter Ticket ID'
  },
  hi: {
    title: 'सुविधा',
    subtitle: 'स्मार्ट नागरिक सहायता',
    electricity: 'बिजली',
    gas: 'गैस',
    water: 'पानी',
    municipal: 'नगरपालिका',
    payBill: 'बिल भुगतान',
    registerComplaint: 'शिकायत दर्ज करें',
    trackRequest: 'अनुरोध ट्रैक करें',
    back: 'वापस',
    home: 'होम',
    consumerNumber: 'उपभोक्ता संख्या',
    fetchBill: 'बिल प्राप्त करें',
    amount: 'राशि',
    dueDate: 'देय तिथि',
    billMonth: 'बिल माह',
    payNow: 'अभी भुगतान करें',
    issueType: 'समस्या का प्रकार',
    description: 'विवरण',
    submit: 'जमा करें',
    ticketId: 'टिकट आईडी',
    scanQR: 'मोबाइल पर जारी रखने के लिए QR स्कैन करें',
    smsSent: 'पंजीकृत मोबाइल पर SMS भेजा गया',
    speakCommand: 'अपना आदेश बोलें',
    admin: 'एडमिन',
    totalComplaints: 'कुल शिकायतें',
    pendingComplaints: 'लंबित',
    resolvedComplaints: 'हल हो गया',
    paymentsToday: 'आज का भुगतान',
    department: 'विभाग',
    status: 'स्थिति',
    date: 'तारीख',
    trackTicket: 'टिकट ट्रैक करें',
    enterTicketId: 'टिकट आईडी दर्ज करें'
  }
};

const App = () => {
  const [language, setLanguage] = useState('en');
  const [page, setPage] = useState('home');
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [billData, setBillData] = useState(null);
  const [consumerNumber, setConsumerNumber] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [complaintData, setComplaintData] = useState({ issueType: '', description: '' });
  const [qrData, setQrData] = useState('');
  const [loading, setLoading] = useState(false);

  const t = translations[language];

  // Voice Recognition
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) return;

    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setIsListening(false);
      
      const response = await API.chatbot(transcript);
      
      if (response.department) {
        setSelectedDepartment(response.department);
        setPage('service-menu');
      }
    };

    recognition.onend = () => setIsListening(false);

    if (isListening) {
      recognition.start();
    }

    return () => recognition.stop();
  }, [isListening, language]);

  // Text-to-Speech
  const speak = (text) => {
    if (!voiceEnabled) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    speechSynthesis.speak(utterance);
  };

  const handleVoiceCommand = () => {
    setIsListening(true);
    speak(t.speakCommand);
  };

  const handleFetchBill = async () => {
    if (!consumerNumber) return;
    setLoading(true);
    const result = await API.fetchBill(selectedDepartment, consumerNumber);
    if (result.success) {
      setBillData(result.data);
      speak(`Your bill amount is ${result.data.amount} rupees`);
    }
    setLoading(false);
  };

  const handlePayBill = async () => {
    setLoading(true);
    const result = await API.payBill(billData);
    if (result.success) {
      setQrData(`SUVIDHA-${result.transactionId}`);
      setPage('confirmation');
      speak('Payment successful');
    }
    setLoading(false);
  };

  const handleRegisterComplaint = async () => {
    if (!complaintData.issueType || !complaintData.description) return;
    setLoading(true);
    const result = await API.registerComplaint({
      department: selectedDepartment,
      ...complaintData
    });
    if (result.success) {
      setTicketId(result.ticketId);
      setQrData(result.ticketId);
      setPage('confirmation');
      speak('Complaint registered successfully');
    }
    setLoading(false);
  };

  // QR Code Generator (Simple SVG)
  const QRCodeSVG = ({ data }) => (
    <div className="bg-white p-4 rounded-lg inline-block">
      <svg width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="white"/>
        <text x="100" y="100" textAnchor="middle" fontSize="12" fill="black">{data}</text>
        {[...Array(20)].map((_, i) => 
          [...Array(20)].map((_, j) => 
            Math.random() > 0.5 && (
              <rect key={`${i}-${j}`} x={i*10} y={j*10} width="10" height="10" fill="black"/>
            )
          )
        )}
      </svg>
    </div>
  );

  // Home Screen
  const HomePage = () => (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-8">
        {[
          { icon: Zap, name: t.electricity, color: 'bg-yellow-500', dept: 'electricity' },
          { icon: Flame, name: t.gas, color: 'bg-orange-500', dept: 'gas' },
          { icon: Droplet, name: t.water, color: 'bg-blue-500', dept: 'water' },
          { icon: Building2, name: t.municipal, color: 'bg-green-500', dept: 'municipal' }
        ].map(({ icon: Icon, name, color, dept }) => (
          <button
            key={dept}
            onClick={() => {
              setSelectedDepartment(dept);
              setPage('service-menu');
              speak(name);
            }}
            className={`${color} text-white rounded-3xl p-12 flex flex-col items-center justify-center space-y-6 hover:scale-105 transition-transform shadow-2xl`}
          >
            <Icon size={100} strokeWidth={2.5} />
            <span className="text-4xl font-bold">{name}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // Service Menu
  const ServiceMenuPage = () => (
    <div className="space-y-8">
      {[
        { label: t.payBill, page: 'pay-bill', icon: ChevronRight },
        { label: t.registerComplaint, page: 'complaint', icon: ChevronRight },
        { label: t.trackRequest, page: 'track', icon: ChevronRight }
      ].map(({ label, page: nextPage, icon: Icon }) => (
        <button
          key={nextPage}
          onClick={() => {
            setPage(nextPage);
            speak(label);
          }}
          className="w-full bg-white rounded-2xl p-8 flex items-center justify-between shadow-lg hover:shadow-xl transition-shadow"
        >
          <span className="text-3xl font-semibold text-gray-800">{label}</span>
          <Icon size={48} className="text-blue-600" />
        </button>
      ))}
    </div>
  );

  // Pay Bill Page
  const PayBillPage = () => (
    <div className="space-y-8">
      <div>
        <label className="block text-2xl font-semibold mb-4 text-gray-700">{t.consumerNumber}</label>
        <input
          type="text"
          value={consumerNumber}
          onChange={(e) => setConsumerNumber(e.target.value)}
          className="w-full text-3xl p-6 border-4 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
          placeholder="123456789"
        />
      </div>
      
      {!billData && (
        <button
          onClick={handleFetchBill}
          disabled={loading}
          className="w-full bg-blue-600 text-white rounded-xl p-8 text-3xl font-bold hover:bg-blue-700 disabled:bg-gray-400 shadow-lg"
        >
          {loading ? '...' : t.fetchBill}
        </button>
      )}
      
      {billData && (
        <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
          <div className="flex justify-between text-2xl">
            <span className="font-semibold">{t.billMonth}:</span>
            <span>{billData.billMonth}</span>
          </div>
          <div className="flex justify-between text-2xl">
            <span className="font-semibold">{t.dueDate}:</span>
            <span>{billData.dueDate}</span>
          </div>
          <div className="flex justify-between text-4xl font-bold text-green-600 pt-4 border-t-4">
            <span>{t.amount}:</span>
            <span>₹{billData.amount}</span>
          </div>
          <button
            onClick={handlePayBill}
            disabled={loading}
            className="w-full bg-green-600 text-white rounded-xl p-8 text-3xl font-bold hover:bg-green-700 disabled:bg-gray-400 shadow-lg mt-6"
          >
            {loading ? '...' : t.payNow}
          </button>
        </div>
      )}
    </div>
  );

  // Complaint Page
  const ComplaintPage = () => (
    <div className="space-y-8">
      <div>
        <label className="block text-2xl font-semibold mb-4 text-gray-700">{t.issueType}</label>
        <select
          value={complaintData.issueType}
          onChange={(e) => setComplaintData({ ...complaintData, issueType: e.target.value })}
          className="w-full text-3xl p-6 border-4 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select Issue</option>
          <option value="supply">Supply Issue</option>
          <option value="billing">Billing Error</option>
          <option value="maintenance">Maintenance Required</option>
          <option value="emergency">Emergency</option>
        </select>
      </div>
      
      <div>
        <label className="block text-2xl font-semibold mb-4 text-gray-700">{t.description}</label>
        <textarea
          value={complaintData.description}
          onChange={(e) => setComplaintData({ ...complaintData, description: e.target.value })}
          className="w-full text-2xl p-6 border-4 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none h-48"
          placeholder="Describe your issue..."
        />
      </div>
      
      <button
        onClick={handleRegisterComplaint}
        disabled={loading}
        className="w-full bg-red-600 text-white rounded-xl p-8 text-3xl font-bold hover:bg-red-700 disabled:bg-gray-400 shadow-lg"
      >
        {loading ? '...' : t.submit}
      </button>
    </div>
  );

  // Track Page
  const TrackPage = () => {
    const [trackTicketId, setTrackTicketId] = useState('');
    const [trackResult, setTrackResult] = useState(null);

    const handleTrack = async () => {
      setLoading(true);
      const result = await API.trackComplaint(trackTicketId);
      setTrackResult(result.success ? result.data : null);
      setLoading(false);
    };

    return (
      <div className="space-y-8">
        <div>
          <label className="block text-2xl font-semibold mb-4 text-gray-700">{t.enterTicketId}</label>
          <input
            type="text"
            value={trackTicketId}
            onChange={(e) => setTrackTicketId(e.target.value)}
            className="w-full text-3xl p-6 border-4 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
            placeholder="TICKET123456"
          />
        </div>
        
        <button
          onClick={handleTrack}
          disabled={loading}
          className="w-full bg-purple-600 text-white rounded-xl p-8 text-3xl font-bold hover:bg-purple-700 disabled:bg-gray-400 shadow-lg"
        >
          {loading ? '...' : t.trackTicket}
        </button>
        
        {trackResult && (
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-4">
            <div className="text-2xl"><strong>{t.ticketId}:</strong> {trackResult.ticketId}</div>
            <div className="text-2xl"><strong>{t.department}:</strong> {trackResult.department}</div>
            <div className="text-2xl"><strong>{t.status}:</strong> 
              <span className={trackResult.status === 'pending' ? 'text-orange-600' : 'text-green-600'}>
                {' '}{trackResult.status.toUpperCase()}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Confirmation Page
  const ConfirmationPage = () => (
    <div className="space-y-8 text-center">
      <CheckCircle size={120} className="text-green-600 mx-auto" />
      <h2 className="text-4xl font-bold text-green-600">Success!</h2>
      {ticketId && (
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <p className="text-2xl font-semibold mb-4">{t.ticketId}</p>
          <p className="text-4xl font-bold text-blue-600">{ticketId}</p>
        </div>
      )}
      <div className="flex justify-center">
        <QRCodeSVG data={qrData} />
      </div>
      <p className="text-2xl text-gray-700">{t.scanQR}</p>
      <div className="bg-blue-100 rounded-xl p-6 flex items-center justify-center space-x-4">
        <Phone size={32} className="text-blue-600" />
        <p className="text-xl text-blue-800">{t.smsSent}</p>
      </div>
    </div>
  );

  // Admin Dashboard
  const AdminPage = () => {
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    const today = new Date().toDateString();
    const paymentsToday = payments.filter(p => new Date(p.date).toDateString() === today);

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-blue-100 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">{t.totalComplaints}</h3>
            <p className="text-4xl font-bold text-blue-600">{complaints.length}</p>
          </div>
          <div className="bg-orange-100 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">{t.pendingComplaints}</h3>
            <p className="text-4xl font-bold text-orange-600">
              {complaints.filter(c => c.status === 'pending').length}
            </p>
          </div>
          <div className="bg-green-100 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">{t.resolvedComplaints}</h3>
            <p className="text-4xl font-bold text-green-600">
              {complaints.filter(c => c.status === 'resolved').length}
            </p>
          </div>
          <div className="bg-purple-100 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-2">{t.paymentsToday}</h3>
            <p className="text-4xl font-bold text-purple-600">₹{paymentsToday.reduce((sum, p) => sum + p.amount, 0)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-2xl font-bold mb-4">Recent Complaints</h3>
          <div className="overflow-auto max-h-96">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-lg">Ticket ID</th>
                  <th className="p-3 text-lg">{t.department}</th>
                  <th className="p-3 text-lg">Issue</th>
                  <th className="p-3 text-lg">{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(-10).reverse().map(c => (
                  <tr key={c.ticketId} className="border-b">
                    <td className="p-3">{c.ticketId}</td>
                    <td className="p-3">{c.department}</td>
                    <td className="p-3">{c.issueType}</td>
                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        c.status === 'pending' ? 'bg-orange-200 text-orange-800' : 'bg-green-200 text-green-800'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-6xl font-bold text-blue-600 mb-2">{t.title}</h1>
              <p className="text-3xl text-gray-600">{t.subtitle}</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className="p-4 rounded-full bg-gray-200 hover:bg-gray-300"
              >
                {voiceEnabled ? <Volume2 size={32} /> : <VolumeX size={32} />}
              </button>
              
              <button
                onClick={handleVoiceCommand}
                disabled={isListening}
                className={`p-6 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'} text-white shadow-lg`}
              >
                <Mic size={40} />
              </button>
              
              <button
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="px-8 py-4 bg-green-600 text-white rounded-full text-2xl font-bold hover:bg-green-700 shadow-lg"
              >
                {language === 'en' ? 'हिंदी' : 'English'}
              </button>
              
              <button
                onClick={() => setPage('admin')}
                className="p-4 rounded-full bg-purple-600 text-white hover:bg-purple-700"
              >
                <User size={32} />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-3xl shadow-2xl p-12 min-h-[600px]">
          {page !== 'home' && page !== 'admin' && (
            <button
              onClick={() => {
                if (page === 'service-menu') {
                  setPage('home');
                  setSelectedDepartment(null);
                } else if (page === 'confirmation') {
                  setPage('home');
                  setSelectedDepartment(null);
                  setBillData(null);
                  setTicketId('');
                  setConsumerNumber('');
                  setComplaintData({ issueType: '', description: '' });
                } else {
                  setPage('service-menu');
                }
              }}
              className="mb-8 flex items-center space-x-3 text-2xl text-blue-600 hover:text-blue-800"
            >
              <ArrowLeft size={32} />
              <span className="font-semibold">{page === 'service-menu' ? t.home : t.back}</span>
            </button>
          )}

          {page === 'home' && <HomePage />}
          {page === 'service-menu' && <ServiceMenuPage />}
          {page === 'pay-bill' && <PayBillPage />}
          {page === 'complaint' && <ComplaintPage />}
          {page === 'track' && <TrackPage />}
          {page === 'confirmation' && <ConfirmationPage />}
          {page === 'admin' && <AdminPage />}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p className="text-xl">Powered by SUVIDHA - Smart City Initiative</p>
        </div>
      </div>
    </div>
  );
};

export default App;
