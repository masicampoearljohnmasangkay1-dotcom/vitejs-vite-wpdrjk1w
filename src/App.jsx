import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import {
  Megaphone,
  AlertTriangle,
  X,
  Clock,
  CheckCircle2,
  Map as MapIcon,
  BarChart3,
  Home,
} from 'lucide-react';
import { supabase } from './supabaseClient';

// --- LEAFLET IMPORTS ---
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- HELPER COMPONENT: CLICK TO PIN ---
const LocationPicker = ({ setFormData }) => {
  const [position, setPosition] = useState(null);
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      setFormData((prev) => ({
        ...prev,
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      }));
    },
  });
  return position === null ? null : <Marker position={position} />;
};

// --- SHARED NAVIGATION ---
const Navbar = ({ isAdminView }) => (
  <nav className="bg-[#1a2a44] text-white p-4 shadow-xl">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2">
        <Megaphone className="text-[#ff8c00]" />
        <span className="text-xl font-black tracking-tighter uppercase">
          Alerto
        </span>
        {isAdminView && (
          <span className="bg-red-600 text-[10px] px-2 py-0.5 rounded ml-2 font-bold tracking-widest">
            ADMIN
          </span>
        )}
      </div>
      <div className="hidden md:flex gap-8 text-[10px] font-black uppercase tracking-[0.2em] items-center">
        <Link
          to="/"
          className="flex items-center gap-1 hover:text-[#ff8c00] transition-colors"
        >
          <Home size={14} /> Home
        </Link>
        <Link
          to="/map"
          className="flex items-center gap-1 hover:text-[#ff8c00] transition-colors"
        >
          <MapIcon size={14} /> Map
        </Link>
        <Link
          to="/stats"
          className="flex items-center gap-1 hover:text-[#ff8c00] transition-colors"
        >
          <BarChart3 size={14} /> Stats
        </Link>
        <Link
          to="/admin"
          className="ml-4 border-2 border-[#ff8c00] text-[#ff8c00] px-4 py-1.5 rounded-full hover:bg-[#ff8c00] hover:text-white transition-all"
        >
          Portal
        </Link>
      </div>
    </div>
  </nav>
);

