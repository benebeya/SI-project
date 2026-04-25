import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function LawyerProfileModal({ lawyerId, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLawyerProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', lawyerId)
          .single();

        if (error) throw error;
        setProfile(data);
      } catch (err) {
        console.error('Error fetching lawyer profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyerProfile();
  }, [lawyerId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-navy-600 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Lawyer Profile</h2>
          <button 
            onClick={onClose}
            className="text-navy-100 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy-600"></div>
            </div>
          ) : profile ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-navy-100 rounded-full flex items-center justify-center border-2 border-navy-200">
                  <span className="text-2xl font-bold text-navy-700">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{profile.name}</h3>
                  <p className="text-sm text-navy-600 font-medium">Verified Lawyer</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Specialty</p>
                  <p className="text-sm font-medium text-gray-900">{profile.specialty || 'General Practice'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Experience</p>
                  <p className="text-sm font-medium text-gray-900">
                    {profile.experience_years ? `${profile.experience_years} Years` : 'Not specified'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Professional Bio</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {profile.bio || 'This lawyer has not provided a bio yet.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Profile not found.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
