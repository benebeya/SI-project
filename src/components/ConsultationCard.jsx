import { useState } from 'react';
import ChatBox from './ChatBox';
import LawyerProfileModal from './LawyerProfileModal';

export default function ConsultationCard({ consultation, role, onAccept }) {
  const [showChat, setShowChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const isPending = consultation.status === 'pending';
  const hasFile = consultation.files && consultation.files.length > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg hover:-translate-y-1 transform transition-all duration-300 animate-scale-in">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            {new Date(consultation.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </h3>
          {role === 'lawyer' && consultation.client && (
            <p className="text-sm font-semibold text-gray-900">
              Client: {consultation.client.name}
            </p>
          )}
          {role === 'client' && consultation.lawyer && (
            <p className="text-sm font-semibold text-gray-900">
              Lawyer: {consultation.lawyer.name}
            </p>
          )}
        </div>
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          isPending 
            ? 'bg-amber-100 text-amber-800'
            : 'bg-emerald-100 text-emerald-800'
        }`}>
          {consultation.status.charAt(0).toUpperCase() + consultation.status.slice(1)}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-100">
          {consultation.description}
        </p>
      </div>

      {hasFile && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Attached Evidence</h4>
          <a
            href={consultation.files[0].file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-navy-600 hover:text-navy-800 font-medium"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            View Document
          </a>
        </div>
      )}

      {role === 'lawyer' && isPending && (
        <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={() => onAccept(consultation.id)}
            className="btn-primary w-full sm:w-auto"
          >
            Accept Consultation
          </button>
        </div>
      )}

      {!isPending && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowChat(!showChat)}
              className="btn-secondary flex-1 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {showChat ? 'Close Chat' : 'Open Chat'}
            </button>
            
            {role === 'client' && consultation.lawyer_id && (
              <button
                onClick={() => setShowProfile(true)}
                className="btn-secondary flex-1 flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                View Lawyer Profile
              </button>
            )}
          </div>

          {showChat && <ChatBox consultationId={consultation.id} />}
          
          {showProfile && (
            <LawyerProfileModal 
              lawyerId={consultation.lawyer_id} 
              onClose={() => setShowProfile(false)} 
            />
          )}
        </div>
      )}
    </div>
  );
}
