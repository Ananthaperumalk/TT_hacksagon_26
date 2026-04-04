import React, { useState, useEffect } from 'react';
import { Sprout, Plus, Calendar, Droplets, TrendingUp } from 'lucide-react';

export default function Crops() {
  const [catalog, setCatalog] = useState<any[]>([]);
  const [userCrops, setUserCrops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form state
  const [selectedCropId, setSelectedCropId] = useState('');
  const [plantedDate, setPlantedDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchCrops = async () => {
    const storedUser = localStorage.getItem('agri_user');
    if (!storedUser) return;
    const { email } = JSON.parse(storedUser);

    try {
      const [catalogRes, userCropsRes] = await Promise.all([
        fetch('/api/crops/catalog'),
        fetch(`/api/user/crops?email=${encodeURIComponent(email)}`)
      ]);

      setCatalog(await catalogRes.json());
      setUserCrops(await userCropsRes.json());
    } catch (error) {
      console.error("Error fetching crops:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const storedUser = localStorage.getItem('agri_user');
    if (!storedUser || !selectedCropId || !plantedDate) return;
    
    const { email } = JSON.parse(storedUser);
    setIsAdding(true);

    try {
      await fetch('/api/user/crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          cropId: selectedCropId,
          plantedDate
        })
      });
      
      await fetchCrops(); // Refresh list
      setSelectedCropId('');
      setPlantedDate(new Date().toISOString().split('T')[0]);
    } catch (error) {
      console.error("Error adding crop:", error);
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div></div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Crop Management</h2>
          <p className="text-gray-500">Track and manage your planted crops.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Add Crop Form */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sticky top-24">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-green-600" />
              Add New Crop
            </h3>
            
            <form onSubmit={handleAddCrop} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Crop</label>
                <select 
                  required
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-green-500 focus:border-green-500 outline-none transition-colors bg-white"
                >
                  <option value="" disabled>Choose a crop...</option>
                  {catalog.map(crop => (
                    <option key={crop.id} value={crop.id}>{crop.icon} {crop.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Planted Date</label>
                <input 
                  type="date" 
                  required
                  value={plantedDate}
                  onChange={(e) => setPlantedDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                />
              </div>

              <button 
                type="submit" 
                disabled={isAdding || !selectedCropId}
                className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                {isAdding ? 'Adding...' : 'Add to Farm'}
              </button>
            </form>
          </div>
        </div>

        {/* My Crops List */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sprout className="h-5 w-5 text-green-600" />
            My Planted Crops
          </h3>
          
          {userCrops.length > 0 ? (
            userCrops.map(crop => (
              <div key={crop.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:border-green-300 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl bg-gray-50 p-3 rounded-2xl">{crop.icon}</div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">{crop.name}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                        crop.status === 'Growing' ? 'bg-blue-100 text-blue-800' : 
                        crop.status === 'Ready for Harvest' ? 'bg-green-100 text-green-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {crop.status}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Calendar className="h-3 w-3"/> Planted</p>
                    <p className="text-sm font-medium text-gray-900">{new Date(crop.plantedDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Calendar className="h-3 w-3"/> Harvest By</p>
                    <p className="text-sm font-medium text-gray-900">{new Date(crop.expectedHarvestDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Droplets className="h-3 w-3"/> Water Req.</p>
                    <p className="text-sm font-medium text-gray-900">{crop.waterReq}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><TrendingUp className="h-3 w-3"/> Est. Profit</p>
                    <p className="text-sm font-medium text-green-700">{crop.estProfitPerAcre}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 border-dashed p-12 text-center">
              <Sprout className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">No crops planted yet</h3>
              <p className="text-gray-500">Use the form to add your first crop and start receiving smart insights.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
