'use client';

import { useState } from 'react';
import { submitSurvey } from './actions';

interface Category {
  id: string;
  name: string;
}

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  optionsJson: string | null;
}

interface Form {
  id: string;
  Questions: Question[];
}

export default function FormClient({ form, categories }: { form: Form; categories: Category[] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontFamily: 'Inter',
    fontSize: '0.95rem',
    color: '#0B1120',
    background: '#fff',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.85rem',
    marginBottom: '0.5rem',
    color: '#596A83',
    fontWeight: 500,
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCategory) {
      alert('Please select a Client Type.');
      return;
    }
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    await submitSurvey(form.id, selectedCategory, formData);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* Section 1: Respondent Information */}
      <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ fontFamily: 'Space Grotesk', marginBottom: '1.25rem', fontSize: '1.1rem' }}>Respondent Information</h3>

        {/* Client Type */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={labelStyle}>Client Type <span style={{ color: '#ef4444' }}>*</span></label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {categories.map(cat => (
              <label
                key={cat.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 1rem',
                  border: selectedCategory === cat.id ? '2px solid #0055FF' : '1px solid #cbd5e1',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: selectedCategory === cat.id ? '#E5F0FF' : '#fff',
                  transition: 'all 0.15s ease',
                  fontWeight: selectedCategory === cat.id ? 600 : 400,
                  color: selectedCategory === cat.id ? '#0055FF' : '#0B1120',
                }}
              >
                <input
                  type="radio"
                  name="clientType"
                  value={cat.id}
                  checked={selectedCategory === cat.id}
                  onChange={() => setSelectedCategory(cat.id)}
                  style={{ accentColor: '#0055FF' }}
                />
                {cat.name}
              </label>
            ))}
          </div>
        </div>

        {/* Date & Sex Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Date <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="date"
              name="date"
              defaultValue={new Date().toISOString().split('T')[0]}
              required
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Sex</label>
            <select name="sex" style={inputStyle}>
              <option value="">— Select —</option>
              <option value="Male">Male (Lalaki)</option>
              <option value="Female">Female (Babae)</option>
            </select>
          </div>
        </div>

        {/* Age & Service Availed Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Age (Edad)</label>
            <input type="number" name="age" min="1" max="120" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Service Availed</label>
            <input type="text" name="serviceAvailed" placeholder="Uri ng transaksyon o serbisyo" style={inputStyle} />
          </div>
        </div>

        {/* Name, Email, Contact (Optional) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={labelStyle}>Name (Optional)</label>
            <input type="text" name="name" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email (Optional)</label>
            <input type="email" name="email" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Contact No. (Optional)</label>
            <input type="tel" name="contactNumber" style={inputStyle} />
          </div>
        </div>
      </div>

      {/* Section 2: Survey Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {form.Questions.map((q) => {
          const options = q.optionsJson ? JSON.parse(q.optionsJson) : [];

          // Skip the seeded "Service Availed" question since we now collect it above
          if (q.questionText === 'Service Availed') return null;

          return (
            <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontWeight: 500, color: '#0B1120', fontSize: '1.05rem', lineHeight: 1.5 }}>
                {q.questionText}
              </label>

              {q.questionType === 'TEXT' && (
                <textarea
                  name={`question_${q.id}`}
                  rows={4}
                  placeholder="Type your answer here..."
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              )}

              {q.questionType === 'MULTIPLE_CHOICE' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {options.map((opt: string, i: number) => (
                    <label key={i} className="radio-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.15s' }}>
                      <input type="radio" name={`question_${q.id}`} value={opt} required style={{ width: '1.2rem', height: '1.2rem', accentColor: '#0055FF' }} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.questionType === 'LIKERT' && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead>
                      <tr>
                        {options.map((opt: string, i: number) => (
                          <th key={i} style={{ padding: '0.5rem', textAlign: 'center', color: '#596A83', fontWeight: 500, fontSize: '0.75rem', borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>
                            {opt}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {options.map((opt: string, i: number) => (
                          <td key={i} style={{ padding: '0.75rem', textAlign: 'center', borderBottom: '1px solid #f1f5f9' }}>
                            <input type="radio" name={`question_${q.id}`} value={opt} required style={{ width: '1.25rem', height: '1.25rem', accentColor: '#0055FF', cursor: 'pointer' }} />
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {q.questionType === 'CHECKBOXES' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {options.map((opt: string, i: number) => (
                    <label key={i} className="radio-label" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}>
                      <input type="checkbox" name={`question_${q.id}`} value={opt} style={{ width: '1.1rem', height: '1.1rem', accentColor: '#0055FF' }} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.questionType === 'YES_NO' && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {['Yes', 'No'].map((option) => <label key={option} className="radio-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}><input type="radio" name={`question_${q.id}`} value={option} required style={{ accentColor: '#0055FF' }} />{option}</label>)}
                </div>
              )}

              {q.questionType === 'RATING' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {[1, 2, 3, 4, 5].map((rating) => <label key={rating} className="radio-label" style={{ display: 'grid', justifyItems: 'center', gap: '0.35rem', minWidth: '3.25rem', padding: '0.65rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}><input type="radio" name={`question_${q.id}`} value={String(rating)} required style={{ accentColor: '#0055FF' }} />{rating}</label>)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          background: isSubmitting ? '#94a3b8' : '#0055FF',
          color: 'white',
          padding: '1rem',
          borderRadius: '8px',
          fontFamily: 'Space Grotesk',
          fontWeight: 600,
          fontSize: '1.1rem',
          border: 'none',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
          marginTop: '1rem',
          transition: 'background 0.2s',
        }}
      >
        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
      </button>

      <style jsx>{`
        .radio-label:hover {
          background: #f1f5f9;
        }
      `}</style>
    </form>
  );
}
