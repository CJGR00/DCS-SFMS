'use client';

import { useActionState, useEffect, useState } from 'react';
import { submitSurvey } from './actions';
import type { FormState } from './actions';
import PageGuideNote from '@/components/PageGuideNote';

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

function generateControlNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SFMS-${y}${m}${d}-${rand}`;
}

const initialState: FormState = { success: false, error: '', submissionCount: 0 };

export default function FormClient({
  form,
  formTitle,
  eventName,
  categories,
}: {
  form: Form;
  formTitle: string;
  eventName: string;
  categories: Category[];
}) {
  const [state, formAction, isPending] = useActionState(submitSurvey, initialState);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [controlNumber, setControlNumber] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [liveTimestamp, setLiveTimestamp] = useState('');

  // Initialize client-only states on mount
  useEffect(() => {
    setControlNumber(generateControlNumber());
    const now = new Date();
    setCurrentDate(now.toISOString().split('T')[0]);
    setLiveTimestamp(now.toLocaleString('en-US', {
      dateStyle: 'full',
      timeStyle: 'medium'
    }));

    const timer = setInterval(() => {
      setLiveTimestamp(new Date().toLocaleString('en-US', {
        dateStyle: 'full',
        timeStyle: 'medium'
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // React to successful submissions
  useEffect(() => {
    if (state.success && state.submissionCount > 0) {
      const ctrl = state.controlNo || controlNumber;
      window.location.href = `/form/${form.id}/success?ctrl=${encodeURIComponent(ctrl)}`;
    }
  }, [state.submissionCount, state.success, state.controlNo, controlNumber, form.id]);

  // Show error alerts
  useEffect(() => {
    if (state.error) {
      alert(state.error);
    }
  }, [state.error, state.submissionCount]);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.9rem 1.1rem',
    borderRadius: '10px',
    border: '2px solid #cbd5e1',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '1.1rem',
    color: '#0F172A',
    background: '#FFFFFF',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '1.1rem',
    marginBottom: '0.6rem',
    color: '#1E293B',
    fontWeight: 700,
  };

  const ratingOptions = [
    { label: 'Highly satisfied', val: '5 - Highly satisfied', score: 5 },
    { label: 'Very satisfied', val: '4 - Very satisfied', score: 4 },
    { label: 'Moderately satisfied', val: '3 - Moderately satisfied', score: 3 },
    { label: 'Barely satisfied', val: '2 - Barely satisfied', score: 2 },
    { label: 'Not satisfied', val: '1 - Not satisfied', score: 1 },
  ];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Interactive System Guide Tutorial Note */}
      <PageGuideNote
        pageTitle="this Feedback Survey"
        overview="Welcome to the Cavite State University - Imus Campus Stakeholders' Feedback Form. Your honest responses help us continuously improve department services, staff courtesy, and workspace facilities."
        steps={[
          { title: 'Fill Demographics', description: 'Enter your Name, Agency / Office, Email Address, and select your Stakeholder Category.' },
          { title: 'Rate Areas of Concern', description: 'Rate Courtesy, Service Quality, Timeliness, Efficiency, Cleanliness, and Comfort from 5 (Highly satisfied) to 1 (Not satisfied).' },
          { title: 'Submit & Get Control No.', description: 'Click Submit Feedback to receive your official submission Control Number.' }
        ]}
      />

      {/* Official Header Banner matching HRDO-QF-07 */}
      <div style={{
        background: '#006633',
        color: '#FFFFFF',
        borderRadius: '16px 16px 0 0',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        position: 'relative',
        boxShadow: '0 4px 12px rgba(0, 102, 51, 0.15)'
      }}>
        <div className="hrdo-badge">
          HRDO-QF-07
        </div>
        <div style={{ fontSize: '1rem', letterSpacing: '0.05em', textTransform: 'uppercase', opacity: 0.95, fontWeight: 600 }}>
          Republic of the Philippines
        </div>
        <h2 style={{
          fontSize: '1.6rem',
          fontWeight: 800,
          margin: '0.3rem 0',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          fontFamily: 'Space Grotesk, sans-serif'
        }}>
          CAVITE STATE UNIVERSITY
        </h2>
        <div style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.9 }}>
          Imus Campus · Imus City, Cavite
        </div>
      </div>

      {/* Main Container Card */}
      <div className="main-container-card">

        {/* Title & Control Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', color: '#006633', margin: 0, fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
              STAKEHOLDERS' FEEDBACK FORM
            </h1>
            <p style={{ margin: '0.4rem 0 0 0', color: '#475569', fontSize: '1.05rem', fontWeight: 600 }}>
              Event: {eventName}
            </p>
          </div>
          <div style={{
            background: '#F1F5F9',
            border: '2px solid #CBD5E1',
            borderRadius: '10px',
            padding: '0.65rem 1rem',
            textAlign: 'right'
          }}>
            <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Control No.</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#006633' }}>{controlNumber}</span>
          </div>
        </div>

        {/* Subtitle / Instructions */}
        <div style={{
          background: '#F0FDF4',
          borderLeft: '5px solid #006633',
          padding: '1.1rem 1.25rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          fontSize: '1.1rem',
          color: '#166534',
          lineHeight: 1.6,
          fontWeight: 500
        }}>
          Please let us know how we can improve our service by giving your honest feedback. We value our stakeholders, hence, your comments and suggestions will be highly appreciated.
        </div>

        {/* Form Body */}
        <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <input type="hidden" name="_formId" value={form.id} />
          <input type="hidden" name="_stakeholderCategoryId" value={selectedCategory} />

          {/* Section 1: Demographics / Stakeholder Information */}
          <div style={{
            background: '#F8FAFC',
            border: '2px solid #E2E8F0',
            borderRadius: '14px',
            padding: '1.75rem'
          }}>
            <h3 style={{
              fontSize: '1.35rem',
              color: '#0F172A',
              marginTop: 0,
              marginBottom: '1.25rem',
              fontFamily: 'Space Grotesk, sans-serif',
              borderBottom: '2px solid #CBD5E1',
              paddingBottom: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <span>1. Respondent & Transaction Details</span>
              <span style={{ fontSize: '0.9rem', color: '#64748B', fontWeight: 500 }}>
                {liveTimestamp}
              </span>
            </h3>

            {/* Stakeholder Category Selection */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>
                Stakeholder / Client Category <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} className="category-selection-container">
                {categories.map((cat) => (
                  <label
                    key={cat.id}
                    className="category-box-label"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.75rem 1.1rem',
                      border: selectedCategory === cat.id ? '2px solid #006633' : '2px solid #CBD5E1',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      background: selectedCategory === cat.id ? '#DCFCE7' : '#FFFFFF',
                      fontSize: '1.05rem',
                      fontWeight: selectedCategory === cat.id ? 700 : 500,
                      color: selectedCategory === cat.id ? '#006633' : '#1E293B',
                      transition: 'all 0.15s ease',
                      minHeight: '48px'
                    }}
                  >
                    <input
                      type="radio"
                      name="clientType"
                      value={cat.id}
                      checked={selectedCategory === cat.id}
                      onChange={() => setSelectedCategory(cat.id)}
                      style={{ width: '1.3rem', height: '1.3rem', accentColor: '#006633' }}
                    />
                    {cat.name}
                  </label>
                ))}
              </div>
            </div>

            {/* Grid 1: Name & Agency (REQUIRED) */}
            <div className="responsive-grid-2">
              <div>
                <label style={labelStyle}>
                  Name (Pangalan) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Juan Dela Cruz"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Agency / Office / Organization <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  name="agency"
                  required
                  placeholder="Company / Agency Name"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Grid 2: Email & Date of Visit (Auto-recorded) */}
            <div className="responsive-grid-2">
              <div>
                <label style={labelStyle}>
                  Email Address <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="example@domain.com"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Date of Visit <span style={{ color: '#059669', fontSize: '0.85rem', fontWeight: 600 }}>(Automatically Recorded)</span>
                </label>
                <div style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  border: '2px solid #CBD5E1',
                  background: '#F1F5F9',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#334155'
                }}>
                  📅 {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Grid 3: Purpose of Visit & Attending Staff */}
            <div className="responsive-grid-2">
              <div>
                <label style={labelStyle}>Purpose of Visit (Layunin ng Pagbisita)</label>
                <input
                  type="text"
                  name="purposeOfVisit"
                  placeholder="Inquiry / Document Request / Submission"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Attending Staff (Kawaninh Dumalo)</label>
                <input
                  type="text"
                  name="attendingStaff"
                  placeholder="Staff Name / Window No."
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Areas of Concern Ratings */}
          <div style={{
            background: '#FFFFFF',
            border: '2px solid #E2E8F0',
            borderRadius: '14px',
            padding: '1.75rem'
          }}>
            <h3 style={{
              fontSize: '1.35rem',
              color: '#0F172A',
              marginTop: 0,
              marginBottom: '1rem',
              fontFamily: 'Space Grotesk, sans-serif',
              borderBottom: '2px solid #CBD5E1',
              paddingBottom: '0.75rem'
            }}>
              2. Areas of Concern Rating
            </h3>

            <p style={{ fontSize: '1.05rem', color: '#475569', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Please rate your level of satisfaction for each area of concern below:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {form.Questions.map((q) => {
                if (q.questionType !== 'LIKERT') return null;

                return (
                  <div key={q.id} style={{
                    background: '#F8FAFC',
                    border: '2px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '1.25rem'
                  }}>
                    <label style={{
                      display: 'block',
                      fontSize: '1.2rem',
                      fontWeight: 800,
                      color: '#0F172A',
                      marginBottom: '1rem',
                      lineHeight: 1.4
                    }}>
                      {q.questionText} <span style={{ color: '#DC2626' }}>*</span>
                    </label>

                    {/* Rating Options Grid */}
                    <div className="rating-options-grid">
                      {ratingOptions.map((opt) => (
                        <label
                          key={opt.score}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.9rem 0.5rem',
                            border: '2px solid #CBD5E1',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            background: '#FFFFFF',
                            textAlign: 'center',
                            minHeight: '64px',
                            transition: 'all 0.15s ease'
                          }}
                          className="rating-box-label"
                        >
                          <input
                            type="radio"
                            name={`question_${q.id}`}
                            value={opt.val}
                            required
                            style={{ width: '1.3rem', height: '1.3rem', accentColor: '#006633', marginBottom: '0.4rem' }}
                          />
                          <span style={{ fontSize: '1rem', fontWeight: 700, color: '#1E293B' }}>{opt.score}</span>
                          <span style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.2rem', lineHeight: 1.2 }}>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Comments & Suggestions */}
          <div style={{
            background: '#F8FAFC',
            border: '2px solid #E2E8F0',
            borderRadius: '14px',
            padding: '1.75rem'
          }}>
            <h3 style={{
              fontSize: '1.35rem',
              color: '#0F172A',
              marginTop: 0,
              marginBottom: '1rem',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              3. Comments / Suggestions
            </h3>
            {form.Questions.filter((q) => q.questionType === 'TEXT').map((q) => (
              <div key={q.id}>
                <label style={labelStyle}>{q.questionText}</label>
                <textarea
                  name={`question_${q.id}`}
                  rows={5}
                  placeholder="Type your comments or suggestions here..."
                  style={{
                    ...inputStyle,
                    resize: 'vertical',
                    minHeight: '120px'
                  }}
                />
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            style={{
              background: isPending ? '#94A3B8' : '#006633',
              color: '#FFFFFF',
              padding: '1.25rem',
              borderRadius: '12px',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 800,
              fontSize: '1.3rem',
              border: 'none',
              cursor: isPending ? 'not-allowed' : 'pointer',
              marginTop: '0.5rem',
              boxShadow: '0 6px 20px rgba(0, 102, 51, 0.25)',
              transition: 'background 0.2s, transform 0.1s'
            }}
          >
            {isPending ? 'Submitting Feedback...' : 'Submit Stakeholder Feedback'}
          </button>
        </form>

        {/* Footer Code matching photo */}
        <div style={{
          marginTop: '2.5rem',
          paddingTop: '1.25rem',
          borderTop: '2px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#64748B',
          fontSize: '0.95rem',
          fontWeight: 600
        }}>
          <span>CvSU Imus Campus — Stakeholder Feedback Management System</span>
          <span>V01-2018-06-19</span>
        </div>
      </div>

      <style>{`
        .hrdo-badge {
          background: rgba(255, 255, 255, 0.2);
          padding: 0.35rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          display: inline-block;
          margin-bottom: 0.75rem;
        }

        .main-container-card {
          background: #FFFFFF;
          border-radius: 0 0 16px 16px;
          padding: 2rem 1.75rem;
          border: 2px solid #E2E8F0;
          border-top: none;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
        }

        .responsive-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
          margin-bottom: 1.25rem;
        }

        .category-selection-container {
          display: grid !important;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)) !important;
          gap: 0.75rem !important;
        }

        .category-box-label {
          box-sizing: border-box;
          width: 100%;
        }

        .rating-options-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 0.75rem;
        }

        .rating-box-label {
          box-sizing: border-box;
          width: 100%;
        }

        .rating-box-label:hover {
          border-color: #006633 !important;
          background: #F0FDF4 !important;
        }

        @media (min-width: 769px) {
          .hrdo-badge {
            position: absolute;
            top: 1.25rem;
            right: 1.25rem;
            margin-bottom: 0;
          }
        }

        @media (max-width: 768px) {
          .main-container-card {
            padding: 1.25rem 1rem !important;
          }
          .responsive-grid-2 {
            grid-template-columns: 1fr !important;
          }
          .category-selection-container {
            grid-template-columns: 1fr !important;
          }
          .rating-options-grid {
            grid-template-columns: 1fr !important;
          }
          .rating-box-label {
            flex-direction: row !important;
            justify-content: flex-start !important;
            padding: 0.9rem 1rem !important;
            gap: 1rem !important;
            min-height: 54px !important;
            text-align: left !important;
          }
          .rating-box-label input[type="radio"] {
            margin-bottom: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
