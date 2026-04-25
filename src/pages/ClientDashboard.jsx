import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import FileUpload from '../components/FileUpload';
import ConsultationCard from '../components/ConsultationCard';

export default function ClientDashboard() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      const { data, error } = await supabase
        .from('consultations')
        .select(`
          *,
          lawyer:users!consultations_lawyer_id_fkey(name),
          files(*)
        `)
        .eq('client_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setConsultations(data || []);
    } catch (err) {
      console.error('Error fetching consultations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // 1. Create consultation
      const { data: consultation, error: consultationError } = await supabase
        .from('consultations')
        .insert([
          { client_id: user.id, description }
        ])
        .select()
        .single();

      if (consultationError) throw consultationError;

      // 2. Upload file if exists
      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${consultation.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('consultation-files')
          .upload(filePath, selectedFile);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('consultation-files')
          .getPublicUrl(filePath);

        // 3. Save file URL to database
        const { error: fileError } = await supabase
          .from('files')
          .insert([
            { consultation_id: consultation.id, file_url: publicUrl }
          ]);

        if (fileError) throw fileError;
      }

      setSuccess('Consultation created successfully!');
      setDescription('');
      setSelectedFile(null);
      fetchConsultations(); // Refresh list

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to create consultation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Create Consultation Form */}
        <div className="lg:col-span-1 animate-slide-up">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-8 hover:shadow-md transition-shadow duration-300">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-navy-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Consultation
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Case Description
                </label>
                <textarea
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Describe your legal issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Evidence Document (PDF)
                </label>
                <FileUpload 
                  onFileSelect={setSelectedFile}
                  accept=".pdf"
                  maxMB={10}
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg animate-fade-in">{error}</p>
              )}
              {success && (
                <p className="text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg animate-fade-in">{success}</p>
              )}

              <button
                type="submit"
                disabled={submitting || !description.trim()}
                className="btn-primary w-full"
              >
                {submitting ? 'Submitting...' : 'Submit Consultation'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: List of Consultations */}
        <div className="lg:col-span-2 space-y-6 animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-gray-900">My Consultations</h2>
            <span className="bg-navy-50 text-navy-700 py-1 px-3 rounded-full text-sm font-medium">
              {consultations.length} total
            </span>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-navy-600"></div>
            </div>
          ) : consultations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-dashed p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-sm font-medium text-gray-900">No consultations yet</h3>
              <p className="mt-1 text-sm text-gray-500">Create your first consultation using the form.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {consultations.map((consultation) => (
                <ConsultationCard 
                  key={consultation.id} 
                  consultation={consultation} 
                  role="client"
                />
              ))}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