// --- CITIZEN PAGE (Your existing component) ---
const CitizenPage = () => {
  const [userProfile, setUserProfile] = useState(null);
  const [isReporting, setIsReporting] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [regData, setRegData] = useState({ name: '', phone: '', address: '' });
  const [formData, setFormData] = useState({
    category: 'Roads / Potholes',
    description: '',
    location: '',
    latitude: null,
    longitude: null,
  });

  const categories = [
    'Roads / Potholes',
    'Vandalism / Property Damage',
    'Flooding / Drainage',
    'Illegal Parking',
    'Streetlights / Electrical',
    'Traffic / Obstructions',
    'Water Supply',
    'Noise Pollution',
    'Waste Management',
    'Public Health / Safety',
    'Others',
  ];

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          [
            {
              full_name: regData.name,
              phone: regData.phone,
              address: regData.address,
            },
          ],
          { onConflict: 'phone' }
        );
      if (error) throw error;
      setUserProfile(regData);
    } catch (err) {
      alert('Profile Error: ' + err.message);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!formData.latitude || !formData.longitude) {
      alert('Please pin the exact location on the map before submitting.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('reports').insert([
        {
          category: formData.category,
          description: formData.description,
          location_text: formData.location,
          latitude: formData.latitude,
          longitude: formData.longitude,
          status: 'pending',
          is_anonymous: isAnonymous,
          reporter_name: isAnonymous ? 'Anonymous' : userProfile.name,
          reporter_phone: isAnonymous ? 'N/A' : userProfile.phone,
          reporter_address: isAnonymous ? 'N/A' : userProfile.address,
        },
      ]);
      if (error) throw error;
      alert('Report successfully sent to QC Command Center!');
      setIsReporting(false);
      setFormData({
        category: 'Roads / Potholes',
        description: '',
        location: '',
        latitude: null,
        longitude: null,
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar isAdminView={false} />
      <header className="py-24 px-4 text-center">
        {!userProfile ? (
          <div className="max-w-md mx-auto bg-white p-10 rounded-[2.5rem] shadow-2xl border-t-[10px] border-[#1a2a44]">
            <h1 className="text-3xl font-black text-[#1a2a44] mb-8 uppercase tracking-tighter">
              Identify Yourself
            </h1>
            <form onSubmit={handleSignIn} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                className="w-full p-4 bg-gray-50 border-2 rounded-2xl font-bold"
                onChange={(e) =>
                  setRegData({ ...regData, name: e.target.value })
                }
                required
              />
              <input
                type="tel"
                placeholder="Contact Number"
                className="w-full p-4 bg-gray-50 border-2 rounded-2xl font-bold"
                onChange={(e) =>
                  setRegData({ ...regData, phone: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="QC Address"
                className="w-full p-4 bg-gray-50 border-2 rounded-2xl font-bold"
                onChange={(e) =>
                  setRegData({ ...regData, address: e.target.value })
                }
                required
              />
              <button className="w-full bg-[#1a2a44] text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-black transition-all">
                Sign In
              </button>
            </form>
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in">
            <h1 className="text-6xl font-black text-[#1a2a44] mb-4 tracking-tighter">
              Make QC Better.
            </h1>
            <p className="text-green-600 font-black mb-10 flex items-center justify-center gap-2 uppercase text-xs tracking-widest">
              <CheckCircle2 size={16} /> Active Session: {userProfile.name}
            </p>
            <button
              onClick={() => setIsReporting(true)}
              className="bg-[#ff8c00] text-white px-12 py-6 rounded-3xl font-black text-xl flex items-center gap-3 mx-auto shadow-lg hover:-translate-y-2 transition-all"
            >
              <AlertTriangle size={28} /> REPORT AN INCIDENT
            </button>
          </div>
        )}
      </header>

      {isReporting && (
        <div className="fixed inset-0 bg-[#1a2a44]/80 flex items-center justify-center p-4 z-50 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-md p-10 shadow-2xl relative border-t-[15px] border-[#ff8c00] my-8">
            <button
              onClick={() => setIsReporting(false)}
              className="absolute top-6 right-6 text-gray-300 hover:text-gray-600"
            >
              <X size={32} />
            </button>
            <h2 className="text-3xl font-black text-[#1a2a44] mb-6 tracking-tighter uppercase">
              File Incident
            </h2>
            <form onSubmit={handleSubmitReport} className="space-y-4">
              <select
                className="w-full p-4 bg-gray-100 rounded-2xl font-bold"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              >
                {categories.map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Address / Landmark"
                className="w-full p-4 bg-gray-100 rounded-2xl font-bold"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Describe the issue..."
                className="w-full p-4 bg-gray-100 rounded-2xl font-bold"
                rows="2"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
              <div className="h-40 w-full rounded-2xl overflow-hidden border-2 border-gray-100 shadow-inner z-0">
                <MapContainer
                  center={[14.7011, 121.0331]}
                  zoom={14}
                  style={{ height: '100%' }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <LocationPicker setFormData={setFormData} />
                </MapContainer>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl border-2 border-blue-100">
                <span className="text-xs font-black text-[#1a2a44] uppercase tracking-tighter">
                  Report Anonymously
                </span>
                <button
                  type="button"
                  onClick={() => setIsAnonymous(!isAnonymous)}
                  className={`w-14 h-7 rounded-full transition-all relative ${
                    isAnonymous ? 'bg-[#ff8c00]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${
                      isAnonymous ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              <button
                disabled={loading}
                className="w-full bg-[#1a2a44] text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm"
              >
                {loading ? 'Transmitting...' : 'Submit to Authorities'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ADMIN PAGE (Your existing component) ---
const AdminPage = () => {
  const [reports, setReports] = useState([]);
  const fetchReports = async () => {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setReports(data);
  };
  useEffect(() => {
    fetchReports();
    const interval = setInterval(fetchReports, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleResolve = async (reportId) => {
    const timestamp = new Date().toISOString();
    const { error } = await supabase
      .from('reports')
      .update({ status: 'resolved', resolved_at: timestamp })
      .eq('id', reportId);
    if (error) alert('Error: ' + error.message);
    else fetchReports();
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar isAdminView={true} />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-5xl font-black text-[#1a2a44] tracking-tighter uppercase mb-12">
          Command Feed
        </h1>
        <div className="grid gap-6">
          {reports.map((report) => (
            <div
              key={report.id}
              className={`bg-white p-10 rounded-[2.5rem] shadow-sm border-l-[15px] flex justify-between items-center ${
                report.status === 'resolved'
                  ? 'border-green-500 bg-gray-50'
                  : 'border-[#ff8c00]'
              }`}
            >
              <div>
                <span
                  className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase ${
                    report.status === 'resolved'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-orange-100 text-[#ff8c00]'
                  }`}
                >
                  {report.category}
                </span>
                <h2
                  className={`text-3xl font-black text-[#1a2a44] mt-2 ${
                    report.status === 'resolved'
                      ? 'line-through text-slate-300'
                      : ''
                  }`}
                >
                  {report.location_text}
                </h2>
                <p className="text-slate-500 font-bold">{report.description}</p>
              </div>
              <div>
                {report.status === 'pending' && (
                  <button
                    onClick={() => handleResolve(report.id)}
                    className="bg-green-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl"
                  >
                    Resolve Case
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// --- MAIN APP COMPONENT (Integrated) ---
export default function App() {
  const [reports, setReports] = useState([]);

  const fetchMapData = async () => {
    const { data } = await supabase.from('reports').select('*');
    if (data) setReports(data);
  };

  useEffect(() => {
    fetchMapData();
    const interval = setInterval(fetchMapData, 30000);
    return () => clearInterval(interval);
  }, []);

  // --- MTTR CALCULATION LOGIC ---
  const getMTTR = () => {
    const resolved = reports.filter(
      (r) => r.status === 'resolved' && r.resolved_at
    );
    if (resolved.length === 0) return 'N/A';

    const totalTime = resolved.reduce((acc, report) => {
      const start = new Date(report.created_at);
      const end = new Date(report.resolved_at);
      return acc + (end - start);
    }, 0);

    const avgMs = totalTime / resolved.length;
    const avgHours = (avgMs / (1000 * 60 * 60)).toFixed(1);
    return `${avgHours} hrs`;
  };

  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const pendingCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<CitizenPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="/map"
          element={
            <div className="min-h-screen bg-slate-100">
              <Navbar isAdminView={false} />
              <div className="max-w-6xl mx-auto p-6">
                <h1 className="text-4xl font-black text-[#1a2a44] mb-8 uppercase tracking-tighter">
                  Live Incident Map
                </h1>
                <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white h-[600px] relative z-0">
                  <MapContainer
                    center={[14.7011, 121.0331]}
                    zoom={15}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {reports.map(
                      (report) =>
                        report.latitude && (
                          <Marker
                            key={report.id}
                            position={[report.latitude, report.longitude]}
                          >
                            <Popup>
                              <div className="p-2">
                                <h3 className="font-black text-[#1a2a44] uppercase text-sm border-b mb-1">
                                  {report.category}
                                </h3>
                                <p className="text-xs font-bold text-gray-600">
                                  {report.location_text}
                                </p>
                                <div
                                  className={`mt-2 text-[10px] font-black uppercase px-2 py-1 rounded inline-block ${
                                    report.status === 'resolved'
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-orange-100 text-[#ff8c00]'
                                  }`}
                                >
                                  {report.status}
                                </div>
                              </div>
                            </Popup>
                          </Marker>
                        )
                    )}
                  </MapContainer>
                </div>
              </div>
            </div>
          }
        />
        <Route
          path="/stats"
          element={
            <div className="min-h-screen bg-slate-100">
              <Navbar isAdminView={false} />
              <div className="max-w-6xl mx-auto p-12">
                <h1 className="text-5xl font-black text-[#1a2a44] mb-12 uppercase tracking-tighter">
                  Performance Stats
                </h1>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border-t-[12px] border-[#ff8c00]">
                    <div className="flex items-center gap-3 mb-4 text-slate-400">
                      <Clock size={24} />
                      <span className="font-black uppercase text-xs tracking-widest">
                        MTTR Speed
                      </span>
                    </div>
                    <div className="text-7xl font-black text-[#1a2a44] tracking-tighter">
                      {getMTTR()}
                    </div>
                    <p className="mt-4 text-slate-500 font-bold text-sm">
                      Average resolution time.
                    </p>
                  </div>
                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border-t-[12px] border-green-500">
                    <div className="flex items-center gap-3 mb-4 text-slate-400">
                      <CheckCircle2 size={24} />
                      <span className="font-black uppercase text-xs tracking-widest">
                        Total Resolved
                      </span>
                    </div>
                    <div className="text-7xl font-black text-[#1a2a44] tracking-tighter">
                      {resolvedCount}
                    </div>
                  </div>
                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border-t-[12px] border-[#1a2a44]">
                    <div className="flex items-center gap-3 mb-4 text-slate-400">
                      <AlertTriangle size={24} />
                      <span className="font-black uppercase text-xs tracking-widest">
                        Active
                      </span>
                    </div>
                    <div className="text-7xl font-black text-[#1a2a44] tracking-tighter">
                      {pendingCount}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
