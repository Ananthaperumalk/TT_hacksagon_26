import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle2, Info, Clock, Mail, Send } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Email form state
  const [userEmail, setUserEmail] = useState('');
  const [notificationEmail, setNotificationEmail] = useState('');
  const [subject, setSubject] = useState('Automated Farm Alert: Status Update');
  const [message, setMessage] = useState('Hello,\n\nThis is an automated alert from AgriMatrix. The current farm conditions require your attention.\n\nPlease log in to the dashboard to view the full details.\n\nRegards,\nAgriMatrix System');
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sentLogs, setSentLogs] = useState<any[]>([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('agri_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserEmail(parsedUser.email);
      fetchAlerts(parsedUser.email, parsedUser.name);
    }
    
    const savedEmail = localStorage.getItem('agri_notification_email');
    if (savedEmail) {
      setNotificationEmail(savedEmail);
    } else if (storedUser) {
      setNotificationEmail(JSON.parse(storedUser).email);
    }
    
    fetchLogs();
  }, []);

  const fetchAlerts = async (email: string, name: string) => {
    try {
      const res = await fetch(`/api/user/alerts?email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`);
      const data = await res.json();
      setAlerts(data);
    } catch (error) {
      console.error("Error fetching alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/notifications/logs');
      const data = await res.json();
      setSentLogs(data);
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationEmail) {
      alert("Please set a notification email in Settings first.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'alerts@agrimatrix.com',
          to: notificationEmail,
          subject,
          message
        })
      });

      if (res.ok) {
        setSendSuccess(true);
        setTimeout(() => setSendSuccess(false), 3000);
        fetchLogs();
      }
    } catch (error) {
      console.error("Error sending email:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Alerts & Notifications</h2>
        <p className="text-gray-500">Manage your smart farm alerts and email notifications.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Smart Alerts List */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-medium text-gray-900">Smart Alerts History</h3>
            </div>
          </div>
          
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {loading ? (
              <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
            ) : alerts.length > 0 ? (
              alerts.map(alert => (
                <div key={alert.id} className={`p-4 rounded-xl border ${
                  alert.type === 'warning' ? 'bg-amber-50 border-amber-100' :
                  alert.type === 'success' ? 'bg-green-50 border-green-100' :
                  'bg-blue-50 border-blue-100'
                }`}>
                  <div className="flex gap-3">
                    {alert.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />}
                    {alert.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />}
                    {alert.type === 'info' && <Info className="h-5 w-5 text-blue-600 flex-shrink-0" />}
                    
                    <div>
                      <p className={`text-sm font-medium ${
                        alert.type === 'warning' ? 'text-amber-800' :
                        alert.type === 'success' ? 'text-green-800' :
                        'text-blue-800'
                      }`}>
                        {alert.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(alert.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No alerts generated yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Email System */}
        <div className="space-y-6">
          
          {/* Send Custom Alert */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <Mail className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-medium text-gray-900">Send Custom Alert</h3>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <input 
                  type="email" 
                  readOnly
                  value="alerts@agrimatrix.com"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To (Notification Email)</label>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    readOnly
                    value={notificationEmail}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">You can change this email in the Settings tab.</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input 
                  type="text" 
                  readOnly
                  value={subject}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea 
                  readOnly
                  rows={4}
                  value={message}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed resize-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={isSending || !userEmail}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all disabled:opacity-70"
              >
                {isSending ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Email Alert
                  </>
                )}
              </button>
              
              {sendSuccess && (
                <div className="p-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium text-center border border-green-100">
                  Email sent successfully!
                </div>
              )}
            </form>
          </div>

          {/* Email Logs */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[300px]">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-medium text-gray-900">Recent Email Logs</h3>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              {sentLogs.length > 0 ? sentLogs.map((log) => (
                <div key={log.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-md">SENT</span>
                    <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1"><span className="font-medium text-gray-700">To:</span> {log.to}</p>
                  <p className="text-sm text-gray-600 truncate"><span className="font-medium text-gray-700">Sub:</span> {log.subject}</p>
                </div>
              )) : (
                <p className="text-sm text-gray-500 text-center py-4">No emails sent yet.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
