import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ConsultationCard from '../components/ConsultationCard';

export default function LawyerDashboard() {
  const { user, profile, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'accepted'
  const [consultations, setConsultations] = useState({ pending: [], accepted: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      // Fetch pending (available for any lawyer)
      const { data: pendingData, error: pendingError } = await supabase
        .from('consultations')
        .select(`
          *,
          client:users!consultations_client_id_fkey(name),
          files(*)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (pendingError) throw pendingError;

      // Fetch accepted by THIS lawyer
      const { data: acceptedData, error: acceptedError } = await supabase
        .from('consultations')
        .select(`
          *,
          client:users!consultations_client_id_fkey(name),
          files(*)
        `)
        .eq('status', 'accepted')
        .eq('lawyer_id', user.id)
        .order('created_at', { ascending: false });

      if (acceptedError) throw acceptedError;

      setConsultations({
        pending: pendingData || [],
        accepted: acceptedData || []
      });
    } catch (err) {
      console.error('Error fetching consultations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (consultationId) => {
    try {
      const { error } = await supabase
        .from('consultations')
        .update({ 
          status: 'accepted',
          lawyer_id: user.id
        })
        .eq('id', consultationId);

      if (error) throw error;
      
      // Refresh lists
      fetchConsultations();
    } catch (err) {
      console.error('Error accepting consultation:', err);
      alert('Failed to accept consultation. Please try again.');
    }
  };

  const currentList = consultations[activeTab];

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const updates = {
      specialty: formData.get('specialty'),
      experience_years: parseInt(formData.get('experience_years'), 10),
      bio: formData.get('bio')
    };
    
    const { error } = await updateProfile(updates);
    if (error) {
      alert('Failed to update profile');
    } else {
      alert('Profile updated successfully!');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <div className="sm:flex sm:items-center sm:justify-between mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">Lawyer Dashboard</h1>
        
        <div className="mt-4 sm:mt-0">
          <nav className="flex space-x-4 bg-gray-100/50 p-1 rounded-lg" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('pending')}
              className={`
                px-4 py-2 text-sm font-medium rounded-md transition-all duration-300
                ${activeTab === 'pending' 
                  ? 'bg-white text-navy-600 shadow-sm transform scale-105' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              Available ({consultations.pending.length})
            </button>
            <button
              onClick={() => setActiveTab('accepted')}
              className={`
                px-4 py-2 text-sm font-medium rounded-md transition-all duration-300
                ${activeTab === 'accepted' 
                  ? 'bg-white text-navy-600 shadow-sm transform scale-105' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              My Cases ({consultations.accepted.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`
                px-4 py-2 text-sm font-medium rounded-md transition-all duration-300
                ${activeTab === 'profile' 
                  ? 'bg-white text-navy-600 shadow-sm transform scale-105' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              Profile
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 animate-slide-up">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Public Profile Settings</h2>
          <p className="text-sm text-gray-500 mb-8">Clients will see this information before they decide to work with you.</p>
          
          <form onSubmit={handleProfileUpdate} className="space-y-6 max-w-2xl">
            <div>
              <label htmlFor="specialty" className="block text-sm font-medium text-gray-700">Primary Specialty</label>
              <input
                type="text"
                name="specialty"
                id="specialty"
                defaultValue={profile?.specialty || ''}
                className="mt-1 input-field"
                placeholder="e.g. Corporate Law, Family Law, Criminal Defense"
                required
              />
            </div>

            <div>
              <label htmlFor="experience_years" className="block text-sm font-medium text-gray-700">Years of Experience</label>
              <input
                type="number"
                name="experience_years"
                id="experience_years"
                min="0"
                max="100"
                defaultValue={profile?.experience_years || ''}
                className="mt-1 input-field"
                placeholder="e.g. 10"
                required
              />
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700">Professional Bio</label>
              <textarea
                name="bio"
                id="bio"
                rows={4}
                defaultValue={profile?.bio || ''}
                className="mt-1 input-field"
                placeholder="Briefly describe your background, approach, and why clients should choose you."
                required
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full sm:w-auto"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy-600"></div>
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 border-dashed p-12 text-center animate-fade-in">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h3 className="text-sm font-medium text-gray-900">No {activeTab} consultations</h3>
          <p className="mt-1 text-sm text-gray-500">
            {activeTab === 'pending' 
              ? 'There are no new consultations available at the moment.'
              : 'You haven\'t accepted any cases yet.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
          {currentList.map((consultation) => (
            <ConsultationCard 
              key={consultation.id} 
              consultation={consultation} 
              role="lawyer"
              onAccept={handleAccept}
            />
          ))}
        </div>
      )}
      
    </div>
  );
}
